// Builds the static site from content/*.mjs. No dependencies: Node 18+ and, for images, macOS (swift).
//
//   node scripts/build.mjs
//
// Writes index.html, about/, projects/<slug>/, 404.html, sitemap.xml, redirect pages for old
// addresses, and resized images in media/. Commit the output: GitHub Pages serves the repo as is.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = async file => (await import(pathToFileURL(path.join(root, file)).href + '?' + Date.now())).default;
const site = await load('content/site.mjs');
const allProjects = await load('content/projects.mjs');

// Projects without a body are listed on the home page but get no page of their own yet.
const projects = allProjects;

// Page background, from the stylesheet: transparent images are flattened onto it.
const background = fs.readFileSync(path.join(root, 'assets/site.css'), 'utf8').match(/--bg:\s*(#[0-9a-f]{6})\b/i)?.[1];
if (!background) throw new Error('assets/site.css needs a six-digit --bg colour');
const hasPage = p => Array.isArray(p.body);

// --- Images ---------------------------------------------------------------------------------

const WIDTHS = [480, 800, 1200, 1600, 2400];
const manifestPath = path.join(root, 'media/manifest.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const jobs = [];
const pending = [];

function sourceSize(file) {
    const buf = fs.readFileSync(file);
    if (buf.readUInt32BE(0) === 0x89504e47) return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    if (buf[0] === 0xff && buf[1] === 0xd8) {
        let i = 2;
        while (i < buf.length) {
            const marker = buf[i + 1];
            const len = buf.readUInt16BE(i + 2);
            if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
                return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
            }
            i += 2 + len;
        }
    }
    throw new Error(`Cannot read size of ${file}`);
}

const slugify = text => text.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Registers an image and returns a handle that resolves to { src, srcset, width, height } after processImages().
function image(src, owner, opts = {}) {
    const file = path.join(root, src);
    if (!fs.existsSync(file)) throw new Error(`Missing image: ${src}`);
    const format = opts.format || 'jpg';
    const size = sourceSize(file); // before any trim: widths may then exceed the trimmed image, which the resizer caps
    const widths = WIDTHS.filter(w => w < size.width * 0.95).concat(size.width <= 2400 ? [size.width] : []);
    const settings = { format, temperature: opts.temperature || 0, exposure: opts.exposure || 0, trim: !!opts.trim, quality: 0.82, background };
    const key = `${owner}/${slugify(path.basename(src))}`;
    const stamp = createHash('sha1')
        .update(fs.readFileSync(file)).update(JSON.stringify(settings)).update(JSON.stringify(widths))
        .digest('hex').slice(0, 12);
    const cached = manifest[key];
    const fresh = cached && cached.stamp === stamp && cached.files?.every(f => fs.existsSync(path.join(root, f)));
    const outputs = fresh
        ? cached.files.map(f => ({ file: f }))
        : widths.map(w => ({ file: `media/${key}-${w}.${format}` }));
    if (!fresh) {
        widths.forEach((w, i) => jobs.push({ src: file, out: path.join(root, outputs[i].file), width: w, format, ...settings }));
    }
    const handle = { key, stamp, outputs, resolved: null };
    pending.push(handle);
    return handle;
}

function processImages() {
    if (jobs.length) {
        console.log(`Resizing ${jobs.length} images…`);
        const out = execFileSync('swift', [path.join(root, 'scripts/images.swift')], {
            input: JSON.stringify(jobs),
            maxBuffer: 64 * 1024 * 1024
        });
        JSON.parse(out.toString());
    }
    for (const h of pending) {
        // Label each file with its real width, and drop files that came out the same size (after a trim).
        const seen = new Set();
        const outputs = h.outputs.map(o => {
            const s = sourceSize(path.join(root, o.file));
            return { ...o, width: s.width, height: s.height };
        }).filter(o => !seen.has(o.width) && seen.add(o.width));
        h.outputs = outputs;
        manifest[h.key] = { stamp: h.stamp, files: outputs.map(o => o.file) };
        const largest = outputs[outputs.length - 1];
        const og = outputs.find(o => o.width >= 1200) || largest;
        h.resolved = {
            src: '/' + (outputs.find(o => o.width >= 1200) || largest).file,
            srcset: outputs.map(o => `/${o.file} ${o.width}w`).join(', '),
            width: largest.width,
            height: largest.height,
            og: '/' + og.file
        };
    }
    // Drop entries for files that no longer exist, then remove orphaned media files.
    const used = new Set(pending.flatMap(h => [h.key, ...h.outputs.map(o => o.file)]));
    for (const k of Object.keys(manifest)) if (!pending.some(h => h.key === k)) delete manifest[k];
    fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1) + '\n');
    for (const file of walk(path.join(root, 'media'))) {
        const rel = path.relative(root, file);
        if (rel !== 'media/manifest.json' && !used.has(rel)) fs.unlinkSync(file);
    }
}

