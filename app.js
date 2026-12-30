(() => {
    'use strict';

    const { owner, about, research, projects } = window.PORTFOLIO;

    const view = document.getElementById('view');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // --- Markup helpers ---

    const esc = value => String(value).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const src = path => esc(encodeURI(path));
    const shortUrl = url => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

    const EXTERNAL = ' target="_blank" rel="noopener noreferrer"';

    const backLink = (text, route) => `<a class="back" href="#${route}">&larr; ${esc(text)}</a>`;

    // items: { label, href, detail?, attrs? }
    function menu(name, items) {
        return `<nav aria-label="${esc(name)}"><ul class="menu">${items.map(item =>
            `<li><a href="${esc(item.href)}"${item.attrs || ''}><span class="label">${esc(item.label)}</span>`
            + (item.detail ? `<span class="detail">${esc(item.detail)}</span>` : '')
            + `</a></li>`
        ).join('')}</ul></nav>`;
    }

    function meta(pairs) {
        return `<dl class="meta">${pairs.map(([key, value]) => `<div><dt>${esc(key)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
    }

    function figure(item) {
        const tone = item.tone ? ` class="tone-${item.tone}"` : '';
        const caption = item.caption ? `<figcaption>${esc(item.caption)}</figcaption>` : '';
        const media = item.video
            ? `<video${tone} src="${src(item.video)}#t=0.1" controls muted loop playsinline preload="metadata"${reduceMotion ? '' : ' autoplay'}${item.caption ? ` aria-label="${esc(item.caption)}"` : ''}></video>`
            : `<img${tone} src="${src(item.image)}" alt="${esc(item.alt || item.caption || '')}" decoding="async">`;
        return `<figure>${media}${caption}</figure>`;
    }

    function table(data) {
        const head = `<thead><tr>${data.head.map(cell => `<th scope="col">${esc(cell)}</th>`).join('')}</tr></thead>`;
        const rows = data.rows.map(row =>
            `<tr>${row.map((cell, i) => `<td${i ? ` data-label="${esc(data.head[i])}"` : ''}>${esc(cell)}</td>`).join('')}</tr>`
        ).join('');
        return `<table>${head}<tbody>${rows}</tbody></table>`;
    }

    function block(b) {
        if (b.h) return `<h2>${esc(b.h)}</h2>`;
        if (b.sub) return `<h3>${esc(b.sub)}</h3>`;
        if (b.p) return `<p>${b.p}</p>`;
        if (b.list) return `<ul class="body-list">${b.list.map(li => `<li>${li}</li>`).join('')}</ul>`;
        if (b.steps) return `<ol class="body-list">${b.steps.map(li => `<li>${li}</li>`).join('')}</ol>`;
        if (b.media) return `<div class="media${b.media.length === 1 ? ' is-single' : ''}">${b.media.map(figure).join('')}</div>`;
        if (b.link) return `<p><a href="${esc(b.link)}"${EXTERNAL}>${esc(b.label)}</a></p>`;
        if (b.table) return table(b.table);
        return '';
    }

    // --- Pages ---

    const dateOf = project => (project.meta.find(([key]) => key === 'Date') || [])[1];

    const pages = {
        home: () =>
            `<h1>${esc(owner.name)}</h1>`
            + `<p class="muted">${esc(owner.tagline)}</p>`
            + menu('Main menu', [
                { label: 'Projects', href: '#/projects' },
                { label: 'Research', href: '#/research' },
                { label: 'About', href: '#/about' },
                { label: 'Resume & Contact', href: '#/contact' }
            ]),

        projects: () =>
            backLink('Home', '/')
            + `<h1>Projects</h1>`
            + menu('Projects', projects.map(p => ({ label: p.label, href: '#/projects/' + p.id, detail: dateOf(p) }))),

        project: p =>
            backLink('Projects', '/projects')
            + `<h1>${esc(p.title || p.label)}</h1>`
            + meta(p.stack ? p.meta.concat([['Stack', p.stack.join(', ')]]) : p.meta)
            + p.body.map(block).join('')
            + backLink('Projects', '/projects'),

        research: () =>
            backLink('Home', '/')
            + `<h1>Research</h1>`
            + research.map(r =>
                `<h2>${esc(r.title)}</h2>`
                + meta(r.meta)
                + `<p>${esc(r.summary)}</p>`
                + `<h3>Citation</h3>`
                + `<p>${esc(r.citation)}</p>`
            ).join(''),

        about: () =>
            backLink('Home', '/')
            + `<h1>About</h1>`
            + (about.portrait
                ? `<div class="profile"><img src="${src(about.portrait)}" alt="Portrait of ${esc(owner.name)}">${meta(about.meta)}</div>`
                : meta(about.meta))
            + about.body.map(text => `<p>${esc(text)}</p>`).join(''),

        contact: () =>
            backLink('Home', '/')
            + `<h1>Resume &amp; Contact</h1>`
            + menu('Contact', [
                { label: 'Resume', detail: 'Download PDF', href: owner.resume, attrs: ' download' },
                { label: 'Email', detail: owner.email, href: 'mailto:' + owner.email },
                { label: 'GitHub', detail: shortUrl(owner.github), href: owner.github, attrs: EXTERNAL },
                { label: 'LinkedIn', detail: shortUrl(owner.linkedin), href: owner.linkedin, attrs: EXTERNAL }
            ]),

        missing: () => backLink('Home', '/') + `<h1>Page not found</h1>`
    };

    // --- Routing ---

    // Addresses used by earlier versions of the site
    const RENAMED = { archive: 'projects', personnel: 'about' };

    const TITLES = { projects: 'Projects', research: 'Research', about: 'About', contact: 'Resume & Contact' };

    function resolve(path) {
        const parts = path.split('/').filter(Boolean);
        const section = RENAMED[parts[0]] || parts[0];
        const id = parts[1];

        if (!section || section === 'config') return { key: '/', parent: null, title: '', render: pages.home };
        if (section === 'projects' && id && parts.length === 2) {
            const project = projects.find(p => p.id === id);
            if (project) {
                return { key: '/projects/' + id, parent: '/projects', title: project.title || project.label, render: () => pages.project(project) };
            }
        }
        if (Object.hasOwn(TITLES, section) && !id) {
            return { key: '/' + section, parent: '/', title: TITLES[section], render: pages[section] };
        }
        return { key: path, parent: '/', title: 'Page not found', render: pages.missing };
    }

    let current = null;

    function show() {
        const previous = current;
        current = resolve(decodeURIComponent(location.hash.slice(1)));

        document.title = current.title ? `${current.title} - ${owner.name}` : `${owner.name} - Portfolio`;
        view.innerHTML = current.render();
        window.scrollTo(0, 0);
        if (!previous) return;

        // Keyboard users land on the link they came from, or on the new page's heading.
        const cameFrom = Array.from(view.querySelectorAll('.menu a')).find(a => a.getAttribute('href') === '#' + previous.key);
        const heading = view.querySelector('h1');
        heading.tabIndex = -1;
        (cameFrom || heading).focus({ preventScroll: true });
    }

    // Mirrors this tab's history, so going back to the parent page steps back
    // instead of adding another entry.
    const trail = [];
    let replacing = false;

    function onRoute() {
        show();
        if (replacing) {
            trail[trail.length - 1] = current.key;
            replacing = false;
        } else if (trail.length > 1 && trail[trail.length - 2] === current.key) {
            trail.pop();
        } else if (trail[trail.length - 1] !== current.key) {
            trail.push(current.key);
        }
    }

    function goBack() {
        if (current.parent === null) return;
        if (trail.length > 1 && trail[trail.length - 2] === current.parent) {
            history.back();
        } else {
            replacing = true;
            location.replace('#' + current.parent);
        }
    }

    view.addEventListener('click', event => {
        if (!event.target.closest('.back') || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        goBack();
    });

    // --- Keyboard: arrows or W/S move through a menu, Enter opens, Esc or Backspace goes back ---

    function step(dir) {
        const links = Array.from(view.querySelectorAll('.menu a'));
        const index = links.indexOf(document.activeElement);
        const next = index < 0 ? (dir > 0 ? 0 : links.length - 1) : index + dir;
        if (links[next]) links[next].focus();
    }

    document.addEventListener('keydown', event => {
        if (event.altKey || event.ctrlKey || event.metaKey || document.fullscreenElement) return;
        if (event.target.closest('video') && event.key !== 'Escape') return;

        const down = event.key === 'ArrowDown' || event.key.toLowerCase() === 's';
        const up = event.key === 'ArrowUp' || event.key.toLowerCase() === 'w';

        if (event.key === 'Escape' || event.key === 'Backspace') {
            event.preventDefault();
            goBack();
        } else if (down || up) {
            const dir = down ? 1 : -1;
            if (view.querySelector('.menu')) {
                event.preventDefault();
                step(dir);
            } else if (!event.key.startsWith('Arrow')) {
                // Pages without a menu scroll; the arrow keys already do that natively.
                window.scrollBy({ top: dir * window.innerHeight * 0.4, behavior: reduceMotion ? 'auto' : 'smooth' });
            }
        }
    });

    history.scrollRestoration = 'manual';
    window.addEventListener('hashchange', onRoute);
    onRoute();
})();
