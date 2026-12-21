document.querySelectorAll("a.language[hreflang], a.mobile-language[hreflang]").forEach(link => {
    const destination = new URL(link.href);
    const keepSection = () => {
        destination.hash = location.hash;
        link.href = destination.href;
    };

    keepSection();
    window.addEventListener("hashchange", keepSection);
    ["pointerenter", "focus", "click"].forEach(event => link.addEventListener(event, keepSection));
});