function walk(dir) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d =>
        d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]);
}

// --- Markup helpers ------------------------------------------------------------------------

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const text = s => String(s).replace(/<[^>]+>/g, '');
const projectUrl = p => `/projects/${p.slug}/`;

// Column widths on the 12-column grid, for the sizes attribute.
// Content is 1280px wide at 1360px and above; below that, 100vw minus 40px margins (20px under 720px).
const SPAN = {
    full: '(min-width: 1360px) 1280px, (min-width: 720px) calc(100vw - 80px), calc(100vw - 40px)',
    seven: '(min-width: 1360px) 737px, (min-width: 720px) calc((100vw - 80px) * 0.575), calc(100vw - 40px)',
    five: '(min-width: 1360px) 519px, (min-width: 720px) calc((100vw - 80px) * 0.405), calc(100vw - 40px)',
    third: '(min-width: 1360px) 411px, (min-width: 1000px) calc((100vw - 128px) / 3), (min-width: 720px) calc((100vw - 104px) / 2), calc(100vw - 40px)',
    reading: '(min-width: 720px) 560px, calc(100vw - 40px)',
    wide: '(min-width: 1360px) 845px, (min-width: 720px) calc((100vw - 80px) * 0.66), calc(100vw - 40px)',
    half: '(min-width: 1360px) 628px, (min-width: 720px) calc((100vw - 104px) / 2), calc(100vw - 40px)'
};

function img(handle, { alt, sizes, eager = false }) {
    const r = handle.resolved;
    return `<img src="${r.src}" srcset="${r.srcset}" sizes="${sizes}" width="${r.width}" height="${r.height}" alt="${esc(alt)}"`
        + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
}

function media(fig, handle, { sizes, eager }) {
    if (fig.video) {
        const r = handle.resolved;
        return `<video controls playsinline preload="none" poster="${r.src}" width="${r.width}" height="${r.height}" aria-label="${esc(fig.alt)}">`
            + `<source src="/${encodeURI(fig.video)}" type="video/mp4"></video>`;
    }
    return img(handle, { alt: fig.alt, sizes, eager });
}

function figure(fig, handle, { eager = false, sizes } = {}) {
    const size = fig.size || 'reading';
    return `<figure class="fig fig-${size}${fig.blend ? ' fig-blend' : ''}">${media(fig, handle, { sizes: sizes || SPAN[size], eager })}`
        + (fig.caption ? `<figcaption>${fig.caption}</figcaption>` : '') + `</figure>`;
}

function figureHandle(fig, owner) {
    return image(fig.video ? fig.poster : fig.src, owner, fig);
}

// --- Page shell ----------------------------------------------------------------------------

function page({ title, description, pathname, ogImage, body, head = '' }) {
    const url = site.url + pathname;
    const image = ogImage ? site.url + ogImage : '';
    return `<!DOCTYPE html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
${image ? `<meta property="og:image" content="${image}">\n<meta name="twitter:card" content="summary_large_image">` : '<meta name="twitter:card" content="summary">'}
<meta name="theme-color" content="${background}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16'/%3E%3C/svg%3E">
<link rel="preload" href="/assets/fonts/barlow-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/barlow-500.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
${head}</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header wrap">
<a class="site-name" href="/">${esc(site.name)}</a>
<nav aria-label="Main">
<ul>
<li><a href="/about/"${pathname === '/about/' ? ' aria-current="page"' : ''}>About</a></li>
<li><a href="${site.resume}">Résumé</a></li>
<li><a href="mailto:${site.email}">Email</a></li>
</ul>
</nav>
</header>
<main id="main" class="wrap">
${body}
</main>
</body>
</html>
`;
}

function redirectPage(target, title) {
    const url = site.url + target;
    return `<!DOCTYPE html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta http-equiv="refresh" content="0; url=${target}">
<script>location.replace(${JSON.stringify(target)} + location.hash.replace(/^#\\/.*/, ''));</script>
</head>
<body>
<p>This page has moved to <a href="${target}">${esc(title)}</a>.</p>
</body>
</html>
`;
}

