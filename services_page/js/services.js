import * as catalog from "./catalog.js";
import arabicServiceCopy from "./services-ar-copy.js?v=1";

const isArabicServices = document.documentElement.lang === "ar";

function localizedCatalog(value) {
    if (!isArabicServices) return value;
    if (typeof value === "string") {
        return Object.hasOwn(arabicServiceCopy, value) ? arabicServiceCopy[value] : value;
    }
    if (Array.isArray(value)) return value.map(localizedCatalog);
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, localizedCatalog(entry)]));
}

// ============================================================
// SERVICE DATA
// ============================================================

const itData = localizedCatalog(catalog.itData);

const isoData = localizedCatalog(catalog.isoData);


// ============================================================
// RENDER IT LIST
// ============================================================

const itList = document.getElementById("itList");

function renderItList(filter = "") {
    itList.innerHTML = "";

    Object.entries(itData)
        .filter(([key, item]) => {
            const q = filter.trim().toLowerCase();

            if (!q) return true;

            return (
                item.title.toLowerCase().includes(q) ||
                item.subtitle.toLowerCase().includes(q)
            );
        })
        .forEach(([key, item], index) => {

            const button = document.createElement("button");
            button.type = "button";
            button.className = "explorer-item" + (index === 0 ? " active" : "");

            button.dataset.it = key;

            button.innerHTML = `
                <span class="item-icon">${item.icon}</span>
                <span class="item-copy">
                    <span class="item-code">${item.title}</span>
                    <span class="item-name">${item.subtitle}</span>
                </span>
                <span class="item-arrow">›</span>
            `;

            itList.appendChild(button);
        });

    const first = itList.querySelector(".explorer-item");

    if (first) {
        updateItPanel(first.dataset.it);
    }
}

function updateItPanel(key) {
    const item = itData[key];

    if (!item) return;
    document.getElementById("itPage").href = catalog.servicePath("it", key, isArabicServices);

    document.querySelectorAll("#itList .explorer-item").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.it === key);
    });

    document.getElementById("itTitle").textContent = item.title;
    document.getElementById("itSubtitle").textContent = item.subtitle;
    document.getElementById("itDescription").textContent = item.description;

    const image = document.getElementById("itImage");
    image.src = item.image;
    image.alt = item.title;

    document.getElementById("itCapabilities").innerHTML =
        item.capabilities
            .map(text => `
                <div class="check-item">
                    <span class="check">✓</span>
                    <span>${text}</span>
                </div>
            `)
            .join("");
}

itList.addEventListener("click", (event) => {
    const button = event.target.closest(".explorer-item");
    if (!button) return;

    updateItPanel(button.dataset.it);
});

document.getElementById("itSearch").addEventListener("input", (event) => {
    renderItList(event.target.value);
});

renderItList();


// ============================================================
// RENDER ISO LIST
// ============================================================

const isoList = document.getElementById("isoList");

const isoLabels = localizedCatalog({
    "9001": ["◎", "ISO 9001:2015", "Quality Management System"],
    "14001": ["◯", "ISO 14001:2015", "Environmental Management System"],
    "45001": ["♙", "ISO 45001:2018", "Occupational Health & Safety"],
    "13485": ["◈", "ISO 13485:2016", "Medical Devices QMS"],
    "17025": ["⚗", "ISO 17025:2017", "Laboratory Management System"],
    "22000": ["♜", "ISO 22000:2018", "Food Safety Management System"],
    "22301": ["♜", "ISO 22301", "Business Continuity Management System"]

});

function renderIsoList(filter = "") {
    isoList.innerHTML = "";

    Object.entries(isoData)
        .filter(([key, item]) => {
            const q = filter.trim().toLowerCase();
            if (!q) return true;

            return (
                item.title.toLowerCase().includes(q) ||
                item.subtitle.toLowerCase().includes(q)
            );
        })
        .forEach(([key, item], index) => {

            const [icon, code, name] = isoLabels[key];

            const button = document.createElement("button");

            button.type = "button";
            button.className = "explorer-item" + (index === 0 ? " active" : "");
            button.dataset.iso = key;

            button.innerHTML = `
                <span class="item-icon">${icon}</span>
                <span class="item-copy">
                    <span class="item-code">${code}</span>
                    <span class="item-name">${name}</span>
                </span>
                <span class="item-arrow">›</span>
            `;

            isoList.appendChild(button);
        });

    const first = isoList.querySelector(".explorer-item");

    if (first) {
        updateIsoPanel(first.dataset.iso);
    }
}

