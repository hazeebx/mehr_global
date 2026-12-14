// Warm the site's pages and primary styles after the current page becomes idle.
const siteRoot = new URL("../", import.meta.url);
const pages = [
    ["index.html", "css/style.css"],
    ["about_us_page/about_page.html", "about_us_page/css/style.css"],
    ["services_page/services.html", "services_page/css/style.css"]
];
const pageResources = [
    "about_us_page/css/temporary.css",
    "about_us_page/css/hero.css",
    "about_us_page/css/header.css",
    "about_us_page/css/about_sections.css",
    "about_us_page/js/script.js",
    "services_page/css/temporary.css",
    "services_page/css/hero.css",
    "services_page/css/header.css",
    "services_page/css/services.css",
    "services_page/js/script.js"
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

const warmOtherPages = () => {
    pages.forEach(([path]) => warmPage(path));
    pageResources.forEach(path => prefetch(path, path.endsWith(".css") ? "style" : "script"));
};
if ("requestIdleCallback" in window) {
    requestIdleCallback(warmOtherPages, { timeout: 1200 });
} else {
    setTimeout(warmOtherPages, 400);
}

document.querySelectorAll("a[href]").forEach(link => {
    if (!link.href.startsWith(siteRoot.href)) return;
    const path = new URL(link.href).pathname.slice(siteRoot.pathname.length);
    const warm = () => warmPage(path);
    link.addEventListener("pointerenter", warm, { once: true });
    link.addEventListener("focus", warm, { once: true });
});

// A prefetched document still has to load its CSS, scripts, and portraits on
// navigation. Prerender About once the Home intro has finished so those
// resources are ready before the browser starts the cross-page transition.
const isHome = location.pathname === siteRoot.pathname ||
    location.pathname === new URL("index.html", siteRoot).pathname;

if (isHome && HTMLScriptElement.supports?.("speculationrules")) {
    const prepareAbout = () => {
        if (document.querySelector('script[type="speculationrules"][data-about-prerender]')) return;
        const rule = document.createElement("script");
        rule.type = "speculationrules";
        rule.dataset.aboutPrerender = "";
        rule.textContent = JSON.stringify({
            prerender: [{ urls: [new URL("about_us_page/about_page.html", siteRoot).href] }]
        });
        document.head.appendChild(rule);
    };

    const afterIntro = () => {
        if ("requestIdleCallback" in window) {
            requestIdleCallback(prepareAbout, { timeout: 1500 });
        } else {
            setTimeout(prepareAbout, 300);
        }
    };

    const loader = document.getElementById("loader");
    if (loader) {
        const observer = new MutationObserver(() => {
            if (document.contains(loader)) return;
            observer.disconnect();
            afterIntro();
        });
        observer.observe(document.body, { childList: true });
    } else {
        afterIntro();
    }
}