// --- Register images -----------------------------------------------------------------------

for (const p of projects) {
    if (p.hero) p._hero = figureHandle(p.hero, p.slug);
    if (hasPage(p)) {
        for (const b of p.body) {
            if (b.figure) b._handle = figureHandle(b.figure, p.slug);
            if (b.figures) b._handles = b.figures.map(f => figureHandle(f, p.slug));
        }
    }
}
const photo = image(site.about.photo.src, 'about');
processImages();

// --- Home ----------------------------------------------------------------------------------

function card(p, slot, { eager = false, level = 2 } = {}) {
    const href = hasPage(p) ? projectUrl(p) : null;
    const sizes = { lead: SPAN.full, seven: SPAN.seven, five: SPAN.five, third: SPAN.third }[slot];
    const fig = p.hero.video ? { ...p.hero, video: null } : p.hero; // still image on the home page
    const pic = img(p._hero, { alt: fig.alt, sizes, eager });
    const title = esc(p.title);
    const crop = slot === 'third' && p.hero.card ? ` card-${p.hero.card}` : '';
    return `<article class="work work-${slot}${crop}">
${href ? `<a class="work-image" href="${href}" tabindex="-1" aria-hidden="true">${pic}</a>` : `<div class="work-image">${pic}</div>`}
<h${level} class="work-title">${href ? `<a href="${href}">${title}</a>` : title}</h${level}>
<p class="work-summary">${p.summary || p.line}</p>
<p class="detail">${esc(p.year)}</p>
</article>`;
}

function home() {
    const [lead, a, b, ...rest] = projects;
    const hashes = { ...site.redirects.hashes };
    for (const p of projects) if (p.legacy?.hash) hashes[p.legacy.hash] = hasPage(p) ? projectUrl(p) : '/';
    const head = `<script>(function(){var h=decodeURIComponent(location.hash.slice(1));if(h.charAt(0)!=='/')return;var m=${JSON.stringify(hashes)};location.replace(m[h]||'/');})();</script>\n`;

    const body = `<h1 class="visually-hidden">${esc(site.name)}</h1>
<p class="intro">${site.home.intro}</p>
<div class="works">
${card(lead, 'lead', { eager: true })}
<div class="work-pair">
${card(a, 'seven')}
${card(b, 'five')}
</div>
</div>
<section class="more" aria-labelledby="more-heading">
<h2 id="more-heading" class="heading">${esc(site.home.moreHeading)}</h2>
<div class="cards">
${rest.map(p => card(p, 'third', { level: 3 })).join('\n')}
</div>
</section>`;

    return page({
        title: site.home.title,
        description: site.home.description,
        pathname: '/',
        ogImage: lead._hero.resolved.og,
        body,
        head
    });
}

// --- Project pages -------------------------------------------------------------------------

