# thenickharrison.ca

Static site served by GitHub Pages from this repository. There is no server-side build: the HTML is generated locally and committed.

## Edit content

- Projects: `content/projects.mjs`, in home page order. The first project is shown full width, the next two side by side, the rest as cards, three to a row. The field reference is at the top of the file.
- About, education, experience, publications and old-URL redirects: `content/site.mjs`.
- Styles: `assets/site.css`.

## Build

```sh
node scripts/build.mjs
```

Needs Node 18 or later. Resizing images needs macOS (`scripts/images.swift` uses ImageIO and Core Image; Swift ships with the Xcode command line tools). Images are only reprocessed when their source or settings change; results live in `media/`.

The build writes `index.html`, `about/`, `projects/<slug>/`, `404.html`, `sitemap.xml` and redirect pages for the old `project-*.html` addresses. Commit everything it writes.

## Preview

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000. Links are root-relative, so open the site through a server, not as files.
