// Resizes project images for the web. Used by scripts/build.mjs; macOS only (ImageIO + Core Image).
//
// Reads a JSON array of jobs on stdin:
//   [{ "src": "in.png", "out": "out-1024.jpg", "width": 1024, "format": "jpg", "quality": 0.82,
//      "temperature": 0, "exposure": 0, "trim": false, "background": "#ffffff" }]
// Every image is flattened onto "background" (default white), so transparent CAD renders sit on the page background.
// "temperature" (Kelvin shift, negative = cooler) and "exposure" (EV) are optional corrections.
// "trim" removes fully transparent margins (keeping a small border); nothing visible is cropped.
// Prints a JSON array of { "out", "width", "height" } on stdout.

import CoreImage
import Foundation
import ImageIO
import UniformTypeIdentifiers

struct Job: Decodable {
    let src: String
    let out: String
    let width: Int
    let format: String
    let quality: Double?
    let temperature: Double?
    let exposure: Double?
    let trim: Bool?
    let background: String?
}

struct Result: Encodable {
    let out: String
    let width: Int
    let height: Int
}

let context = CIContext(options: [.workingColorSpace: CGColorSpace(name: CGColorSpace.sRGB)!])
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!

func fail(_ message: String) -> Never {
    FileHandle.standardError.write((message + "\n").data(using: .utf8)!)
    exit(1)
}

// Bounding box of pixels that are not fully transparent, plus a margin of 4% of the longer side.
func opaqueBounds(_ image: CGImage) -> CGRect? {
    let w = image.width, h = image.height
    var data = [UInt8](repeating: 0, count: w * h * 4)
    guard let ctx = CGContext(data: &data, width: w, height: h, bitsPerComponent: 8, bytesPerRow: w * 4,
                              space: srgb, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return nil }
    ctx.draw(image, in: CGRect(x: 0, y: 0, width: w, height: h))
    var minX = w, minY = h, maxX = -1, maxY = -1
    for y in 0..<h {
        for x in 0..<w where data[(y * w + x) * 4 + 3] > 8 {
            minX = min(minX, x); maxX = max(maxX, x); minY = min(minY, y); maxY = max(maxY, y)
        }
    }
    if maxX < 0 { return nil }
    let m = Int(Double(max(w, h)) * 0.04)
    // Rows in the bitmap run top to bottom; convert to an image-space rect (origin top left for cropping).
    return CGRect(x: max(0, minX - m), y: max(0, minY - m),
                  width: min(w, maxX + m + 1) - max(0, minX - m), height: min(h, maxY + m + 1) - max(0, minY - m))
}

// "#rrggbb" to an sRGB colour.
func color(_ hex: String) -> CIColor {
    guard hex.count == 7, let v = Int(hex.dropFirst(), radix: 16) else { fail("Bad colour \(hex)") }
    return CIColor(red: CGFloat(v >> 16 & 255) / 255, green: CGFloat(v >> 8 & 255) / 255,
                   blue: CGFloat(v & 255) / 255, colorSpace: srgb)!
}

func process(_ job: Job) -> Result {
    guard let source = CGImageSourceCreateWithURL(URL(fileURLWithPath: job.src) as CFURL, nil),
          var original = CGImageSourceCreateImageAtIndex(source, 0, nil) else {
        fail("Cannot read \(job.src)")
    }
    if job.trim == true, let box = opaqueBounds(original), let cropped = original.cropping(to: box) {
        original = cropped
    }

    var image = CIImage(cgImage: original)

    if let exposure = job.exposure, exposure != 0 {
        image = image.applyingFilter("CIExposureAdjust", parameters: [kCIInputEVKey: exposure])
    }
    if let shift = job.temperature, shift != 0 {
        // Treat the photo as shot at (6500 + shift) K and neutralise it to 6500 K.
        image = image.applyingFilter("CITemperatureAndTint", parameters: [
            "inputNeutral": CIVector(x: 6500 + shift, y: 0),
            "inputTargetNeutral": CIVector(x: 6500, y: 0)
        ])
    }

    let scale = min(1, Double(job.width) / Double(original.width))
    if scale < 1 {
        image = image.applyingFilter("CILanczosScaleTransform", parameters: [
            kCIInputScaleKey: scale,
            kCIInputAspectRatioKey: 1
        ])
    }

    let width = Int((Double(original.width) * scale).rounded())
    let height = Int((Double(original.height) * scale).rounded())
    let extent = CGRect(x: 0, y: 0, width: width, height: height)
    let backdrop = CIImage(color: color(job.background ?? "#ffffff")).cropped(to: extent)
    image = image.composited(over: backdrop).cropped(to: extent)

    guard let rendered = context.createCGImage(image, from: extent, format: .RGBA8, colorSpace: srgb) else {
        fail("Cannot render \(job.src)")
    }

    let type = job.format == "png" ? UTType.png : UTType.jpeg
    let url = URL(fileURLWithPath: job.out)
    try? FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
    guard let dest = CGImageDestinationCreateWithURL(url as CFURL, type.identifier as CFString, 1, nil) else {
        fail("Cannot write \(job.out)")
    }
    var props: [CFString: Any] = [:]
    if job.format != "png" {
        props[kCGImageDestinationLossyCompressionQuality] = job.quality ?? 0.82
    }
    CGImageDestinationAddImage(dest, rendered, props as CFDictionary)
    if !CGImageDestinationFinalize(dest) { fail("Cannot finalise \(job.out)") }

    return Result(out: job.out, width: width, height: height)
}

let input = FileHandle.standardInput.readDataToEndOfFile()
guard let jobs = try? JSONDecoder().decode([Job].self, from: input) else { fail("Bad job list") }
let results = jobs.map(process)
let output = try! JSONEncoder().encode(results)
FileHandle.standardOutput.write(output)
