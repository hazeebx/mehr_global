// Only prefetch on navigation intent.
const siteRoot = new URL("../", import.meta.url);
const pages = [
    ["mehr_ar_text_only.html", "css/style.css"],
    ["about_us_page/about_ar.html", "about_us_page/css/style.css"],
    ["services_page/services_ar.html", "services_page/css/style.css"],
    ["index.html", "css/style.css"],
    ["about_us_page/about_page.html", "about_us_page/css/style.css"],
    ["services_page/services.html", "services_page/css/style.css"]
];

const warmed = new Set();

function prefetch(path, as) {
    const url = new URL(path, siteRoot);
    if (warmed.has(url.href) || (as === "document" && url.pathname === location.pathname)) return;
    warmed.add(url.href);
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = url.href;
    link.as = as;
    document.head.appendChild(link);
}

function warmPage(path) {
    const page = pages.find(([html]) => html === path);
    if (!page) return;
    prefetch(page[0], "document");
    prefetch(page[1], "style");
}

document.querySelectorAll("a[href]").forEach(link => {
    if (!link.href.startsWith(siteRoot.href)) return;
    const path = new URL(link.href).pathname.slice(siteRoot.pathname.length);
    const warm = () => warmPage(path);
    link.addEventListener("pointerenter", warm, { once: true });
    link.addEventListener("focus", warm, { once: true });
});