function updateIsoPanel(key) {
    const item = isoData[key];

    if (!item) return;
    document.getElementById("isoPage").href = catalog.servicePath("iso", key, isArabicServices);

    document.querySelectorAll("#isoList .explorer-item").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.iso === key);
    });

    document.getElementById("isoTitle").textContent = item.title;
    document.getElementById("isoSubtitle").textContent = item.subtitle;
    document.getElementById("isoDescription").textContent = item.description;

    const image = document.getElementById("isoImage");
    image.src = item.image;
    image.alt = item.title;

    document.getElementById("isoBenefits").innerHTML =
        item.benefits
            .map(text => `
                <div class="check-item">
                    <span class="check">✓</span>
                    <span>${text}</span>
                </div>
            `)
            .join("");
}

isoList.addEventListener("click", (event) => {
    const button = event.target.closest(".explorer-item");
    if (!button) return;

    updateIsoPanel(button.dataset.iso);
});

document.getElementById("isoSearch").addEventListener("input", (event) => {
    renderIsoList(event.target.value);
});

renderIsoList();


// ============================================================
// RENDER API LIST
// ============================================================

const apiData = localizedCatalog(catalog.apiData);


// ============================================================
// API LABELS
// ============================================================

const apiLabels = localizedCatalog({

    "q1": [
        "◈",
        "API Spec Q1",
        "Quality Management System"
    ],

    "q2": [
        "◇",
        "API Spec Q2",
        "Service Supply Organization QMS"
    ],

    "monogram": [
        "◎",
        "API Monogram",
        "Product Certification"
    ]

});


// ============================================================
// RENDER API LIST
// ============================================================

const apiList = document.getElementById("apiList");

function renderApiList(filter = "") {

    if (!apiList) return;

    apiList.innerHTML = "";

    Object.entries(apiData)

        .filter(([key, item]) => {

            const q = filter.trim().toLowerCase();

            if (!q) return true;

            return (
                item.title.toLowerCase().includes(q) ||
                item.subtitle.toLowerCase().includes(q)
            );

        })

        .forEach(([key, item], index) => {

            const [icon, code, name] =
                apiLabels[key];

            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "explorer-item" +
                (index === 0 ? " active" : "");

            button.dataset.api = key;

            button.innerHTML = `

                <span class="item-icon">
                    ${icon}
                </span>

                <span class="item-copy">

                    <span class="item-code">
                        ${code}
                    </span>

                    <span class="item-name">
                        ${name}
                    </span>

                </span>

                <span class="item-arrow">
                    ›
                </span>

            `;

            apiList.appendChild(button);

        });


    const first =
        apiList.querySelector(".explorer-item");

    if (first) {

        updateApiPanel(
            first.dataset.api
        );

    }

}


// ============================================================
// UPDATE API PANEL
// ============================================================

function updateApiPanel(key) {

    const item = apiData[key];

    if (!item) return;
    document.getElementById("apiPage").href = catalog.servicePath("api", key, isArabicServices);


    document
        .querySelectorAll("#apiList .explorer-item")
        .forEach(btn => {

            btn.classList.toggle(
                "active",
                btn.dataset.api === key
            );

        });


    document.getElementById("apiTitle")
        .textContent = item.title;


    document.getElementById("apiSubtitle")
        .textContent = item.subtitle;


    document.getElementById("apiDescription")
        .textContent = item.description;


    const image =
        document.getElementById("apiImage");

    image.src = item.image;
    image.alt = item.title;


    document.getElementById("apiCapabilities")
        .innerHTML =

        item.capabilities

            .map(text => `

                <div class="check-item">

                    <span class="check">
                        ✓
                    </span>

                    <span>
                        ${text}
                    </span>

                </div>

            `)

            .join("");

}


// ============================================================
// API LIST CLICK
// ============================================================

if (apiList) {

    apiList.addEventListener(
        "click",
        (event) => {

            const button =
                event.target.closest(
                    ".explorer-item"
                );

            if (!button) return;

            updateApiPanel(
                button.dataset.api
            );

        }
    );

}


// ============================================================
// API SEARCH
// ============================================================

const apiSearch =
    document.getElementById("apiSearch");

if (apiSearch) {

    apiSearch.addEventListener(
        "input",
        (event) => {

            renderApiList(
                event.target.value
            );

        }
    );

}


// ============================================================
// INITIAL API RENDER
// ============================================================

renderApiList();



const contractingData = localizedCatalog(catalog.contractingData);

