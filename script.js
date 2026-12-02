/* =====================================
   LUCKY CAT MUSEUM — INTERACTIONS
===================================== */

document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* 1. SMOOTH NAVIGATION */
    document.querySelectorAll('.header nav a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (event) => {
            const target = document.querySelector(link.getAttribute("href"));
            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: prefersReducedMotion ? "auto" : "smooth",
                block: "start"
            });

            history.replaceState(null, "", link.getAttribute("href"));
        });
    });

    /* 2. STORY CARD NAVIGATION */
    const storyCards = document.querySelectorAll(".story-card[data-target]");

    function openStoryTarget(card) {
        const selector = card.dataset.target;
        const target = selector ? document.querySelector(selector) : null;

        if (!target) return;

        target.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "start"
        });
    }

    storyCards.forEach((card) => {
        card.addEventListener("click", () => openStoryTarget(card));

        card.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openStoryTarget(card);
            }
        });
    });

    /* 3. IMAGE DETAIL MODAL */
    const modal = document.createElement("div");
    modal.className = "image-modal";
    modal.setAttribute("aria-hidden", "true");

    modal.innerHTML = `
        <div class="modal-content" role="dialog" aria-modal="true"
             aria-labelledby="modal-title" aria-describedby="modal-description">

            <button class="modal-close" type="button"
                    aria-label="Close image details">×</button>

            <div class="modal-image-wrap">
                <img class="modal-image" src="" alt="">
            </div>

            <div class="modal-info">
                <div class="modal-label">HUNAN MUSEUM — COLLECTION</div>
                <h2 class="modal-title" id="modal-title"></h2>
                <p class="modal-description" id="modal-description"></p>
                <div class="modal-hint">PRESS ESC OR CLICK OUTSIDE TO CLOSE</div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    const modalImage = modal.querySelector(".modal-image");
    const modalTitle = modal.querySelector(".modal-title");
    const modalDescription = modal.querySelector(".modal-description");
    const closeButton = modal.querySelector(".modal-close");

    let lastFocusedElement = null;

    function getImageTitle(image) {
        const explicitTitle = image.dataset.title;

        if (explicitTitle) return explicitTitle;

        const card = image.closest(
            ".gallery-card, .polaroid, .ancient-item"
        );

        const caption = card?.querySelector("h3, p");

        return caption?.textContent.trim() ||
            image.alt ||
            "Museum image";
    }

    function getImageDescription(image) {
        if (image.dataset.description) {
            return image.dataset.description;
        }

        if (image.closest(".main-image, .mawangdui-gallery")) {
            return "Explore the details of the Mawangdui image and discover the visual features preserved in this ancient collection.";
        }

        if (image.closest(".gallery-card")) {
            return "A closer look at the Lucky Cat collection. Explore its forms, patterns and visual details.";
        }

        if (image.closest(".ancient-item")) {
            return "An example of how an ancient image and its cultural meaning can continue to inspire contemporary life.";
        }

        if (image.closest(".polaroid")) {
            return "A little moment from the Lucky Cat experience. Take a little luck with you.";
        }

        return "Discover more details from the Lucky Cat from Hunan project.";
    }

    function openModal(image) {
        if (!image || !image.src) return;

        lastFocusedElement = document.activeElement;

        modalImage.src = image.currentSrc || image.src;
        modalImage.alt = image.alt || getImageTitle(image);

        modalTitle.textContent = getImageTitle(image);
        modalDescription.textContent = getImageDescription(image);

        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");

        document.body.classList.add("modal-open");

        closeButton.focus();
    }

    function closeModal() {
        if (!modal.classList.contains("active")) return;

        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");

        document.body.classList.remove("modal-open");

        modalImage.src = "";

        if (
            lastFocusedElement &&
            typeof lastFocusedElement.focus === "function"
        ) {
            lastFocusedElement.focus();
        }
    }

    closeButton.addEventListener("click", closeModal);

    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeModal();
        }

        if (
            event.key === "Tab" &&
            modal.classList.contains("active")
        ) {
            event.preventDefault();
            closeButton.focus();
        }
    });

    /* 4. CLICKABLE COLLECTION IMAGES */
    const imageSelectors = [
        ".main-image img",
        ".gallery-card img",
        ".small-image img",
        ".polaroid img"
    ].join(",");

    document.querySelectorAll(imageSelectors).forEach((image) => {
        image.classList.add("clickable-image");
        image.tabIndex = 0;
        image.setAttribute("role", "button");

        image.setAttribute(
            "aria-label",
            `Open image details: ${getImageTitle(image)}`
        );

        image.addEventListener("click", () => {
            openModal(image);
        });

        image.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openModal(image);
            }
        });
    });

    /* 5. MAWANGDUI THUMBNAILS */
    const mainImage = document.querySelector(".main-image img");
    const thumbnails = document.querySelectorAll(".mawangdui-thumbnail");

    thumbnails.forEach((thumbnail, index) => {
        const thumbnailImage = thumbnail.querySelector("img");

        if (!thumbnailImage) return;

        thumbnail.setAttribute(
            "aria-label",
            `Show Mawangdui image ${index + 1}`
        );

        thumbnail.setAttribute("aria-pressed", "false");

        function selectThumbnail() {
            if (!mainImage) return;

            mainImage.src =
                thumbnailImage.currentSrc || thumbnailImage.src;

            mainImage.alt =
                thumbnailImage.alt || `Mawangdui detail ${index + 1}`;

            thumbnails.forEach((item) => {
                item.classList.remove("selected");
                item.setAttribute("aria-pressed", "false");
            });

            thumbnail.classList.add("selected");
            thumbnail.setAttribute("aria-pressed", "true");
        }

        thumbnail.addEventListener("click", selectThumbnail);

        thumbnail.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectThumbnail();
            }
        });
    });

    if (thumbnails.length > 0) {
        thumbnails[0].classList.add("selected");
        thumbnails[0].setAttribute("aria-pressed", "true");
    }

    /* 6. GALLERY FILTERS */
    const filterInputs = document.querySelectorAll(
        '.gallery-layout aside input[data-filter-group]'
    );

    const galleryCards = document.querySelectorAll(".gallery-card");

    if (filterInputs.length && galleryCards.length) {
        const filterStatus = document.createElement("p");

        filterStatus.className = "gallery-filter-status";
        filterStatus.setAttribute("aria-live", "polite");

        filterStatus.style.cssText =
            "font-size:11px;color:#777;margin:0 0 12px;";

        document.querySelector(".gallery-grid")?.before(filterStatus);

        function applyGalleryFilters() {
            const selectedByGroup = new Map();

            filterInputs.forEach((input) => {
                if (!input.checked) return;

                const group = input.dataset.filterGroup;

                if (!selectedByGroup.has(group)) {
                    selectedByGroup.set(group, []);
                }

                selectedByGroup
                    .get(group)
                    .push(input.value.toLowerCase());
            });

            let visibleCount = 0;

            galleryCards.forEach((card) => {
                const tags = (card.dataset.tags || "")
                    .toLowerCase()
                    .split(/\s+/);

                const matches = [...selectedByGroup.entries()].every(
                    ([group, selectedValues]) => {
                        return selectedValues.some(
                            (value) => tags.includes(value)
                        );
                    }
                );

                card.hidden = !matches;

                if (matches) {
                    visibleCount += 1;
                }
            });

            filterStatus.textContent = selectedByGroup.size
                ? `${visibleCount} ${visibleCount === 1 ? "image" : "images"} found`
                : "Showing all images";
        }

        filterInputs.forEach((input) => {
            input.addEventListener("change", applyGalleryFilters);
        });

        applyGalleryFilters();
    }

    /* 7. SCROLL REVEAL */
    const revealTargets = document.querySelectorAll(`
        .story-left,
        .story-card,
        .mawangdui-text,
        .mawangdui-gallery,
        .gallery > .small-title,
        .gallery > h2,
        .gallery-card,
        .meaning-top,
        .meaning-cards > div,
        .ancient-title,
        .ancient-item,
        .happy-overlay,
        .polaroid
    `);

    if (
        prefersReducedMotion ||
        !("IntersectionObserver" in window)
    ) {
        revealTargets.forEach((element) => {
            element.classList.add("show");
        });
    } else {
        const observer = new IntersectionObserver(
            (entries, currentObserver) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    entry.target.classList.add("show");
                    currentObserver.unobserve(entry.target);
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            }
        );

        revealTargets.forEach((element) => {
            element.classList.add("reveal");
            observer.observe(element);
        });
    }

    /* 8. HERO ENTRANCE */
    document
        .querySelector(".hero-content")
        ?.classList.add("hero-reveal");
});