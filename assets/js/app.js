/* Indrajit Kalita — portfolio
   Reads everything from /content and builds the pages.
   You should not need to edit this file to change text. */
(function () {
  "use strict";

  const PAGES = [
    { id: "home", file: "index.html", key: "nav.home" },
    { id: "research", file: "research.html", key: "nav.research" },
    { id: "publications", file: "publications.html", key: "nav.publications" },
    { id: "resources", file: "resources.html", key: "nav.resources" },
    { id: "writing", file: "writing.html", key: "nav.writing" }
  ];

  const page = document.body.dataset.page || "home";
  // Assamese pages live in /as/, so their files are one folder up
  const ROOT = document.body.dataset.root || "";
  const FILE = page === "home" ? "index.html" : (location.pathname.split("/").pop() || "index.html");
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  let SITE = {}, UI = {}, UI_EN = {}, LANG = "en";

  /* ---------- helpers ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // A value can be "text" or {"en": "...", "as": "..."}
  const tr = (v) => {
    if (v == null) return "";
    if (typeof v === "object" && !Array.isArray(v)) return v[LANG] != null && v[LANG] !== "" ? v[LANG] : (v.en != null ? v.en : "");
    return v;
  };
  const isTranslated = (v) => !(v && typeof v === "object" && !Array.isArray(v)) || (v[LANG] != null && v[LANG] !== "");
  // Mark text that falls back to English so the browser and screen readers know its language
  const trHtml = (v, inline = true) => {
    const s = inline ? mdInline(tr(v)) : esc(tr(v));
    return LANG !== "en" && !isTranslated(v) ? `<span lang="en">${s}</span>` : s;
  };
  const t = (k, vars) => {
    let s = UI[k] != null ? UI[k] : (UI_EN[k] != null ? UI_EN[k] : k);
    if (vars) Object.keys(vars).forEach((n) => { s = s.replace("{" + n + "}", vars[n]); });
    return s;
  };
  const mdInline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
  const isExternal = (u) => /^https?:\/\//.test(u);
  const ext = (u) => isExternal(u) ? ' target="_blank" rel="noopener"' : "";
  // Keep the chosen language when moving between pages
  // Pages of one language sit in the same folder, so links between them are plain file names
  const href = (file, hash = "") => (page === "notfound" ? ROOT + (LANG === "en" ? "" : LANG + "/") : "") + file + hash;
  // Images, PDFs and other files from /content are written relative to the site root
  const asset = (u) => (!u || isExternal(u) || /^(mailto:|\/|#)/.test(u)) ? u : ROOT + u;
  const num = (n) => LANG === "as" ? String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]) : String(n);

  async function getJSON(path) {
    const r = await fetch(ROOT + path, { cache: "no-cache" });
    if (!r.ok) throw new Error(path + " " + r.status);
    return r.json();
  }
  async function getText(path) {
    const r = await fetch(ROOT + path, { cache: "no-cache" });
    if (!r.ok) throw new Error(path + " " + r.status);
    return r.text();
  }
  // Markdown in the chosen language, falling back to English
  async function getMd(name) {
    try { return { html: md(await getText(`content/${LANG}/${name}.md`)), lang: LANG }; }
    catch (e) { return { html: md(await getText(`content/en/${name}.md`)), lang: "en" }; }
  }
  function md(s) {
    const html = window.marked ? window.marked.parse(s) : "<p>" + esc(s) + "</p>";
    return html.replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
  }

  /* ---------- icons ---------- */
  const B = window.ICONS_BRAND || {};
  const line = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
  const ICON = {
    mail: line('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>'),
    download: line('<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14"/>'),
    sun: line('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>'),
    moon: line('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>'),
    menu: line('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    close: line('<path d="M6 6l12 12M18 6 6 18"/>'),
    external: line('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
    copy: line('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
    search: line('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
    code: line('<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>'),
    file: line('<path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7Z"/><path d="M14 3v4h4"/>'),
    rain: line('<path d="M7 15a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 7.5a3.75 3.75 0 0 1-.5 7.5H7Z"/><path d="M8 18.5 7 21M12.5 18.5l-1 2.5M17 18.5l-1 2.5"/>'),
    satellite: line('<path d="m13 7 4 4-6 6-4-4Z"/><path d="m15 5 2-2 4 4-2 2M9 15l-2 2M5 13l-2 2 4 4 2-2"/><path d="M15 21a6 6 0 0 0 6-6M15 17.5a2.5 2.5 0 0 0 2.5-2.5"/>'),
    tree: line('<path d="M12 21v-5M8 16h8l-2.5-3.5H16L12 5l-4 7.5h2.5Z"/><path d="M4.5 21h15"/>'),
    layers: line('<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 12.5 9 5 9-5M3 17l9 5 9-5"/>'),
    globe: line('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/>'),
    mic: line('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
    award: line('<circle cx="12" cy="9" r="5.5"/><path d="m8.5 13.5-1.5 7.5 5-2.5 5 2.5-1.5-7.5"/>'),
    trust: line('<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6Z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>')
  };
  const brand = (name) => B[name] ? `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${B[name]}"/></svg>` : ICON.external;
  const LINK_ICON = { code: ICON.code, pdf: ICON.file, preprint: ICON.file, slides: ICON.file, paper: ICON.external, project: ICON.external, dataset: ICON.external, thesis: ICON.external, read: ICON.external };

  function linksHtml(links) {
    if (!links || !links.length) return "";
    return `<div class="links">${links.map((l) => `<a href="${esc(asset(l.url))}"${ext(l.url)}>${LINK_ICON[l.type] || ICON.external}${esc(l.label ? tr(l.label) : t("link." + l.type))}</a>`).join("")}</div>`;
  }

  const MARK = `<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4.5 18.5c4-5 7.5 1.5 11.5-2.5s7-2.5 11.5 0" fill="none" stroke="var(--belt)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="0.1 4.2"/><path d="M11 9.5v2.5M16 7.5v2.5M21 9.5v2.5M13.5 22v2M18.5 22v2" stroke="var(--rain)" stroke-width="1.8" stroke-linecap="round"/></svg>`;

  /* ---------- rainfield: a stylised rainfall map with the rainbelt traced in red ---------- */
  function rainfield(opts = {}) {
    const W = 1200, H = opts.h || 600, step = opts.step || 15, seed = opts.seed || 7;
    let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const beltY = (x) => H * (opts.y || .58) + Math.sin(x / 170 + 1.2) * H * .09 + Math.sin(x / 61 + .4) * H * .03 + Math.sin(x / 400) * H * .06;
    const fadeFrom = opts.fadeFrom == null ? .3 : opts.fadeFrom;
    let dots = "";
    for (let y = step / 2; y < H; y += step) {
      for (let x = step / 2; x < W; x += step) {
        const dy = (y - beltY(x)) / (H * .2);
        const band = Math.exp(-dy * dy);
        const cells = .55 + .45 * Math.sin(x / 47 + Math.cos(y / 39) * 2.2) * Math.cos(y / 53 - x / 140);
        const fx = Math.min(1, Math.max(0, (x / W - fadeFrom) / .35));
        const v = band * cells * fx * (.8 + rnd() * .4);
        if (v < .16) continue;
        const r = Math.min(step * .36, .6 + v * step * .3);
        dots += `<circle class="d" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill-opacity="${(.12 + v * .5).toFixed(2)}"/>`;
      }
    }
    let path = "";
    for (let x = W * Math.max(0, fadeFrom - .05); x <= W + 4; x += 8) path += (path ? "L" : "M") + x.toFixed(1) + "," + beltY(x).toFixed(1);
    const anim = opts.animate ? " animate" : "";
    return `<svg class="rainfield" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><g class="${opts.animate ? "d animate" : ""}">${dots}</g><path class="belt-glow${anim}" d="${path}"/><path class="belt${anim}" d="${path}"/></svg>`;
  }

  /* ---------- header & footer ---------- */
  function langUrl(code) {
    if (code === LANG) return FILE + location.hash;
    if (page === "notfound") return ROOT + (code === "en" ? "" : code + "/") + "index.html";
    return (code === SITE.defaultLanguage ? "../" : code + "/") + FILE;
  }
  function header() {
    const dark = document.documentElement.dataset.theme === "dark";
    const langs = (SITE.languages || []).map((l) => `<a href="${esc(langUrl(l.code))}" hreflang="${l.code}" lang="${l.code}" data-lang="${l.code}" aria-current="${l.code === LANG}" title="${esc(l.label)}"><span aria-hidden="true">${esc(l.short)}</span><span class="sr-only">${esc(l.label)}</span></a>`).join("");
    $("#site-header").outerHTML = `
      <header class="site-header" id="site-header">
        <div class="wrap bar">
          <a class="brand" href="${href("index.html")}">${MARK}<span>${esc(tr(SITE.name))}</span></a>
          <nav class="nav" id="nav" aria-label="${esc(t("menu"))}">
            ${PAGES.map((p) => `<a href="${href(p.file)}"${p.id === page ? ' aria-current="page"' : ""}>${esc(t(p.key))}</a>`).join("")}
            <a href="${href("index.html", "#contact")}">${esc(t("nav.contact"))}</a>
          </nav>
          <div class="tools">
            <div class="lang-switch" role="group" aria-label="${esc(t("lang.switch"))}">${langs}</div>
            <button class="icon-btn" id="theme-btn" type="button" aria-label="${esc(t(dark ? "theme.toLight" : "theme.toDark"))}">${dark ? ICON.sun : ICON.moon}</button>
            <button class="icon-btn menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="${esc(t("menu"))}">${ICON.menu}</button>
          </div>
        </div>
      </header>`;
    $("#theme-btn").addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      store.set("theme", next);
      const b = $("#theme-btn");
      b.innerHTML = next === "dark" ? ICON.sun : ICON.moon;
      b.setAttribute("aria-label", t(next === "dark" ? "theme.toLight" : "theme.toDark"));
    });
    const mb = $("#menu-btn"), nav = $("#nav");
    mb.addEventListener("click", () => {
      const open = !nav.classList.contains("open");
      nav.classList.toggle("open", open);
      mb.setAttribute("aria-expanded", open);
      mb.innerHTML = open ? ICON.close : ICON.menu;
    });
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); mb.innerHTML = ICON.menu; } });
    const hdr = $("#site-header");
    const onScroll = () => hdr.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }
  function profilesHtml() {
    return `<div class="profiles">${(SITE.links || []).filter((l) => l.url).map((l) => `<a href="${esc(l.url)}"${ext(l.url)} aria-label="${esc(l.label)}" title="${esc(l.label)}">${brand(l.icon)}</a>`).join("")}</div>`;
  }
  function footer() {
    const updated = document.lastModified ? new Date(document.lastModified) : new Date();
    const date = updated.toLocaleDateString(LANG === "as" ? "as-IN" : "en-GB", { year: "numeric", month: "long" });
    $("#site-footer").outerHTML = `
      <footer class="site-footer" id="site-footer">
        <div class="wrap foot">
          <div>© ${num(new Date().getFullYear())} ${esc(tr(SITE.name))}. ${esc(t("footer.rights"))}<br>${esc(t("footer.updated"))}: ${esc(date)}</div>
          ${profilesHtml()}
        </div>
      </footer>`;
  }
  function toast(msg) {
    let el = $(".toast");
    if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add("show");
    clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 1800);
  }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); }
    toast(msg);
  }

  const section = (id, title, body, note = "") => `
    <section class="section" id="${id}" aria-labelledby="${id}-h">
      <div class="wrap section-grid">
        <div class="section-head"><h2 id="${id}-h">${esc(title)}</h2>${note ? `<p>${note}</p>` : ""}</div>
        <div class="section-body">${body}</div>
      </div>
    </section>`;
  const pageTitle = (title, intro, seed) => `
    <header class="page-title">${rainfield({ seed, h: 360, y: .5, fadeFrom: .45, step: 14 })}
      <div class="wrap" style="position:relative"><h1>${esc(title)}</h1>${intro ? `<p>${esc(intro)}</p>` : ""}</div>
    </header>`;

  /* ---------- publications ---------- */
  let HIGHLIGHT = [];
  function authorsHtml(a) {
    let s = esc(a);
    HIGHLIGHT.forEach((h) => { s = s.split(esc(h)).join(`<span class="me">${esc(h)}</span>`); });
    return s;
  }
  function citation(p) {
    return `${p.authors} (${p.year}). ${p.title}. ${p.venue}${p.details ? ", " + p.details : ""}.`;
  }
  const KIND = { journal: "pubs.journal", conference: "pubs.conference", chapter: "pubs.chapter", preprint: "pubs.preprint" };
  function pubHtml(p, i, showKind = true) {
    return `<li class="pub" data-type="${esc(p.type)}">
      <p class="pub-title" lang="en">${esc(p.title)}</p>
      <p class="pub-authors" lang="en">${authorsHtml(p.authors)}</p>
      <p class="pub-venue" lang="en">${esc(p.venue)}${p.details ? `<span class="det">, ${esc(p.details)}</span>` : ""}${showKind ? "" : `<span class="det"> (${esc(p.year)})</span>`}</p>
      <div class="row">
        ${showKind ? `<span class="kind">${esc(t(KIND[p.type] || "pubs.journal"))}</span>` : ""}
        ${p.status ? `<span class="status live">${esc(t("status." + p.status))}</span>` : ""}
        ${p.award ? `<span class="status award">${ICON.award}${esc(tr(p.award))}</span>` : ""}
        ${linksHtml(p.links)}
        <button class="copy-btn" type="button" data-cite="${i}">${ICON.copy}${esc(t("pubs.copyCite"))}</button>
      </div>
    </li>`;
  }
  function bindCopy(root, list) {
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cite]");
      if (b) copy(citation(list[+b.dataset.cite]), t("pubs.copied"));
    });
  }

  /* ---------- pages ---------- */
  const R = {};

  R.home = async () => {
    const [about, interests, news, exp, edu, hon, projects, pubs, beyond, talks] = await Promise.all([
      getMd("about"), getJSON("content/interests.json"), getJSON("content/news.json"), getJSON("content/experience.json"),
      getJSON("content/education.json"), getJSON("content/honours.json"), getJSON("content/projects.json"),
      getJSON("content/publications.json"), getJSON("content/beyond.json"), getJSON("content/talks.json").catch(() => ({ items: [] }))
    ]);
    HIGHLIGHT = pubs.highlight || [];
    const sel = pubs.items.filter((p) => p.selected).sort((a, b) => b.year - a.year);
    const feat = projects.items.filter((p) => p.featured);

    const hero = `
      <section class="hero">
        ${rainfield({ animate: true, seed: 11, fadeFrom: .5, y: .6 })}
        <div class="wrap hero-grid">
          <div>
            <h1>${esc(tr(SITE.name))}</h1>
            <p class="hero-role"><strong>${esc(tr(SITE.role))}</strong><br><span lang="en">${esc(SITE.department)}, ${esc(SITE.organisation)}</span></p>
            <p class="hero-tagline">${esc(tr(SITE.tagline))}</p>
            <div class="actions">
              <a class="btn btn-primary" href="mailto:${esc(SITE.email)}">${ICON.mail}${esc(t("hero.email"))}</a>
              ${SITE.cv ? `<a class="btn" href="${esc(asset(SITE.cv))}" download>${ICON.download}${esc(t("hero.cv"))}</a>` : ""}
            </div>
            ${profilesHtml()}
          </div>
          <div class="hero-photo"><img src="${esc(asset(SITE.photo))}" alt="${esc(tr(SITE.photoAlt))}" width="900" height="979" fetchpriority="high"></div>
        </div>
      </section>`;

    const aboutBody = `<div class="prose"${about.lang !== LANG ? ' lang="en"' : ""}>${about.html}</div>
      <a class="more-link" href="${href("bio.html")}">${esc(t("home.readBio"))}</a>`;

    const interestsBody = `
      <p class="prose" style="font-size:1.12rem">${trHtml(interests.intro)}</p>
      <ul class="keywords" aria-label="${esc(t("home.keywords"))}">${interests.keywords.map((k) => `<li class="chip" lang="en">${esc(tr(k))}</li>`).join("")}</ul>
      <div class="areas">${interests.areas.map((a) => `<div class="area">${ICON[a.icon] || ICON.rain}<h3>${trHtml(a.title)}</h3><p>${trHtml(a.text)}</p></div>`).join("")}</div>`;

    const newsBody = `<ul class="news">${news.items.map((n) => `<li><time>${n.date ? esc(num(n.date)) : ""}</time><p>${trHtml(n.text)}${n.link ? ` <a href="${esc(n.link)}"${ext(n.link)}>${esc(t("link.read"))}</a>` : ""}</p></li>`).join("")}</ul>`;

    const projBody = `<div class="projects">${feat.map(projectHtml).join("")}</div>
      <a class="more-link" href="${href("research.html")}">${esc(t("home.allProjects"))}</a>`;

    const expBody = `<ol class="timeline">${exp.items.map((e) => `
      <li class="${e.end ? "" : "current"}">
        <div class="t-top"><span class="t-role">${trHtml(e.role)}</span><span class="t-dates">${esc(num(e.start))} – ${esc(e.end ? num(e.end) : t("home.now"))}</span></div>
        <div class="t-org"><span lang="en">${esc(e.org)}</span>, ${trHtml(e.place)}</div>
        ${e.text ? `<p class="t-text">${trHtml(e.text)}</p>` : ""}
      </li>`).join("")}</ol>`;

    const eduBody = `<ul class="plain-list">${edu.items.map((e) => `
      <li><div><strong lang="en">${esc(e.degree)}</strong><br><span lang="en">${esc(e.org)}</span></div><span class="yr">${esc(num(e.years))}</span>
      ${e.note ? `<span class="sub" lang="en">${e.link ? `<a href="${esc(asset(e.link))}"${ext(e.link)}>${esc(e.note)}</a>` : esc(e.note)}</span>` : ""}</li>`).join("")}</ul>`;

    const honBody = `<div class="two-col">
      <div><h3>${esc(t("home.honours"))}</h3><ul class="plain-list honours">${hon.honours.map((h) => `<li><span class="yr">${esc(num(h.year))}</span><span>${trHtml(h.text)}</span></li>`).join("")}</ul></div>
      <div><h3>${esc(t("home.service"))}</h3><ul class="plain-list">${hon.service.map((h) => `<li><span>${trHtml(h.text)}</span></li>`).join("")}</ul></div>
    </div>`;

    const selBody = `<ul class="pubs selected-pubs">${sel.map((p) => pubHtml(p, pubs.items.indexOf(p), false)).join("")}</ul>
      <a class="more-link" href="${href("publications.html")}">${esc(t("home.allPublications"))}</a>`;

    const talksBody = `<ul class="news talks">${talks.items.map((x) => `<li><time>${esc(num(x.date))}</time><div><p class="t-role" lang="en">${esc(x.title)}</p><p class="t-text" lang="en">${esc(x.event)}</p></div></li>`).join("")}</ul>`;

    const beyondBody = `<div class="beyond"><p class="prose">${trHtml(beyond.text)}</p>${beyond.photo ? `<img src="${esc(asset(beyond.photo))}" alt="${esc(tr(beyond.photoAlt))}" loading="lazy" width="1400" height="933">` : ""}</div>`;

    const contact = `
      <section class="section" id="contact" style="border-top:0">
        <div class="wrap">
          <div class="contact-band">
            ${rainfield({ seed: 5, h: 500, y: .62, fadeFrom: .35, step: 16 })}
            <div>
              <h2>${esc(t("contact.title"))}</h2>
              <p>${trHtml(SITE.contactText)}</p>
              <a class="mail" href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>
            </div>
            <div class="office"><strong>${esc(t("contact.office"))}</strong><span lang="en">${esc(SITE.address)}</span></div>
          </div>
        </div>
      </section>`;

    $("#main").innerHTML = hero +
      section("about", t("nav.home"), aboutBody) +
      section("interests", t("home.interests"), interestsBody) +
      section("news", t("home.news"), newsBody) +
      section("projects", t("home.projects"), projBody) +
      section("publications", t("home.selected"), selBody, `${esc(t("pubs.scholarNote"))} <a href="${esc(SITE.scholar)}" target="_blank" rel="noopener">Google Scholar</a>.`) +
      (talks.items.length ? section("talks", t("home.talks"), talksBody) : "") +
      section("experience", t("home.experience"), expBody) +
      section("education", t("home.education"), eduBody) +
      section("honours", t("home.honoursService"), honBody) +
      section("beyond", t("home.beyond"), beyondBody) +
      contact;
    bindCopy($("#publications"), pubs.items);
  };

  function projectHtml(p) {
    const cover = /rainfall|area/.test(p.image || "");
    return `<article class="project">
      ${p.image ? `<figure class="${cover ? "cover" : ""}"><img src="${esc(asset(p.image))}" alt="${esc(tr(p.imageAlt))}" loading="lazy"></figure>` : `<figure class="noimg">${rainfield({ seed: (tr(p.title).length * 7) % 97 + 3, h: 675, y: .55, fadeFrom: 0, step: 22 })}${ICON[p.icon] || ICON.globe}</figure>`}
      <div class="meta">${p.status === "ongoing" ? `<span class="status live">${esc(t("research.ongoing"))}</span>` : ""}${p.years ? `<span>${esc(num(p.years))}</span>` : ""}</div>
      <h3>${trHtml(p.title)}</h3>
      <p>${trHtml(p.summary)}</p>
      ${p.tags ? `<ul class="tags" lang="en">${p.tags.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${linksHtml(p.links)}
    </article>`;
  }

  R.research = async () => {
    const d = await getJSON("content/projects.json");
    const on = d.items.filter((p) => p.status === "ongoing"), past = d.items.filter((p) => p.status !== "ongoing");
    $("#main").innerHTML = pageTitle(t("research.title"), t("research.intro"), 3) + `
      <div class="wrap">
        <h2 class="sub-head">${esc(t("research.ongoing"))}</h2>
        <div class="projects">${on.map(projectHtml).join("")}</div>
        <h2 class="sub-head">${esc(t("research.past"))}</h2>
        <div class="projects">${past.map(projectHtml).join("")}</div>
      </div>`;
  };

  R.publications = async () => {
    const d = await getJSON("content/publications.json");
    HIGHLIGHT = d.highlight || [];
    const items = d.items.slice().sort((a, b) => b.year - a.year);
    const types = ["journal", "conference", "chapter", "preprint"].filter((k) => items.some((p) => p.type === k));
    let filter = "all", q = "";
    $("#main").innerHTML = pageTitle(t("pubs.title"), t("pubs.intro"), 9) + `
      <div class="wrap">
        <div class="pub-tools">
          <div class="filters" role="group" aria-label="${esc(t("pubs.title"))}">
            <button type="button" data-f="all" aria-pressed="true">${esc(t("pubs.all"))}<span class="n">${num(items.length)}</span></button>
            ${types.map((k) => `<button type="button" data-f="${k}" aria-pressed="false">${esc(t(KIND[k]))}<span class="n">${num(items.filter((p) => p.type === k).length)}</span></button>`).join("")}
          </div>
          <label class="search">${ICON.search}<span class="sr-only">${esc(t("pubs.search"))}</span><input type="search" id="pub-q" placeholder="${esc(t("pubs.search"))}" autocomplete="off"></label>
        </div>
        <div id="pub-list" aria-live="polite"></div>
        <p style="margin-top:2rem;font-family:var(--sans);color:var(--muted)">${esc(t("pubs.scholarNote"))} <a href="${esc(SITE.scholar)}" target="_blank" rel="noopener">Google Scholar</a>.</p>
      </div>`;
    const list = $("#pub-list");
    function draw() {
      const ql = q.toLowerCase();
      const shown = items.filter((p) => (filter === "all" || p.type === filter) && (!ql || (p.title + " " + p.authors + " " + p.venue + " " + p.year).toLowerCase().includes(ql)));
      if (!shown.length) { list.innerHTML = `<p class="empty">${esc(t("pubs.none"))}</p>`; return; }
      const years = [...new Set(shown.map((p) => p.year))];
      list.innerHTML = years.map((y) => `<section class="year-group"><h2>${esc(num(y))}</h2><ul class="pubs">${shown.filter((p) => p.year === y).map((p) => pubHtml(p, d.items.indexOf(p))).join("")}</ul></section>`).join("");
    }
    $(".filters").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      filter = b.dataset.f;
      document.querySelectorAll(".filters button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      draw();
    });
    $("#pub-q").addEventListener("input", (e) => { q = e.target.value.trim(); draw(); });
    bindCopy(list, d.items);
    draw();
  };

  R.resources = async () => {
    const [d, pubs] = await Promise.all([getJSON("content/datasets.json"), getJSON("content/publications.json")]);
    HIGHLIGHT = pubs.highlight || [];
    $("#main").innerHTML = pageTitle(t("res.title"), t("res.intro"), 21) + `
      <div class="wrap">
        <h2 class="sub-head">${esc(t("res.datasets"))}</h2>
        <div>${d.items.map((x) => `
          <article class="dataset" id="${esc((x.name.match(/\(([^)]+)\)/) || [, ""])[1].toLowerCase())}">
            <figure><img src="${esc(asset(x.image))}" alt="${esc(tr(x.imageAlt))}" loading="lazy"></figure>
            <div>
              <h3 lang="en">${esc(x.name)}</h3>
              <ul class="facts" lang="en">${x.facts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
              <p lang="en">${esc(tr(x.description))}</p>
              <p class="access"><strong>${esc(t("res.access"))}:</strong> ${trHtml(x.access)} <a href="mailto:${esc(SITE.email)}?subject=${encodeURIComponent("Dataset request: " + x.name)}">${esc(SITE.email)}</a></p>
              <details class="cite"><summary>${esc(t("res.cite"))}</summary><ol lang="en">${x.cite.map((c) => `<li>${authorsHtml(c)}</li>`).join("")}</ol></details>
              ${linksHtml(x.links)}
            </div>
          </article>`).join("")}</div>
        <h2 class="sub-head" style="margin-top:1rem">${esc(t("res.software"))}</h2>
        <div class="software">${(d.software || []).map((s) => `
          <a class="soft" href="${esc(s.url)}"${ext(s.url)}>
            <h3 lang="en">${brand("github")}${esc(s.name)}</h3>
            <p>${trHtml(s.description)}</p>
            <ul class="tags" lang="en">${(s.tags || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          </a>`).join("")}</div>
      </div>`;
  };

  R.writing = async () => {
    const d = await getJSON("content/writing.json");
    $("#main").innerHTML = pageTitle(t("writing.title"), t("writing.intro"), 17) + `
      <div class="wrap">
        ${d.items.length ? `<ul class="articles">${d.items.map((a) => `
          <li class="article">
            <div class="meta">${[a.where, a.date ? num(a.date) : ""].filter(Boolean).map(esc).join(", ")}</div>
            <h2 lang="en"><a href="${esc(a.url)}"${ext(a.url)}>${esc(a.title)}</a></h2>
            <p>${trHtml(a.summary)}</p>
            ${linksHtml([{ type: "read", url: a.url }])}
          </li>`).join("")}</ul>` : `<p class="empty">${esc(t("writing.empty"))}</p>`}
      </div>`;
  };

  R.bio = async () => {
    const [bio, beyond] = await Promise.all([getMd("bio"), getJSON("content/beyond.json")]);
    const short = tr(beyond.shortBio);
    $("#main").innerHTML = pageTitle(t("bio.title"), "", 13) + `
      <div class="wrap bio-layout">
        <div>
          <div class="prose"${bio.lang !== LANG ? ' lang="en"' : ""}>${bio.html}</div>
          ${short ? `<aside class="short-bio"><h2>${esc(t("bio.short"))}</h2><p>${esc(short)}</p><button class="btn" type="button" id="copy-bio">${ICON.copy}${esc(t("bio.copy"))}</button></aside>` : ""}
          <p style="margin-top:2rem"><a class="more-link" style="margin:0" href="${href("index.html")}">${esc(t("bio.back"))}</a></p>
        </div>
        <aside class="bio-side">
          <img src="${esc(asset(SITE.photo))}" alt="${esc(tr(SITE.photoAlt))}" width="900" height="979">
          ${SITE.cv ? `<a class="btn" href="${esc(asset(SITE.cv))}" download>${ICON.download}${esc(t("hero.cv"))}</a>` : ""}
          ${profilesHtml()}
        </aside>
      </div>`;
    const cb = $("#copy-bio"); if (cb) cb.addEventListener("click", () => copy(short, t("bio.copied")));
  };

  R.notfound = async () => {
    $("#main").innerHTML = pageTitle(t("notFound"), "", 2) + `<div class="wrap"><a class="btn btn-primary" href="${href("index.html")}">${esc(t("nav.home"))}</a></div>`;
  };

  /* ---------- start ---------- */
  async function start() {
    try {
      SITE = await getJSON("content/site.json");
      const codes = (SITE.languages || []).map((l) => l.code);
      LANG = codes.includes(document.body.dataset.lang) ? document.body.dataset.lang : SITE.defaultLanguage;
      // Old links used ?lang=as; send them to the Assamese page
      const fromUrl = new URLSearchParams(location.search).get("lang");
      if (fromUrl && fromUrl !== LANG && codes.includes(fromUrl) && page !== "notfound") { location.replace(langUrl(fromUrl)); return; }
      document.documentElement.lang = LANG;
      UI_EN = await getJSON("content/ui/en.json");
      UI = LANG === "en" ? UI_EN : await getJSON(`content/ui/${LANG}.json`).catch(() => UI_EN);
      const skip = $(".skip-link"); if (skip) skip.textContent = t("skip");
      header(); footer();
      await (R[page] || R.home)();
      const titles = { home: "", research: t("research.title"), publications: t("pubs.title"), resources: t("res.title"), writing: t("writing.title"), bio: t("bio.title"), notfound: t("notFound") };
      document.title = (titles[page] ? titles[page] + " | " : "") + tr(SITE.name) + (page === "home" ? " | " + tr(SITE.role) + ", " + SITE.organisation : "");
      $("#main").removeAttribute("aria-busy");
      if (location.hash) { const el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
    } catch (err) {
      console.error(err);
      $("#main").innerHTML = `<div class="error-box">${esc(t("loadError"))}<br><small>${esc(err.message)}</small></div>`;
    }
  }
  start();
})();