const contractingIndustries = localizedCatalog([
    "Hotels & Hospitality",
    "Hospitals & Healthcare",
    "Airports & Aviation",
    "Educational Institutions",
    "Universities & Research Centers",
    "Metro & Rail Infrastructure",
    "Industrial Facilities",
    "Manufacturing Plants",
    "Commercial Buildings",
    "Shopping Malls",
    "Data Centers",
    "Government Projects",
    "Residential Developments",
    "Oil & Gas Support Facilities",
    "Logistics & Warehousing Centers"
]);

// ============================================================
// RENDER CONTRACTING LIST
// ============================================================

const contractingList =
    document.getElementById("contractingList");


function renderContractingList(filter = "") {

    contractingList.innerHTML = "";

    Object.entries(contractingData)

        .filter(([key, item]) => {

            const q =
                filter.trim().toLowerCase();

            if (!q) return true;

            return (
                item.title
                    .toLowerCase()
                    .includes(q) ||

                item.subtitle
                    .toLowerCase()
                    .includes(q)
            );

        })

        .forEach(([key, item], index) => {

            const button =
                document.createElement("button");

            button.type = "button";

            button.className =
                "explorer-item" +
                (index === 0 ? " active" : "");

            button.dataset.contracting = key;

            button.innerHTML = `
                <span class="item-icon">
                    ${item.icon}
                </span>

                <span class="item-copy">

                    <span class="item-code">
                        ${item.title}
                    </span>

                    <span class="item-name">
                        ${item.subtitle}
                    </span>

                </span>

                <span class="item-arrow">
                    ›
                </span>
            `;

            contractingList.appendChild(button);

        });


    const first =
        contractingList.querySelector(
            ".explorer-item"
        );


    if (first) {

        updateContractingPanel(
            first.dataset.contracting
        );

    }

}


// ============================================================
// UPDATE CONTRACTING PANEL
// ============================================================

function updateContractingPanel(key) {

    const item =
        contractingData[key];

    if (!item) return;
    document.getElementById("contractingPage").href = catalog.servicePath("contracting", key, isArabicServices);


    document
        .querySelectorAll(
            "#contractingList .explorer-item"
        )
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.contracting === key
            );

        });


    document
        .getElementById("contractingTitle")
        .textContent = item.title;


    document
        .getElementById("contractingSubtitle")
        .textContent = item.subtitle;


    document
        .getElementById("contractingDescription")
        .textContent = item.description;


    const image =
        document.getElementById(
            "contractingImage"
        );


    image.src = item.image;

    image.alt = item.title;


    document
        .getElementById(
            "contractingCapabilities"
        )
        .innerHTML =

        item.capabilities

            .map(text => `
                <div class="check-item">

                    <span class="check">
                        ✓
                    </span>

                    <span>
                        ${text}
                    </span>

                </div>
            `)

            .join("");

}


// ============================================================
// CONTRACTING CLICK
// ============================================================

contractingList.addEventListener(
    "click",
    event => {

        const button =
            event.target.closest(
                ".explorer-item"
            );

        if (!button) return;

        updateContractingPanel(
            button.dataset.contracting
        );

    }
);


// ============================================================
// CONTRACTING SEARCH
// ============================================================

document
    .getElementById("contractingSearch")
    .addEventListener(
        "input",
        event => {

            renderContractingList(
                event.target.value
            );

        }
    );


// INITIAL RENDER

renderContractingList();

// ============================================================
// MASTER SERVICE NAVIGATION
// ============================================================

const masterTabs = document.querySelectorAll(".master-tab");
const servicePanels = document.querySelectorAll(".service-panel");
const servicesBrowser = document.querySelector(".services-layout");

function showService(service) {
    const targetTab = [...masterTabs].find(tab => tab.dataset.service === service);

    if (!targetTab || targetTab.disabled) return;

    masterTabs.forEach(tab => {
        tab.classList.toggle(
            "active",
            tab.dataset.service === service
        );
    });

    servicePanels.forEach(panel => {
        panel.classList.toggle(
            "active",
            panel.dataset.panel === service
        );
    });

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    servicesBrowser?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" });
}

masterTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        if (tab.disabled) return;

        const service = tab.dataset.service;

        showService(service);
        history.replaceState(null, "", `#${service}`);
    });
});


function showServiceFromHash() {
    const service = window.location.hash.slice(1);

    if (
        service &&
        [...masterTabs].some(tab => tab.dataset.service === service && !tab.disabled)
    ) {
        showService(service);
    }
}

showServiceFromHash();

window.addEventListener("hashchange", showServiceFromHash);


