import "./header.js";
import "../../js/prefetch_global.js?v=intent";

import "./globe_renderrer.js?v=globe2";

const gallery = document.querySelector("main");
const preview = document.querySelector(".about-gallery-preview");
const previewPhoto = preview.querySelector(".about-gallery-preview-photo");

gallery.addEventListener("click", event => {
    const thumbnail = event.target.closest('button[aria-haspopup="dialog"]')?.querySelector("img");
    if (!thumbnail) return;

    const photo = new Image();
    photo.src = thumbnail.dataset.full || thumbnail.src;
    photo.alt = thumbnail.alt;
    previewPhoto.replaceChildren(photo);
    preview.showModal();
});

preview.addEventListener("click", event => {
    if (event.target === preview) preview.close();
});

preview.addEventListener("close", () => previewPhoto.replaceChildren());