function block(b) {
    if (b.h) return `<h2 class="heading">${b.h}</h2>`;
    if (b.p) return `<p class="text">${b.p}</p>`;
    if (b.list) return `<ul class="text bullets">${b.list.map(li => `<li>${li}</li>`).join('')}</ul>`;
    if (b.table) {
        const t = b.table;
        return `<table class="text table">${t.caption ? `<caption>${t.caption}</caption>` : ''}`
            + `<thead><tr>${t.head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>`
            + `<tbody>${t.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
    }
    if (b.figure) return figure(b.figure, b._handle);
    if (b.figures) {
        const items = b.figures.map((f, i) => {
            const r = b._handles[i].resolved;
            return `<div class="pair-item" style="flex: ${(r.width / r.height).toFixed(3)} 1 0">${media(f, b._handles[i], { sizes: SPAN.half })}`
                + (f.caption ? `<p class="caption">${f.caption}</p>` : '') + `</div>`;
        }).join('');
        return `<figure class="fig fig-full fig-pair"><div class="pair-row">${items}</div>`
            + (b.caption ? `<figcaption>${b.caption}</figcaption>` : '') + `</figure>`;
    }
    if (b.links) return `<ul class="text links">${b.links.map(l => `<li><a href="${esc(l.href)}">${l.label}</a></li>`).join('')}</ul>`;
    throw new Error('Unknown block: ' + JSON.stringify(b));
}

function projectPage(p, next) {
    const body = `<article class="project">
<header class="project-head">
<h1 class="title">${esc(p.title)}</h1>
<p class="outcome">${p.outcome}</p>
<p class="detail">${esc([p.context, p.when].filter(Boolean).join('. '))}</p>
</header>
${figure(p.hero, p._hero, { eager: true })}
<div class="project-body">
${p.body.map(block).join('\n')}
</div>
</article>
<p class="next"><a href="${projectUrl(next)}">Next project: ${esc(next.title)}</a></p>`;

    return page({
        title: `${p.title}, ${site.name}`,
        description: text(p.outcome),
        pathname: projectUrl(p),
        ogImage: p._hero.resolved.og,
        body
    });
}

// --- About ---------------------------------------------------------------------------------

function timeline(rows, label) {
    return `<table class="table timeline">
<thead><tr><th scope="col">Dates</th><th scope="col">${label}</th></tr></thead>
<tbody>
${rows.map(r => `<tr><td class="detail-cell">${esc(r.dates)}</td><td><span class="row-title">${esc(r.title)}</span>, ${esc(r.org)}`
        + (r.detail ? `<span class="row-detail">${esc(r.detail)}</span>` : '') + `</td></tr>`).join('\n')}
</tbody>
</table>`;
}

function about() {
    const a = site.about;
    const body = `<h1 class="title">${esc(a.title)}</h1>
<div class="about-intro">
<div class="about-bio">${a.bio.map(t => `<p class="text">${t}</p>`).join('')}</div>
<figure class="about-photo">${img(photo, { alt: a.photo.alt, sizes: '(min-width: 720px) 300px, calc(100vw - 40px)', eager: true })}</figure>
</div>
<section aria-labelledby="education"><h2 id="education" class="heading">Education</h2>
${timeline(a.education, 'Degree')}
</section>
<section aria-labelledby="experience"><h2 id="experience" class="heading">Experience</h2>
${timeline(a.experience, 'Role')}
</section>
<section aria-labelledby="publications"><h2 id="publications" class="heading">Publications</h2>
<ul class="text plain">
${a.publications.map(p => `<li><p>${esc(p.citation)}</p><p class="detail">${esc(p.summary)}</p></li>`).join('\n')}
</ul>
</section>
<section aria-labelledby="contact"><h2 id="contact" class="heading">Contact</h2>
<ul class="text plain contact">
<li><a href="mailto:${site.email}">${site.email}</a></li>
<li><a href="${site.github}">GitHub</a></li>
<li><a href="${site.linkedin}">LinkedIn</a></li>
<li><a href="${site.resume}">Résumé (PDF)</a></li>
</ul>
</section>`;
    return page({
        title: `About, ${site.name}`,
        description: a.description,
        pathname: '/about/',
        ogImage: photo.resolved.og,
        body
    });
}

function notFound() {
    return page({
        title: `Page not found, ${site.name}`,
        description: 'This page does not exist.',
        pathname: '/404.html',
        body: `<h1 class="title">Page not found</h1>
<p class="text">This address doesn’t match a page. The <a href="/">home page</a> lists all of my projects.</p>`
    });
}

// --- Write ---------------------------------------------------------------------------------

function write(rel, html) {
    const file = path.join(root, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
}

write('index.html', home());
write('about/index.html', about());
write('404.html', notFound());

const paged = projects.filter(hasPage);
paged.forEach((p, i) => write(`projects/${p.slug}/index.html`, projectPage(p, paged[(i + 1) % paged.length])));

// Remove pages for projects that no longer exist.
for (const dir of fs.existsSync(path.join(root, 'projects')) ? fs.readdirSync(path.join(root, 'projects')) : []) {
    if (!paged.some(p => p.slug === dir)) fs.rmSync(path.join(root, 'projects', dir), { recursive: true });
}

for (const p of projects) {
    if (p.legacy?.file) write(p.legacy.file, redirectPage(hasPage(p) ? projectUrl(p) : '/', p.title));
}
for (const [file, target] of Object.entries(site.redirects.files)) write(file, redirectPage(target, target === '/' ? site.name : 'About'));

const urls = ['/', '/about/', ...paged.map(projectUrl)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `<url><loc>${site.url}${u}</loc></url>`).join('\n')}
</urlset>
`);

console.log(`Built home, about, 404 and ${paged.length} project page${paged.length === 1 ? '' : 's'}.`);