// ============================================================
// DESIGN CARD DETAILS
// ============================================================

document.querySelectorAll(".design-card").forEach(card => {
    const openButton = card.querySelector(".design-card-toggle");
    const closeButton = card.querySelector(".design-card-back");
    const detail = card.querySelector(".design-card-detail");

    if (!openButton || !closeButton || !detail) return;

    const setExpanded = expanded => {
        card.classList.toggle("is-expanded", expanded);
        openButton.setAttribute("aria-expanded", String(expanded));
        detail.setAttribute("aria-hidden", String(!expanded));

        if (expanded) {
            closeButton.focus();
        } else {
            openButton.focus();
        }
    };

    openButton.addEventListener("click", () => setExpanded(true));
    closeButton.addEventListener("click", () => setExpanded(false));
});


// ============================================================
// SAAS PRODUCT PREVIEW CAROUSEL
// ============================================================

document.querySelectorAll("[data-saas-carousel]").forEach(carousel => {
    const slides = [...carousel.querySelectorAll(".saas-carousel-slide")];
    const previousButton = carousel.querySelector(".saas-carousel-previous");
    const nextButton = carousel.querySelector(".saas-carousel-next");
    const status = carousel.querySelector(".saas-carousel-status");

    if (slides.length < 2 || !previousButton || !nextButton || !status) return;

    let activeIndex = 0;

    const showSlide = nextIndex => {
        activeIndex = (nextIndex + slides.length) % slides.length;

        slides.forEach((slide, index) => {
            const isActive = index === activeIndex;
            slide.classList.toggle("is-active", isActive);
            slide.setAttribute("aria-hidden", String(!isActive));
            slide.tabIndex = isActive ? 0 : -1;
        });

        status.textContent = `${activeIndex + 1} / ${slides.length}`;
    };

    previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
    nextButton.addEventListener("click", () => showSlide(activeIndex + 1));
});


// ============================================================
// SAAS PREVIEW LIGHTBOX
// ============================================================

const saasImageLightbox = document.getElementById("saasImageLightbox");
const saasLightboxImage = saasImageLightbox?.querySelector(".saas-image-lightbox-image");
const saasLightboxCaption = saasImageLightbox?.querySelector(".saas-image-lightbox-caption");
const saasLightboxClose = saasImageLightbox?.querySelector(".saas-image-lightbox-close");
const saasLightboxPrevious = saasImageLightbox?.querySelector(".saas-image-lightbox-previous");
const saasLightboxNext = saasImageLightbox?.querySelector(".saas-image-lightbox-next");

if (saasImageLightbox && saasLightboxImage && saasLightboxCaption && saasLightboxClose && saasLightboxPrevious && saasLightboxNext) {
    const previews = [...document.querySelectorAll(".saas-carousel-slide")];
    let lightboxTrigger = null;
    let lightboxIndex = 0;

    const showSaasLightboxImage = nextIndex => {
        lightboxIndex = (nextIndex + previews.length) % previews.length;
        const preview = previews[lightboxIndex];

        saasLightboxImage.src = preview.currentSrc || preview.src;
        saasLightboxImage.alt = preview.alt;
        saasLightboxCaption.textContent = preview.alt;
    };

    const closeSaasLightbox = () => {
        saasImageLightbox.classList.remove("is-open");
        saasImageLightbox.setAttribute("aria-hidden", "true");
        document.body.classList.remove("saas-image-lightbox-open");
        lightboxTrigger?.focus();
    };

    const openSaasLightbox = preview => {
        lightboxTrigger = preview;
        showSaasLightboxImage(previews.indexOf(preview));
        saasImageLightbox.classList.add("is-open");
        saasImageLightbox.setAttribute("aria-hidden", "false");
        document.body.classList.add("saas-image-lightbox-open");
        saasLightboxClose.focus();
    };

    document.querySelectorAll(".saas-carousel-slide").forEach(preview => {
        preview.addEventListener("click", () => openSaasLightbox(preview));
        preview.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openSaasLightbox(preview);
            }
        });
    });

    saasLightboxPrevious.addEventListener("click", () => showSaasLightboxImage(lightboxIndex - 1));
    saasLightboxNext.addEventListener("click", () => showSaasLightboxImage(lightboxIndex + 1));
    saasLightboxClose.addEventListener("click", closeSaasLightbox);
    saasImageLightbox.addEventListener("click", event => {
        if (event.target === saasImageLightbox) closeSaasLightbox();
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && saasImageLightbox.classList.contains("is-open")) {
            closeSaasLightbox();
        }
    });
}
