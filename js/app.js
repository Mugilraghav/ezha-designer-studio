/* ==========================================================================
   Ezha Designer Studio (Karur) — Multi-Page Lookbook & Interactive Engine
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    lang: "ezha_lang",
    saved: "ezha_saved_dresses"
  };

  const COLLECTIONS_PAGE_SIZE = 8;
  const ROYAL_PAGE_SIZE = 3;

  const state = {
    lang: localStorage.getItem(STORAGE_KEYS.lang) || "en",
    activeCategory: "all",
    activeOccasion: "all",
    activeFabric: "all",
    activeColor: "all",
    activeSort: "default",
    collectionPage: 1,
    royalPage: 1,
    galleryFilter: "all",
    heroIndex: 0,
    heroPaused: false,
    heroTimer: null,
    activeDressId: null,
    activeSize: "Custom Tailored",
    activePairingNote: "",
    activeMcColorId: "maroon",
    savedIds: loadSavedIds()
  };

  function loadSavedIds() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.saved);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function persistSavedIds() {
    try {
      localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(state.savedIds));
    } catch {
      // Ignore quota errors
    }
  }

  function getOwnerItems(target) {
    if (!window.EZHA_STORAGE) return [];
    return window.EZHA_STORAGE.getCustomItems().filter((item) => item.target === target);
  }

  function getRoyalPieces() {
    const base = [...getOwnerItems("royal"), ...(window.EZHA_ROYAL_COLLECTION || [])];
    return window.EZHA_STORAGE ? window.EZHA_STORAGE.applyOverrides(base) : base;
  }

  function getCollectionPieces() {
    const base = [...getOwnerItems("collections"), ...(window.EZHA_DRESSES || [])];
    return window.EZHA_STORAGE ? window.EZHA_STORAGE.applyOverrides(base) : base;
  }

  function getAllCatalogPieces() {
    return [...getRoyalPieces(), ...getCollectionPieces()];
  }

  function findPieceById(id) {
    return getAllCatalogPieces().find((p) => p.id === id);
  }

  function t(key) {
    const dict = window.EZHA_I18N[state.lang] || window.EZHA_I18N.en;
    return dict[key] || window.EZHA_I18N.en[key] || key;
  }

  function loc(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[state.lang] || obj.en || "";
  }

  function buildWhatsappUrl(message) {
    return `https://wa.me/${window.EZHA_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  function buildMailtoUrl(subject, body) {
    return `mailto:${window.EZHA_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function buildPieceShareUrl(dress, colorName) {
    if (!dress || !dress.id) return "https://ezha.co.in/";
    const isRoyal = dress.usesRealGoldCoins !== undefined || dress.target === "royal";
    const path = isRoyal ? "/royal-luxury.html" : "/";
    const params = new URLSearchParams({ piece: dress.id });
    if (colorName) {
      params.set("color", colorName);
    }
    return `https://ezha.co.in${path}?${params.toString()}`;
  }

  function syncModalUrl(dressId, colorName) {
    try {
      const url = new URL(window.location.href);
      if (dressId) {
        url.searchParams.set("piece", dressId);
        if (colorName) {
          url.searchParams.set("color", colorName);
        } else {
          url.searchParams.delete("color");
        }
      } else {
        url.searchParams.delete("piece");
        url.searchParams.delete("color");
      }
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch {
      // Ignore history API errors
    }
  }

  function findPieceByDropdownValue(val) {
    if (!val) return null;
    return getAllCatalogPieces().find((d) => `${loc(d.name)} (${d.code})` === val) || null;
  }

  function jumpToEnquiryForm(dressValue, prefillMessage) {
    const contactEl = document.getElementById("contact");
    if (!contactEl) {
      window.location.href = "index.html#contact";
      return;
    }
    const select = document.getElementById("inq-dress");
    if (select && dressValue) {
      if (!Array.from(select.options).some((o) => o.value === dressValue)) {
        const opt = document.createElement("option");
        opt.value = dressValue;
        opt.textContent = dressValue;
        select.appendChild(opt);
      }
      select.value = dressValue;
    }
    const msgEl = document.getElementById("inq-message");
    if (msgEl && prefillMessage) {
      msgEl.value = prefillMessage;
    }
    contactEl.scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => {
      const nameInput = document.getElementById("inq-name");
      if (nameInput) nameInput.focus();
    }, 350);
  }

  /* ==================== DIRECTIONAL SCROLL REVEAL ==================== */
  let lastScrollY = window.scrollY;
  let revealTicking = false;

  function initDirectionalReveals() {
    const targets = document.querySelectorAll(
      "[data-reveal], .dress-card, .royal-card, .stage-card, .service-card, .step-card, .testimonial-card"
    );
    const vh = window.innerHeight || 800;
    targets.forEach((el) => {
      el.setAttribute("data-reveal", "");
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh * 0.96) {
        el.classList.remove("reveal-hidden-below");
        el.classList.add("reveal-visible");
      } else {
        el.classList.remove("reveal-visible");
        el.classList.add("reveal-hidden-below");
      }
    });
  }

  function updateDirectionalReveals() {
    revealTicking = false;
    const currentY = window.scrollY;
    const scrollingDown = currentY >= lastScrollY;
    lastScrollY = currentY;
    const vh = window.innerHeight || 800;

    document.querySelectorAll("[data-reveal]").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (scrollingDown) {
        if (rect.top < vh * 0.94) {
          el.classList.remove("reveal-hidden-below");
          el.classList.add("reveal-visible");
        }
      } else {
        // Keep everything in or above the viewport static when scrolling up;
        // only re-arm elements once well below the viewport so they rise again on next scroll down.
        if (rect.top > vh + 80) {
          el.classList.remove("reveal-visible");
          el.classList.add("reveal-hidden-below");
        } else {
          el.classList.remove("reveal-hidden-below");
          el.classList.add("reveal-visible");
        }
      }
    });
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!revealTicking) {
        revealTicking = true;
        window.requestAnimationFrame(updateDirectionalReveals);
      }
    },
    { passive: true }
  );

  const WA_ICON_SVG = '<svg class="wa-svg-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.77 14.08c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.83-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.8-4.18-4.95-4.38-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.26-.29.58-.36.77-.36.19 0 .38 0 .55.01.18.01.42-.07.66.5.24.58.82 2 .89 2.14.07.14.12.31.02.5-.1.19-.15.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.41.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38z"/></svg>';

  /* ==================== FESTIVE BANNER ==================== */
  function renderFestiveBanner() {
    const banner = document.getElementById("festive-banner");
    const customCfg = window.EZHA_STORAGE ? window.EZHA_STORAGE.getBannerConfig() : null;
    const cfg = customCfg || window.EZHA_CONFIG.festiveBanner;
    if (!banner || !cfg || !cfg.enabled) {
      if (banner) banner.hidden = true;
      return;
    }
    banner.hidden = false;
    document.getElementById("festive-badge").textContent = loc(cfg.badge);
    document.getElementById("festive-text").textContent = loc(cfg.text);
    const cta = document.getElementById("festive-cta");
    cta.textContent = loc(cfg.ctaText);
    cta.setAttribute("href", "index.html#collections");
    cta.onclick = (e) => {
      const collectionsEl = document.getElementById("collections");
      if (!collectionsEl) return;
      e.preventDefault();
      state.activeCategory = cfg.ctaCategory || "Festive";
      state.collectionPage = 1;
      renderCategories();
      renderLookbook();
      collectionsEl.scrollIntoView({ behavior: "smooth" });
    };
  }

  /* ==================== I18N STATIC TEXT ==================== */
  function applyStaticTranslations() {
    document.documentElement.lang = state.lang === "ta" ? "ta" : "en";
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (val.includes("<br")) {
        el.innerHTML = val;
      } else {
        el.textContent = val;
      }
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      const isMatch = btn.dataset.lang === state.lang;
      btn.classList.toggle("is-active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
  }

  /* ==================== HERO CAROUSEL ==================== */
  function renderHeroSlides() {
    const slidesContainer = document.getElementById("hero-slides");
    const dotsContainer = document.getElementById("hero-dots");
    if (!slidesContainer || !dotsContainer) return;

    const slides = window.EZHA_HERO_SLIDES;
    const firstSlideEl = slidesContainer.querySelector(".hero-slide");

    if (slidesContainer.children.length === 1 && slides.length > 1) {
      slides.slice(1).forEach((slide, idx) => {
        const clone = firstSlideEl.cloneNode(true);
        clone.classList.remove("is-active");
        clone.dataset.slideIndex = String(idx + 1);
        clone.setAttribute("aria-hidden", "true");
        const h1 = clone.querySelector("h1.hero-title");
        if (h1) {
          const p = document.createElement("p");
          p.className = h1.className;
          p.setAttribute("data-i18n", h1.getAttribute("data-i18n"));
          p.innerHTML = h1.innerHTML;
          h1.replaceWith(p);
        }
        const img = clone.querySelector("img");
        img.src = slide.image;
        img.alt = loc(slide.title);
        img.removeAttribute("fetchpriority");
        slidesContainer.appendChild(clone);
      });
    }

    Array.from(slidesContainer.children).forEach((slideEl, idx) => {
      const data = slides[idx];
      if (!data) return;
      const isCurrent = idx === state.heroIndex;
      slideEl.classList.toggle("is-active", isCurrent);
      slideEl.setAttribute("aria-hidden", String(!isCurrent));
      const kicker = slideEl.querySelector(".hero-piece-card__kicker");
      const name = slideEl.querySelector(".hero-piece-card__name");
      const meta = slideEl.querySelector(".hero-piece-card__meta");
      const btn = slideEl.querySelector(".hero-piece-card__btn");
      if (kicker) kicker.textContent = loc(data.kicker);
      if (name) name.textContent = loc(data.title);
      if (meta) meta.textContent = loc(data.meta);
      if (btn) {
        btn.dataset.dressId = data.dressId;
        btn.onclick = () => openDressModal(data.dressId);
      }
    });

    dotsContainer.innerHTML = "";
    slides.forEach((slide, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `hero-dot${idx === state.heroIndex ? " is-active" : ""}`;
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-selected", String(idx === state.heroIndex));
      dot.setAttribute("aria-label", `${loc(slide.title)}`);
      dot.addEventListener("click", () => goToSlide(idx));
      dotsContainer.appendChild(dot);
    });
  }

  function goToSlide(index) {
    const total = window.EZHA_HERO_SLIDES.length;
    state.heroIndex = (index + total) % total;
    Array.from(document.querySelectorAll(".hero-slide")).forEach((el, i) => {
      const isCurrent = i === state.heroIndex;
      el.classList.toggle("is-active", isCurrent);
      el.setAttribute("aria-hidden", String(!isCurrent));
    });
    Array.from(document.querySelectorAll(".hero-dot")).forEach((dot, i) => {
      dot.classList.toggle("is-active", i === state.heroIndex);
      dot.setAttribute("aria-selected", String(i === state.heroIndex));
    });
  }

  function startHeroAutoplay() {
    if (!document.getElementById("hero-carousel")) return;
    stopHeroAutoplay();
    if (state.heroPaused) return;
    state.heroTimer = window.setInterval(() => {
      goToSlide(state.heroIndex + 1);
    }, 6000);
  }

  function stopHeroAutoplay() {
    if (state.heroTimer) {
      clearInterval(state.heroTimer);
      state.heroTimer = null;
    }
  }

  function buildCardOffersHtml(item, isRoyal = false) {
    const priceText = loc(item.price);
    const freeSareeText = loc(item.freeSaree);
    const discountText = loc(item.discount);
    if (!priceText && !freeSareeText && !discountText) return "";

    const priceClass = isRoyal ? "card-price-tag card-price-tag--royal" : "card-price-tag";
    const freeClass = isRoyal ? "card-offer-tag card-offer-tag--free card-offer-tag--royal" : "card-offer-tag card-offer-tag--free";
    const discClass = isRoyal ? "card-offer-tag card-offer-tag--discount card-offer-tag--royal" : "card-offer-tag card-offer-tag--discount";

    return `
      <div class="card-offer-strip">
        ${priceText ? `<span class="${priceClass}">${priceText}</span>` : ""}
        ${freeSareeText ? `<span class="${freeClass}">${freeSareeText}</span>` : ""}
        ${discountText ? `<span class="${discClass}">${discountText}</span>` : ""}
      </div>
    `;
  }

  function renderPaginationControls({
    navId,
    prevId,
    nextId,
    numbersId,
    statusId,
    currentPage,
    totalPages,
    totalItems,
    startIdx,
    endIdx,
    ariaLabelPrefix,
    onPageChange
  }) {
    const navEl = document.getElementById(navId);
    const prevBtn = document.getElementById(prevId);
    const nextBtn = document.getElementById(nextId);
    const numbersEl = document.getElementById(numbersId);
    const statusEl = document.getElementById(statusId);
    if (!navEl || !prevBtn || !nextBtn || !numbersEl || !statusEl) return;

    if (totalItems === 0) {
      navEl.hidden = true;
      return;
    }

    navEl.hidden = false;
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= totalPages;

    prevBtn.onclick = () => {
      if (currentPage > 1) onPageChange(currentPage - 1);
    };
    nextBtn.onclick = () => {
      if (currentPage < totalPages) onPageChange(currentPage + 1);
    };

    numbersEl.innerHTML = "";
    buildPageSequence(currentPage, totalPages).forEach((entry) => {
      if (entry === "...") {
        const dots = document.createElement("span");
        dots.className = "page-ellipsis";
        dots.textContent = "…";
        dots.setAttribute("aria-hidden", "true");
        numbersEl.appendChild(dots);
        return;
      }
      const btn = document.createElement("button");
      btn.type = "button";
      const isCurrent = entry === currentPage;
      btn.className = `page-num-btn${isCurrent ? " is-active" : ""}`;
      btn.textContent = String(entry);
      btn.setAttribute("aria-label", `${ariaLabelPrefix} page ${entry}`);
      if (isCurrent) btn.setAttribute("aria-current", "page");
      btn.addEventListener("click", () => {
        if (entry !== currentPage) onPageChange(entry);
      });
      numbersEl.appendChild(btn);
    });

    statusEl.textContent =
      state.lang === "ta"
        ? `பக்கம் ${currentPage} / ${totalPages} • ${startIdx + 1}–${endIdx} (${totalItems})`
        : `Page ${currentPage} of ${totalPages} • Showing ${startIdx + 1}–${endIdx} of ${totalItems}`;
  }

  /* ==================== THE ROYAL LUXURY COLLECTION ==================== */
  function navigateRoyalPage(targetPage) {
    state.royalPage = targetPage;
    renderRoyalCollection();
    const grid = document.getElementById("royal-showcase-grid");
    if (grid && grid.getBoundingClientRect().top < 40) {
      grid.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function renderRoyalCollection() {
    const grid = document.getElementById("royal-showcase-grid");
    if (!grid) return;
    grid.innerHTML = "";

    const pieces = getRoyalPieces();
    const totalItems = pieces.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / ROYAL_PAGE_SIZE));
    state.royalPage = Math.min(Math.max(1, state.royalPage), totalPages);

    const startIdx = (state.royalPage - 1) * ROYAL_PAGE_SIZE;
    const endIdx = Math.min(startIdx + ROYAL_PAGE_SIZE, totalItems);
    const pageItems = pieces.slice(startIdx, endIdx);

    pageItems.forEach((piece) => {
      const pieceUrl = buildPieceShareUrl(piece);
      const waMsg = `Vanakkam Ezha Designer Studio Karur!\nI am asking about "${loc(piece.name)}" (${piece.code}) from THE ROYAL LUXURY COLLECTION.\nView Design: ${pieceUrl}`;
      const card = document.createElement("article");
      card.className = "royal-card";
      card.innerHTML = `
        <div class="royal-card__media" role="button" tabindex="0" aria-label="View details for ${loc(piece.name)}">
          <img src="${piece.images[0].src}" alt="${piece.images[0].alt || loc(piece.name)}" loading="lazy" width="720" height="900" />
          ${
            piece.goldBadge
              ? `<span class="royal-card__gold-badge${piece.usesRealGoldCoins ? " royal-card__gold-badge--coin" : ""}">${loc(piece.goldBadge)}</span>`
              : ""
          }
        </div>
        <div class="royal-card__body">
          <span class="royal-card__code">${piece.code} • ${piece.fabric}</span>
          <h3 class="royal-card__title">${loc(piece.name)}</h3>
          ${buildCardOffersHtml(piece, true)}
          <p class="royal-card__desc">${loc(piece.shortDesc)}</p>
          <p class="royal-card__meta">${loc(piece.workType)}</p>
          <div class="royal-card__actions">
            <button type="button" class="btn btn-royal-gold" data-royal-view="${piece.id}">
              ${state.lang === "ta" ? "விவரம் பார்க்க" : "View Details"}
            </button>
            <a
              href="${buildWhatsappUrl(waMsg)}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-whatsapp"
              aria-label="WhatsApp enquiry for ${loc(piece.name)}"
            >
              ${WA_ICON_SVG} <span>WhatsApp</span>
            </a>
          </div>
        </div>
      `;

      const media = card.querySelector(".royal-card__media");
      media.addEventListener("click", () => openDressModal(piece.id));
      media.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDressModal(piece.id);
        }
      });
      card.querySelector("[data-royal-view]").addEventListener("click", () => openDressModal(piece.id));
      grid.appendChild(card);
    });

    renderPaginationControls({
      navId: "royal-pagination",
      prevId: "royal-prev-btn",
      nextId: "royal-next-btn",
      numbersId: "royal-page-numbers",
      statusId: "royal-page-status",
      currentPage: state.royalPage,
      totalPages,
      totalItems,
      startIdx,
      endIdx,
      ariaLabelPrefix: "Royal Luxury",
      onPageChange: navigateRoyalPage
    });
    initDirectionalReveals();
  }

  /* ==================== MULTI-COLOUR DESIGN COLLECTION ==================== */
  function renderMulticolorSection() {
    const mc = window.EZHA_MULTICOLOR_BLOUSE;
    const swatchList = document.getElementById("mc-swatch-list");
    if (!mc || !swatchList) return;

    const activeVariant = mc.variants.find((v) => v.id === state.activeMcColorId) || mc.variants[0];

    const activeImg = document.getElementById("mc-active-img");
    activeImg.src = activeVariant.image;
    activeImg.alt = `${loc(mc.designName)} in ${loc(activeVariant.name)}`;
    document.getElementById("mc-active-badge").textContent = loc(activeVariant.name);
    document.getElementById("mc-active-title").textContent =
      state.lang === "ta"
        ? `${loc(mc.designName)} — ${loc(activeVariant.name)}`
        : `Thamarai Bridal Blouse in ${loc(activeVariant.name)}`;
    document.getElementById("mc-active-desc").textContent = `${t("multi.designDesc")} ${loc(activeVariant.pairingTip)}`;

    const waMsg = `Vanakkam Ezha Designer Studio Karur! I would like to ask about the ${loc(mc.designName)} (${mc.code}) in ${loc(activeVariant.name)}.`;
    document.getElementById("mc-wa-btn").href = buildWhatsappUrl(waMsg);

    document.getElementById("mc-form-btn").onclick = () => {
      jumpToEnquiryForm(
        `${loc(mc.designName)} (${mc.code})`,
        `Preferred Silk Colour: ${loc(activeVariant.name)}. Please share custom blouse tailoring & Aari details.`
      );
    };

    swatchList.innerHTML = "";
    mc.variants.forEach((variant) => {
      const isSelected = variant.id === activeVariant.id;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `mc-swatch-pill${isSelected ? " is-active" : ""}`;
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(isSelected));
      btn.innerHTML = `
        <span class="mc-swatch-dot" style="background:${variant.hex}" aria-hidden="true"></span>
        <span>${loc(variant.name)}</span>
      `;
      btn.addEventListener("click", () => {
        state.activeMcColorId = variant.id;
        renderMulticolorSection();
      });
      swatchList.appendChild(btn);
    });
  }

  /* ==================== CATEGORIES & FILTERS ==================== */
  function formatCategoryOptionLabel(cat, count) {
    if (state.lang === "ta") {
      return `${cat.icon}  ${t(cat.key)} (${count} ${count === 1 ? "ஆடை" : "ஆடைகள்"})`;
    }
    return `${cat.icon}  ${t(cat.key)} (${count} ${count === 1 ? "piece" : "pieces"})`;
  }

  function renderCategories() {
    const catSelect = document.getElementById("filter-category");
    const container = document.getElementById("category-cards");
    const pieces = getCollectionPieces();

    if (catSelect) {
      catSelect.innerHTML = "";
      window.EZHA_CATEGORIES.forEach((cat) => {
        const count =
          cat.id === "all"
            ? pieces.length
            : pieces.filter((d) => d.category === cat.id).length;

        const opt = document.createElement("option");
        opt.value = cat.id;
        opt.textContent = formatCategoryOptionLabel(cat, count);
        catSelect.appendChild(opt);
      });
      catSelect.value = window.EZHA_CATEGORIES.some((c) => c.id === state.activeCategory)
        ? state.activeCategory
        : "all";
    }

    if (container) {
      container.innerHTML = "";
      window.EZHA_CATEGORIES.forEach((cat) => {
        const count =
          cat.id === "all"
            ? pieces.length
            : pieces.filter((d) => d.category === cat.id).length;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `category-card${state.activeCategory === cat.id ? " is-active" : ""}`;
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(state.activeCategory === cat.id));
        btn.innerHTML = `
          <span class="category-card__icon" aria-hidden="true">${cat.icon}</span>
          <span class="category-card__name">${t(cat.key)}</span>
          <span class="category-card__count">${count} ${count === 1 ? "piece" : "pieces"}</span>
        `;
        btn.addEventListener("click", () => {
          state.activeCategory = cat.id;
          state.collectionPage = 1;
          renderCategories();
          renderLookbook();
        });
        container.appendChild(btn);
      });
    }
  }

  function populateFilterControls() {
    const occasionSelect = document.getElementById("filter-occasion");
    const fabricSelect = document.getElementById("filter-fabric");
    if (!occasionSelect || !fabricSelect) return;

    const pieces = getCollectionPieces();
    const occasions = Array.from(new Set(pieces.map((d) => d.occasion).filter(Boolean)));
    const fabrics = Array.from(new Set(pieces.map((d) => d.fabric).filter(Boolean)));

    occasionSelect.innerHTML = `<option value="all">${t("filters.allOccasions")}</option>`;
    occasions.forEach((occ) => {
      const opt = document.createElement("option");
      opt.value = occ;
      opt.textContent = occ;
      occasionSelect.appendChild(opt);
    });
    occasionSelect.value = state.activeOccasion;

    fabricSelect.innerHTML = `<option value="all">${t("filters.allFabrics")}</option>`;
    fabrics.forEach((fab) => {
      const opt = document.createElement("option");
      opt.value = fab;
      opt.textContent = fab;
      fabricSelect.appendChild(opt);
    });
    fabricSelect.value = state.activeFabric;

    renderColorSwatches();
  }

  function renderColorSwatches() {
    const container = document.getElementById("color-swatches");
    if (!container) return;
    container.innerHTML = "";

    window.EZHA_COLOR_OPTIONS.forEach((clr) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const active = state.activeColor === clr.id;
      if (clr.id === "all") {
        btn.className = `swatch-btn swatch-btn--all${active ? " is-active" : ""}`;
        btn.textContent = loc(clr.label);
      } else {
        btn.className = `swatch-btn${active ? " is-active" : ""}`;
        btn.style.backgroundColor = clr.hex;
        btn.title = loc(clr.label);
        btn.setAttribute("aria-label", loc(clr.label));
      }
      btn.setAttribute("aria-pressed", String(active));
      btn.addEventListener("click", () => {
        state.activeColor = clr.id;
        state.collectionPage = 1;
        renderColorSwatches();
        renderLookbook();
      });
      container.appendChild(btn);
    });
  }

  function parseNumericPrice(item) {
    const raw = loc(item && item.price);
    if (!raw) return null;
    const match = raw.replace(/,/g, "").match(/\d+(\.\d+)?/);
    if (!match) return null;
    const num = Number(match[0]);
    return Number.isFinite(num) ? num : null;
  }

  function getFilteredDresses() {
    const filtered = getCollectionPieces().filter((dress) => {
      if (state.activeCategory !== "all" && dress.category !== state.activeCategory) return false;
      if (state.activeOccasion !== "all" && dress.occasion !== state.activeOccasion) return false;
      if (state.activeFabric !== "all" && dress.fabric !== state.activeFabric) return false;
      if (state.activeColor !== "all" && dress.color !== state.activeColor) return false;
      return true;
    });

    if (state.activeSort === "price-asc" || state.activeSort === "price-desc") {
      const asc = state.activeSort === "price-asc";
      return filtered.slice().sort((a, b) => {
        const pa = parseNumericPrice(a);
        const pb = parseNumericPrice(b);
        if (pa === null && pb === null) return 0;
        if (pa === null) return 1;
        if (pb === null) return -1;
        return asc ? pa - pb : pb - pa;
      });
    }

    return filtered;
  }

  function buildPageSequence(current, total) {
    if (total <= 7) {
      return Array.from({ length: total }, (_, idx) => idx + 1);
    }
    const pages = new Set([1, 2, current - 1, current, current + 1, total - 1, total]);
    const sorted = Array.from(pages)
      .filter((p) => p >= 1 && p <= total)
      .sort((a, b) => a - b);
    const result = [];
    for (let i = 0; i < sorted.length; i += 1) {
      if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
        result.push("...");
      }
      result.push(sorted[i]);
    }
    return result;
  }

  function navigateCollectionsPage(targetPage) {
    state.collectionPage = targetPage;
    renderLookbook();
    const section = document.getElementById("collections");
    if (section && section.getBoundingClientRect().top < 40) {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function renderCollectionsPagination(totalItems, totalPages, startIdx, endIdx) {
    renderPaginationControls({
      navId: "collections-pagination",
      prevId: "collections-prev-btn",
      nextId: "collections-next-btn",
      numbersId: "collections-page-numbers",
      statusId: "collections-page-status",
      currentPage: state.collectionPage,
      totalPages,
      totalItems,
      startIdx,
      endIdx,
      ariaLabelPrefix: "Collections",
      onPageChange: navigateCollectionsPage
    });
  }

  function renderLookbook() {
    const grid = document.getElementById("lookbook-grid");
    const emptyEl = document.getElementById("empty-state");
    const countEl = document.getElementById("results-count");
    if (!grid || !emptyEl || !countEl) return;

    const filtered = getFilteredDresses();
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / COLLECTIONS_PAGE_SIZE));
    state.collectionPage = Math.min(Math.max(1, state.collectionPage), totalPages);

    const startIdx = (state.collectionPage - 1) * COLLECTIONS_PAGE_SIZE;
    const endIdx = Math.min(startIdx + COLLECTIONS_PAGE_SIZE, totalItems);
    const pageItems = filtered.slice(startIdx, endIdx);

    countEl.textContent =
      state.lang === "ta"
        ? `${totalItems} ஆடைகள்`
        : `${totalItems} ${totalItems === 1 ? "piece" : "pieces"}`;

    grid.innerHTML = "";
    emptyEl.hidden = totalItems > 0;

    pageItems.forEach((dress) => {
      const isSaved = state.savedIds.includes(dress.id);
      const pieceUrl = buildPieceShareUrl(dress);
      const waMsg = `Vanakkam Ezha Designer Studio Karur!\nI am interested in "${loc(dress.name)}" (${dress.code}, ${dress.fabric}). Could you share custom options and timelines?\nView Design: ${pieceUrl}`;
      const fabricColorLine = [dress.fabric, dress.color].filter(Boolean).join(" • ");

      const card = document.createElement("article");
      card.className = "dress-card";
      card.innerHTML = `
        <div class="dress-card__media" role="button" tabindex="0" aria-label="Preview ${loc(dress.name)} photo">
          <img src="${dress.images[0].src}" alt="${dress.images[0].alt || loc(dress.name)}" loading="lazy" width="600" height="800" />
          <span class="dress-card__cat-tag">${dress.category}</span>
          <button
            type="button"
            class="dress-card__save-btn${isSaved ? " is-saved" : ""}"
            aria-label="${isSaved ? "Remove from saved shortlist" : "Save dress to enquire shortlist"}"
            aria-pressed="${String(isSaved)}"
            data-save-id="${dress.id}"
          >
            ${isSaved ? "♥" : "♡"}
          </button>
        </div>
        <div class="dress-card__body">
          ${fabricColorLine ? `<span class="dress-card__fabric">${fabricColorLine}</span>` : ""}
          <h3 class="dress-card__title">${loc(dress.name)}</h3>
          ${buildCardOffersHtml(dress, false)}
          <p class="dress-card__desc">${loc(dress.shortDesc)}</p>
          <div class="dress-card__actions">
            <button type="button" class="btn btn-primary dress-card__view-btn" data-view-id="${dress.id}">
              ${state.lang === "ta" ? "விவரம் & அளவு" : "View Details"}
            </button>
            <a
              href="${buildWhatsappUrl(waMsg)}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-whatsapp dress-card__wa-btn"
              aria-label="Enquire about ${loc(dress.name)} on WhatsApp"
            >
              ${WA_ICON_SVG} <span>WhatsApp</span>
            </a>
          </div>
        </div>
      `;

      const media = card.querySelector(".dress-card__media");
      media.addEventListener("click", (e) => {
        if (e.target.closest("[data-save-id]")) return;
        openDressModal(dress.id);
      });
      media.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDressModal(dress.id);
        }
      });

      card.querySelector("[data-save-id]").addEventListener("click", (e) => {
        e.stopPropagation();
        toggleSavedDress(dress.id);
      });

      card.querySelector("[data-view-id]").addEventListener("click", () => {
        openDressModal(dress.id);
      });

      grid.appendChild(card);
    });

    renderCollectionsPagination(totalItems, totalPages, startIdx, endIdx);
    initDirectionalReveals();
  }

  function resolvePhotoColorLabel(imgObj, dress) {
    const raw = (imgObj && imgObj.label ? String(imgObj.label) : "").trim();
    if (raw && !/^angle\s*\d+$/i.test(raw)) return raw;
    return dress.color ? String(dress.color).trim() : "";
  }

  function updateModalOfferField(pillId, rowId, specId, textValue) {
    const pill = document.getElementById(pillId);
    const row = document.getElementById(rowId);
    const spec = document.getElementById(specId);
    if (textValue) {
      if (pill) {
        pill.textContent = textValue;
        pill.hidden = false;
      }
      if (row && spec) {
        spec.textContent = textValue;
        row.hidden = false;
      }
    } else {
      if (pill) pill.hidden = true;
      if (row) row.hidden = true;
    }
  }

  /* ==================== DRESS DETAIL MODAL (UPLOADED COLOURS ONLY + DEEP LINKING) ==================== */
  function openDressModal(dressId, initialColor = "") {
    const dress = findPieceById(dressId);
    if (!dress) return;

    state.activeDressId = dress.id;
    state.activeSize = (dress.sizes && dress.sizes[0]) || "Custom Tailored";
    state.activePairingNote = "";

    const modal = document.getElementById("dress-modal");
    const zoomStage = document.getElementById("detail-zoom-stage");
    const mainImg = document.getElementById("detail-main-img");
    const colorBadge = document.getElementById("detail-color-badge");
    const anglesPanel = document.getElementById("detail-panel-angles");
    const colorsPanel = document.getElementById("detail-panel-colors");
    const tabColors = document.getElementById("detail-tab-colors");

    if (!modal || !zoomStage || !mainImg) return;

    resetDetailZoom();
    mainImg.style.filter = "";
    mainImg.src = dress.images[0].src;
    mainImg.alt = dress.images[0].alt || loc(dress.name);
    if (colorBadge) colorBadge.hidden = true;

    function selectMainImage(imgObj, labelText, idx) {
      resetDetailZoom();
      mainImg.style.filter = "";
      mainImg.src = imgObj.src;
      mainImg.alt = imgObj.alt || (labelText ? `${loc(dress.name)} — ${labelText}` : loc(dress.name));
      if (colorBadge) {
        if (labelText) {
          colorBadge.textContent = labelText;
          colorBadge.hidden = false;
        } else {
          colorBadge.hidden = true;
        }
      }
      state.activePairingNote = labelText || "";
      anglesPanel.querySelectorAll(".detail-thumb-btn").forEach((b, i) => {
        b.classList.toggle("is-active", i === idx);
      });
      updateModalEnquiryLinks(dress);
    }

    // Initial horizontal strip of uploaded photos labeled with their colour names
    anglesPanel.innerHTML = "";
    dress.images.forEach((imgObj, idx) => {
      const labelText = resolvePhotoColorLabel(imgObj, dress);
      const thumbLabel = labelText || `Photo ${idx + 1}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `detail-thumb-btn${idx === 0 ? " is-active" : ""}`;
      btn.setAttribute("aria-label", `View ${thumbLabel}`);
      btn.innerHTML = `
        <img src="${imgObj.src}" alt="${thumbLabel}" />
        ${labelText ? `<span>${labelText}</span>` : ""}
      `;
      btn.addEventListener("click", () => selectMainImage(imgObj, labelText, idx));
      anglesPanel.appendChild(btn);
    });

    // Colours Panel: ONLY the colours actually uploaded for this piece in Owner Studio
    const pairings = Array.isArray(dress.colorPairings)
      ? dress.colorPairings.filter((p) => p && p.src)
      : [];

    colorsPanel.innerHTML = "";

    const dotsWrap = document.createElement("div");
    dotsWrap.className = "detail-color-dots";
    dotsWrap.setAttribute("role", "group");
    dotsWrap.setAttribute("aria-label", "Select uploaded colour");

    const scrollRow = document.createElement("div");
    scrollRow.className = "detail-colors-scroll";
    scrollRow.setAttribute("role", "group");
    scrollRow.setAttribute("aria-label", "Uploaded colour pictures");

    function applyColorSelection(pairIdx) {
      if (pairIdx < 0 || !pairings[pairIdx]) return;
      resetDetailZoom();
      dotsWrap.querySelectorAll(".detail-dot-btn").forEach((d, i) => d.classList.toggle("is-active", i === pairIdx));
      scrollRow.querySelectorAll(".detail-color-card").forEach((c, i) => c.classList.toggle("is-active", i === pairIdx));

      const chosen = pairings[pairIdx];
      const chosenName = chosen.colorName || `Colour ${pairIdx + 1}`;
      mainImg.style.filter = "";
      mainImg.src = chosen.src;
      mainImg.alt = `${loc(dress.name)} — ${chosenName}`;
      if (colorBadge) {
        colorBadge.textContent = chosenName;
        colorBadge.hidden = false;
      }
      state.activePairingNote = chosenName;
      updateModalEnquiryLinks(dress);
    }

    if (pairings.length > 0) {
      pairings.forEach((pair, pIdx) => {
        const pairLabel = pair.colorName || `Colour ${pIdx + 1}`;
        const dotBtn = document.createElement("button");
        dotBtn.type = "button";
        dotBtn.className = "detail-dot-btn";
        dotBtn.style.backgroundColor = pair.hex || "#7B1E2B";
        dotBtn.title = pairLabel;
        dotBtn.setAttribute("aria-label", `Select ${pairLabel}`);
        dotBtn.addEventListener("click", () => applyColorSelection(pIdx));
        dotsWrap.appendChild(dotBtn);

        const cCard = document.createElement("button");
        cCard.type = "button";
        cCard.className = "detail-color-card";
        cCard.innerHTML = `
          <img src="${pair.src}" alt="${pairLabel}" />
          <span class="detail-color-card__label">
            <span class="mc-swatch-dot" style="background:${pair.hex || "#7B1E2B"}; width:10px; height:10px;"></span>
            <span>${pairLabel}</span>
          </span>
        `;
        cCard.addEventListener("click", () => applyColorSelection(pIdx));
        scrollRow.appendChild(cCard);
      });

      colorsPanel.appendChild(dotsWrap);
      colorsPanel.appendChild(scrollRow);
    }

    // Check if an initial colour from URL (?color=...) matches uploaded colours or main photos
    const normalizedTarget = (initialColor || "").trim().toLowerCase();
    const matchedPairingIdx = normalizedTarget
      ? pairings.findIndex((p) => (p.colorName || "").trim().toLowerCase() === normalizedTarget)
      : -1;
    const matchedImageIdx =
      normalizedTarget && matchedPairingIdx === -1
        ? dress.images.findIndex((imgObj) => resolvePhotoColorLabel(imgObj, dress).trim().toLowerCase() === normalizedTarget)
        : -1;

    function setColorsToggleUI(showColors) {
      colorsPanel.hidden = !showColors;
      anglesPanel.hidden = showColors;
      if (!tabColors) return;
      tabColors.classList.toggle("is-active", showColors);
      tabColors.setAttribute("aria-pressed", String(showColors));
      tabColors.textContent = showColors ? t("detail.tabBack") : t("detail.tabColors");
    }

    if (tabColors) {
      const hasUploadedColors = pairings.length > 0;
      tabColors.hidden = !hasUploadedColors;

      if (hasUploadedColors && matchedPairingIdx >= 0) {
        setColorsToggleUI(true);
        applyColorSelection(matchedPairingIdx);
      } else {
        setColorsToggleUI(false);
        if (matchedImageIdx >= 0) {
          const matchedImg = dress.images[matchedImageIdx];
          selectMainImage(matchedImg, resolvePhotoColorLabel(matchedImg, dress), matchedImageIdx);
        }
      }

      tabColors.onclick = () => {
        if (!hasUploadedColors) return;
        setColorsToggleUI(colorsPanel.hidden);
      };
    } else {
      setColorsToggleUI(false);
      if (matchedImageIdx >= 0) {
        const matchedImg = dress.images[matchedImageIdx];
        selectMainImage(matchedImg, resolvePhotoColorLabel(matchedImg, dress), matchedImageIdx);
      }
    }

    document.getElementById("modal-dress-category").textContent =
      dress.usesRealGoldCoins !== undefined ? "Royal Luxury" : dress.category;
    document.getElementById("modal-dress-code").textContent = dress.code;
    document.getElementById("modal-dress-name").textContent = loc(dress.name);

    updateModalOfferField("modal-dress-price", "modal-price-row", "modal-dress-price-spec", loc(dress.price));
    updateModalOfferField("modal-dress-free-saree", "modal-free-saree-row", "modal-dress-free-saree-spec", loc(dress.freeSaree));
    updateModalOfferField("modal-dress-discount", "modal-discount-row", "modal-dress-discount-spec", loc(dress.discount));

    document.getElementById("modal-dress-desc").textContent = loc(dress.shortDesc);
    document.getElementById("modal-dress-fabric").textContent = dress.color
      ? `${dress.fabric} (${dress.color})`
      : dress.fabric;
    document.getElementById("modal-dress-work").textContent = loc(dress.workType);

    const goldRow = document.getElementById("modal-gold-row");
    if (dress.goldSpec) {
      goldRow.hidden = false;
      document.getElementById("modal-dress-gold").textContent = loc(dress.goldSpec);
    } else {
      goldRow.hidden = true;
    }

    document.getElementById("modal-dress-sizes").textContent = (dress.sizes || ["Custom Tailored"]).join(", ");
    document.getElementById("modal-dress-custom").textContent = loc(dress.customization);
    document.getElementById("modal-dress-timeline").textContent = loc(dress.timeline);

    const sizeContainer = document.getElementById("detail-size-chips");
    sizeContainer.innerHTML = "";
    (dress.sizes || ["Custom Tailored"]).forEach((size) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `size-chip${size === state.activeSize ? " is-active" : ""}`;
      chip.textContent = size;
      chip.addEventListener("click", () => {
        state.activeSize = size;
        sizeContainer.querySelectorAll(".size-chip").forEach((c) => {
          c.classList.toggle("is-active", c.textContent === size);
        });
        updateModalEnquiryLinks(dress);
      });
      sizeContainer.appendChild(chip);
    });

    updateModalEnquiryLinks(dress);
    updateModalSaveButton(dress.id);
    renderModalReviews(dress);

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("close-dress-modal").focus();
  }

  function renderModalReviews(dress) {
    const section = document.getElementById("modal-dress-reviews");
    const container = document.getElementById("modal-reviews-list");
    if (!section || !container) return;
    const allReviews = window.EZHA_TESTIMONIALS || [];
    const matched = dress.reviews && dress.reviews.length ? dress.reviews : allReviews;
    if (!matched || matched.length === 0) {
      section.hidden = true;
      container.innerHTML = "";
      return;
    }
    section.hidden = false;
    container.innerHTML = "";
    matched.forEach((rev) => {
      const box = document.createElement("div");
      box.className = "detail-review-item";
      box.innerHTML = `
        <div class="detail-review-item__stars" aria-label="5 out of 5 stars">★★★★★</div>
        <p>“${loc(rev.quote)}”</p>
        <span>${rev.name} • ${loc(rev.occasion)}</span>
      `;
      container.appendChild(box);
    });
  }

  function updateModalEnquiryLinks(dress) {
    const pieceUrl = buildPieceShareUrl(dress, state.activePairingNote);
    syncModalUrl(dress.id, state.activePairingNote);
    const pairingLine = state.activePairingNote ? `\n• Selected Colour: ${state.activePairingNote}` : "";
    const waText = `Vanakkam Ezha Designer Studio Karur!\nI would like to ask about:\n• Piece: ${loc(dress.name)} (${dress.code})\n• Fabric: ${dress.fabric}\n• Preferred Size: ${state.activeSize}${pairingLine}\n• Design Link: ${pieceUrl}\n\nPlease share custom options and dates.`;
    const emailSubject = `Enquiry: ${loc(dress.name)} (${dress.code})`;
    const emailBody = `Vanakkam Ezha Designer Studio Karur Team,\n\nI am interested in:\n\nPiece: ${loc(dress.name)} (${dress.code})\nFabric: ${dress.fabric}\nPreferred Size: ${state.activeSize}${pairingLine}\nDesign Link: ${pieceUrl}\n\nPlease share custom options and timelines.\n\nThank you!`;

    document.getElementById("modal-wa-btn").href = buildWhatsappUrl(waText);
    document.getElementById("modal-email-btn").href = buildMailtoUrl(emailSubject, emailBody);
  }

  function updateModalSaveButton(dressId) {
    const btn = document.getElementById("modal-save-btn");
    const isSaved = state.savedIds.includes(dressId);
    btn.innerHTML = isSaved
      ? `♥ <span>${t("detail.savedPiece")}</span>`
      : `♡ <span>${t("detail.savePiece")}</span>`;
    btn.onclick = () => {
      toggleSavedDress(dressId);
      updateModalSaveButton(dressId);
    };
  }

  function closeDressModal() {
    const modal = document.getElementById("dress-modal");
    if (!modal) return;
    resetDetailZoom();
    modal.hidden = true;
    document.body.style.overflow = "";
    state.activeDressId = null;
    syncModalUrl(null, "");
  }

  let zoomController = null;

  function resetDetailZoom() {
    if (zoomController && typeof zoomController.reset === "function") {
      zoomController.reset();
    }
  }

  function setupDetailZoom() {
    const stage = document.getElementById("detail-zoom-stage");
    const img = document.getElementById("detail-main-img");
    if (!stage || !img) return;

    const zoomInBtn = document.getElementById("zoom-in-btn");
    const zoomOutBtn = document.getElementById("zoom-out-btn");
    const zoomHint = document.getElementById("zoom-hint");

    let scale = 1;
    let panX = 0;
    let panY = 0;
    let dragging = false;
    let moved = false;
    let activePointerId = null;
    let startClientX = 0;
    let startClientY = 0;
    let startPanX = 0;
    let startPanY = 0;

    function clampPan(x, y, s) {
      const rect = stage.getBoundingClientRect();
      const maxX = Math.max(0, (rect.width * (s - 1)) / 2);
      const maxY = Math.max(0, (rect.height * (s - 1)) / 2);
      return {
        x: Math.min(maxX, Math.max(-maxX, x)),
        y: Math.min(maxY, Math.max(-maxY, y))
      };
    }

    function applyTransform() {
      const clamped = clampPan(panX, panY, scale);
      panX = clamped.x;
      panY = clamped.y;
      img.style.transformOrigin = "center center";
      img.style.transform = scale > 1 ? `translate3d(${panX}px, ${panY}px, 0) scale(${scale})` : "";
      stage.classList.toggle("is-zoomed", scale > 1);
      if (zoomOutBtn) zoomOutBtn.hidden = scale <= 1;
      if (zoomInBtn) zoomInBtn.disabled = scale >= 2.6;
      if (zoomHint) {
        zoomHint.textContent = scale > 1 ? t("detail.zoomHintActive") : t("detail.zoomHint");
      }
    }

    function setZoom(nextScale, focusClientX, focusClientY) {
      const targetScale = Math.min(2.6, Math.max(1, nextScale));
      if (targetScale === 1) {
        scale = 1;
        panX = 0;
        panY = 0;
      } else {
        if (scale === 1 && typeof focusClientX === "number" && typeof focusClientY === "number") {
          const rect = stage.getBoundingClientRect();
          const offsetX = rect.left + rect.width / 2 - focusClientX;
          const offsetY = rect.top + rect.height / 2 - focusClientY;
          panX = offsetX * (targetScale - 1);
          panY = offsetY * (targetScale - 1);
        }
        scale = targetScale;
      }
      applyTransform();
    }

    img.addEventListener("dragstart", (e) => e.preventDefault());

    if (zoomInBtn) {
      zoomInBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (scale < 1.8) setZoom(1.85);
        else setZoom(2.6);
      });
    }

    if (zoomOutBtn) {
      zoomOutBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (scale > 2.0) setZoom(1.85);
        else setZoom(1);
      });
    }

    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".detail-zoom-btn")) return;
      if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
      activePointerId = e.pointerId;
      dragging = scale > 1;
      moved = false;
      startClientX = e.clientX;
      startClientY = e.clientY;
      startPanX = panX;
      startPanY = panY;
      if (dragging) {
        img.classList.add("is-dragging");
        stage.classList.add("is-grabbing");
        if (stage.setPointerCapture) {
          try {
            stage.setPointerCapture(e.pointerId);
          } catch {
            // Ignore capture errors
          }
        }
      }
    });

    stage.addEventListener("pointermove", (e) => {
      if (activePointerId !== e.pointerId) return;
      const dx = e.clientX - startClientX;
      const dy = e.clientY - startClientY;
      if (Math.hypot(dx, dy) > 5) moved = true;
      if (!dragging || scale <= 1) return;
      e.preventDefault();
      panX = startPanX + dx;
      panY = startPanY + dy;
      applyTransform();
    });

    function finishPointer(e) {
      if (activePointerId !== e.pointerId) return;
      const wasDragging = dragging;
      const didMove = moved;
      activePointerId = null;
      dragging = false;
      img.classList.remove("is-dragging");
      stage.classList.remove("is-grabbing");

      if (!didMove && !e.target.closest(".detail-zoom-btn")) {
        if (wasDragging || scale > 1) {
          setZoom(1);
        } else {
          setZoom(2.2, e.clientX, e.clientY);
        }
      }
    }

    stage.addEventListener("pointerup", finishPointer);
    stage.addEventListener("pointercancel", finishPointer);

    stage.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setZoom(scale > 1 ? 1 : 2.2);
      }
    });

    zoomController = {
      reset() {
        scale = 1;
        panX = 0;
        panY = 0;
        dragging = false;
        activePointerId = null;
        img.classList.remove("is-dragging");
        stage.classList.remove("is-grabbing");
        applyTransform();
      }
    };
  }

  /* ==================== SAVED TO ENQUIRE SHORTLIST ==================== */
  function toggleSavedDress(dressId) {
    const exists = state.savedIds.includes(dressId);
    state.savedIds = exists
      ? state.savedIds.filter((id) => id !== dressId)
      : [...state.savedIds, dressId];
    persistSavedIds();
    updateSavedBadge();
    renderLookbook();
    renderSavedDrawer();
  }

  function updateSavedBadge() {
    const badge = document.getElementById("saved-count-badge");
    if (badge) badge.textContent = String(state.savedIds.length);
  }

  function renderSavedDrawer() {
    const listEl = document.getElementById("saved-list");
    const footerEl = document.getElementById("saved-drawer-footer");
    if (!listEl || !footerEl) return;

    const savedDresses = state.savedIds
      .map((id) => findPieceById(id))
      .filter(Boolean);

    listEl.innerHTML = "";
    if (savedDresses.length === 0) {
      listEl.innerHTML = `<p style="color: var(--color-text-muted); font-size: 0.92rem;">${t("saved.empty")}</p>`;
      footerEl.hidden = true;
      return;
    }

    footerEl.hidden = false;
    savedDresses.forEach((dress) => {
      const row = document.createElement("div");
      row.className = "saved-item";
      row.innerHTML = `
        <img src="${dress.images[0].src}" alt="${loc(dress.name)}" />
        <div>
          <strong>${loc(dress.name)}</strong>
          <span>${dress.code} • ${dress.fabric}</span>
        </div>
        <button type="button" class="saved-remove-btn" aria-label="Remove ${loc(dress.name)}">&times;</button>
      `;
      row.querySelector(".saved-remove-btn").addEventListener("click", () => toggleSavedDress(dress.id));
      listEl.appendChild(row);
    });

    const summaryLines = savedDresses
      .map((d, i) => `${i + 1}. ${loc(d.name)} (${d.code} — ${d.fabric})\n   View Design: ${buildPieceShareUrl(d)}`)
      .join("\n");

    const waAllText = `Vanakkam Ezha Designer Studio Karur!\nI saved these designs from your lookbook and would like to ask about custom options & dates:\n\n${summaryLines}`;
    const emailSubject = `Saved List (${savedDresses.length} Ezha Designs)`;
    const emailBody = `Vanakkam Ezha Designer Studio Karur Team,\n\nI would like to ask about these saved designs:\n\n${summaryLines}\n\nThank you!`;

    document.getElementById("saved-wa-all").href = buildWhatsappUrl(waAllText);
    document.getElementById("saved-email-all").href = buildMailtoUrl(emailSubject, emailBody);
  }

  /* ==================== GALLERY & TESTIMONIALS ==================== */
  function renderGallery() {
    const container = document.getElementById("masonry-gallery");
    if (!container) return;
    const items = window.EZHA_GALLERY.filter((item) =>
      state.galleryFilter === "all" ? true : item.group === state.galleryFilter
    );

    container.innerHTML = "";
    items.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "masonry-item";
      btn.innerHTML = `
        <img src="${item.image}" alt="${loc(item.caption)}" loading="lazy" />
        <div class="masonry-item__caption">
          <span class="masonry-item__tag">${loc(item.tag)}</span>
          <strong class="masonry-item__title">${loc(item.caption)}</strong>
        </div>
      `;
      btn.addEventListener("click", () => openLightbox(item));
      container.appendChild(btn);
    });
  }

  function openLightbox(item) {
    const modal = document.getElementById("lightbox-modal");
    if (!modal) return;
    document.getElementById("lightbox-img").src = item.image;
    document.getElementById("lightbox-img").alt = loc(item.caption);
    document.getElementById("lightbox-tag").textContent = loc(item.tag);
    document.getElementById("lightbox-caption").textContent = loc(item.caption);
    document.getElementById("lightbox-enquire").onclick = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
      const msg = document.getElementById("inq-message");
      if (msg) msg.value = `Interested in a design like: "${loc(item.caption)}"`;
    };
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function renderTestimonials() {
    const grid = document.getElementById("testimonials-grid");
    if (!grid) return;
    grid.innerHTML = "";
    window.EZHA_TESTIMONIALS.forEach((item) => {
      const card = document.createElement("article");
      card.className = "testimonial-card";
      card.innerHTML = `
        <div class="testimonial-stars" aria-label="5 out of 5 stars">★★★★★</div>
        <p class="testimonial-quote">“${loc(item.quote)}”</p>
        <div class="testimonial-author">
          <strong>${item.name}</strong>
          <span>${loc(item.occasion)}</span>
        </div>
      `;
      grid.appendChild(card);
    });
  }

  /* ==================== ENQUIRY FORM & CALLBACK POPUP MODAL ==================== */
  function populateSingleDressSelect(select) {
    if (!select) return;
    const current = select.value;
    select.innerHTML = `
      <option value="Custom Consultation">${t("form.customOption")}</option>
      <option value="Royal Luxury Custom Creation">Royal Luxury Custom Creation (22K Gold Coin / Kanchipuram)</option>
      <option value="Signature Plain Saree + Aari + Custom Blouse">Signature Plain Saree + Aari + Custom Blouse</option>
    `;
    getAllCatalogPieces().forEach((d) => {
      const opt = document.createElement("option");
      opt.value = `${loc(d.name)} (${d.code})`;
      opt.textContent = `${loc(d.name)} — ${d.code}`;
      select.appendChild(opt);
    });
    if (current && Array.from(select.options).some((o) => o.value === current)) {
      select.value = current;
    }
  }

  function populateDressDropdown() {
    populateSingleDressSelect(document.getElementById("inq-dress"));
    populateSingleDressSelect(document.getElementById("cb-inq-dress"));
  }

  function getFormData(prefix = "") {
    return {
      name: document.getElementById(`${prefix}inq-name`).value.trim(),
      phone: document.getElementById(`${prefix}inq-phone`).value.trim(),
      dress: document.getElementById(`${prefix}inq-dress`).value,
      occasion: document.getElementById(`${prefix}inq-occasion`).value,
      neededBy: document.getElementById(`${prefix}inq-date`).value || "Flexible",
      message: document.getElementById(`${prefix}inq-message`).value.trim() || "Please share fabric & custom options."
    };
  }

  function validateForm(data, prefix = "") {
    const feedback = document.getElementById(`${prefix}form-feedback`);
    const nameInput = document.getElementById(`${prefix}inq-name`);
    const phoneInput = document.getElementById(`${prefix}inq-phone`);
    const digitsCount = data.phone.replace(/\D/g, "").length;
    const isNameValid = data.name.length > 0;
    const isPhoneValid = digitsCount >= 7;

    nameInput.setAttribute("aria-invalid", String(!isNameValid));
    phoneInput.setAttribute("aria-invalid", String(!isPhoneValid));

    if (!isNameValid || !isPhoneValid) {
      feedback.hidden = false;
      feedback.classList.add("is-error");
      feedback.textContent =
        state.lang === "ta"
          ? "தயவுசெய்து உங்கள் பெயர் மற்றும் சரியான தொலைபேசி எண்ணை (குறைந்தது 7 இலக்கங்கள்) உள்ளிடவும்."
          : "Please enter your name and a valid phone / WhatsApp number (at least 7 digits) so our Karur studio can reach you.";
      return false;
    }
    feedback.classList.remove("is-error");
    return true;
  }

  /* ==================== SHARED CLOUD REFERENCE UPLOADER ==================== */
  /**
   * Wires an image upload button, preview card, clear action, and Supabase cloud upload.
   * Returns accessors so forms & builders include the hosted picture URL when sending.
   */
  function bindReferenceUpload({ prefix, defaultLabel, onChange }) {
    const uploadInput = document.getElementById(`${prefix}ref-upload`);
    const fileNameLabel = document.getElementById(`${prefix}ref-filename`);
    const previewBox = document.getElementById(`${prefix}ref-preview-box`);
    const previewImg = document.getElementById(`${prefix}ref-preview-img`);
    const previewName = document.getElementById(`${prefix}ref-preview-name`);
    const statusNote = document.getElementById(`${prefix}ref-status-note`);
    const clearBtn = document.getElementById(`${prefix}ref-clear-btn`);

    let refFileName = "";
    let refPublicUrl = "";
    let pendingUpload = null;

    if (uploadInput && previewBox && previewImg) {
      uploadInput.addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        refFileName = file.name;
        refPublicUrl = "";
        if (fileNameLabel) fileNameLabel.textContent = file.name;
        if (previewName) previewName.textContent = file.name;
        if (statusNote) {
          statusNote.textContent = "Uploading reference photo so it sends directly to our contact number...";
          statusNote.className = "sig-ref-status";
        }

        const reader = new FileReader();
        reader.onload = () => {
          previewImg.src = String(reader.result || "");
          previewBox.hidden = false;
        };
        reader.readAsDataURL(file);
        if (onChange) onChange();

        if (window.EZHA_STORAGE && typeof window.EZHA_STORAGE.uploadCustomerRefImage === "function") {
          pendingUpload = window.EZHA_STORAGE.uploadCustomerRefImage(file)
            .then((publicUrl) => {
              refPublicUrl = publicUrl;
              if (statusNote) {
                statusNote.textContent = "✓ Ready — your uploaded picture link is included in WhatsApp & Email!";
              }
              if (onChange) onChange();
            })
            .catch(() => {
              if (statusNote) {
                statusNote.textContent = "Preview saved — please attach the selected image when WhatsApp or Email opens.";
              }
            })
            .finally(() => {
              pendingUpload = null;
            });
        }
      });
    }

    if (clearBtn && uploadInput && previewBox) {
      clearBtn.addEventListener("click", () => {
        refFileName = "";
        refPublicUrl = "";
        pendingUpload = null;
        uploadInput.value = "";
        previewImg.src = "";
        previewBox.hidden = true;
        if (fileNameLabel) fileNameLabel.textContent = defaultLabel;
        if (onChange) onChange();
      });
    }

    return {
      getRefLine() {
        if (refPublicUrl) return `\nReference Picture: ${refPublicUrl}`;
        if (refFileName) return `\nReference Picture: ${refFileName}`;
        return "";
      },
      waitIfUploading() {
        return pendingUpload || Promise.resolve();
      }
    };
  }

  function bindEnquiryForm(formId, waBtnId, prefix = "") {
    const form = document.getElementById(formId);
    const waBtn = document.getElementById(waBtnId);
    const feedback = document.getElementById(`${prefix}form-feedback`);
    if (!form || !waBtn || !feedback) return;

    const uploader = bindReferenceUpload({
      prefix: `${prefix}inq-`,
      defaultLabel: t("form.uploadPlaceholder")
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = getFormData(prefix);
      if (!validateForm(data, prefix)) return;

      feedback.hidden = false;
      feedback.textContent =
        state.lang === "ta"
          ? "உங்கள் மின்னஞ்சல் செயலி திறக்கப்படுகிறது!"
          : `Preparing your email enquiry for "${data.dress}"...`;

      await uploader.waitIfUploading();
      const refLine = uploader.getRefLine();
      const matchedPiece = findPieceByDropdownValue(data.dress);
      const pieceUrlLine = matchedPiece ? `\nDesign Link: ${buildPieceShareUrl(matchedPiece)}` : "";
      const subject = `Ezha Karur Studio Enquiry — ${data.dress} (${data.name})`;
      const body = `Vanakkam Ezha Designer Studio Karur,\n\nName: ${data.name}\nPhone/WhatsApp: ${data.phone}\nOutfit / Service: ${data.dress}\nOccasion: ${data.occasion}\nNeeded By: ${data.neededBy}${pieceUrlLine}\n\nNotes:\n${data.message}${refLine}`;

      feedback.textContent =
        state.lang === "ta"
          ? "உங்கள் மின்னஞ்சல் செயலி திறக்கப்படுகிறது!"
          : `Opening your email app for "${data.dress}". You can also send via WhatsApp below.`;

      window.location.href = buildMailtoUrl(subject, body);
    });

    waBtn.addEventListener("click", async () => {
      const data = getFormData(prefix);
      if (!validateForm(data, prefix)) return;

      feedback.hidden = false;
      feedback.textContent =
        state.lang === "ta"
          ? "உங்கள் வாட்ஸ்அப் செய்தி தயாராகிறது!"
          : "Preparing your WhatsApp enquiry details...";

      await uploader.waitIfUploading();
      const refLine = uploader.getRefLine();
      const matchedPiece = findPieceByDropdownValue(data.dress);
      const pieceUrlLine = matchedPiece ? `\nDesign Link: ${buildPieceShareUrl(matchedPiece)}` : "";
      const waText = `Vanakkam Ezha Designer Studio Karur!\nName: ${data.name}\nPhone: ${data.phone}\nOutfit/Service: ${data.dress}\nOccasion: ${data.occasion}\nNeeded By: ${data.neededBy}${pieceUrlLine}\nNotes: ${data.message}${refLine}`;

      feedback.textContent =
        state.lang === "ta"
          ? "உங்கள் வாட்ஸ்அப் செய்தி தயாராகிவிட்டது!"
          : "Opening WhatsApp with your enquiry details!";

      window.open(buildWhatsappUrl(waText), "_blank", "noopener,noreferrer");
    });
  }

  function setupEnquiryForm() {
    bindEnquiryForm("enquiry-form", "form-whatsapp-btn", "");
    bindEnquiryForm("cb-enquiry-form", "cb-form-whatsapp-btn", "cb-");
  }

  function openCallbackModal(dressValue, prefillMessage) {
    const modal = document.getElementById("callback-enquiry-modal");
    if (!modal) {
      jumpToEnquiryForm(dressValue, prefillMessage);
      return;
    }
    const select = document.getElementById("cb-inq-dress");
    if (select && dressValue) {
      if (!Array.from(select.options).some((o) => o.value === dressValue)) {
        const opt = document.createElement("option");
        opt.value = dressValue;
        opt.textContent = dressValue;
        select.appendChild(opt);
      }
      select.value = dressValue;
    }
    const msgEl = document.getElementById("cb-inq-message");
    if (msgEl && prefillMessage) {
      msgEl.value = prefillMessage;
    }
    const feedback = document.getElementById("cb-form-feedback");
    if (feedback) {
      feedback.hidden = true;
      feedback.classList.remove("is-error");
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const nameInput = document.getElementById("cb-inq-name");
    if (nameInput) nameInput.focus();
  }

  function closeCallbackModal() {
    const modal = document.getElementById("callback-enquiry-modal");
    if (!modal) return;
    modal.hidden = true;
    const dressModal = document.getElementById("dress-modal");
    if (!dressModal || dressModal.hidden) {
      document.body.style.overflow = "";
    }
  }

  /* ==================== SIGNATURE PAGE INTERACTIVE BUILDER ==================== */
  function setupSignatureBuilder() {
    const btnWa = document.getElementById("sig-builder-wa");
    const btnEmail = document.getElementById("sig-builder-email");
    if (!btnWa || !btnEmail) return;

    function getComboSummary() {
      const saree = document.getElementById("sig-saree-select").value;
      const aari = document.getElementById("sig-aari-select").value;
      const blouse = document.getElementById("sig-blouse-select").value;
      const notes = document.getElementById("sig-notes").value.trim();
      return { saree, aari, blouse, notes };
    }

    let uploader = null;

    function updateBuilderLinks() {
      const c = getComboSummary();
      const refLine = uploader ? uploader.getRefLine() : "";
      const text = `Vanakkam Ezha Designer Studio Karur!\nI want to design a Signature Bridal Set:\n1. Plain Saree: ${c.saree}\n2. Aari Embroidery: ${c.aari}\n3. Custom Blouse: ${c.blouse}${c.notes ? `\nNotes: ${c.notes}` : ""}${refLine}`;
      btnWa.href = buildWhatsappUrl(text);
      btnEmail.href = buildMailtoUrl("Signature Bridal Set Enquiry (Plain Saree + Aari + Blouse)", text);
    }

    uploader = bindReferenceUpload({
      prefix: "sig-",
      defaultLabel: "Share a blouse, saree, or Aari inspiration photo",
      onChange: updateBuilderLinks
    });

    ["sig-saree-select", "sig-aari-select", "sig-blouse-select", "sig-notes"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", updateBuilderLinks);
        el.addEventListener("change", updateBuilderLinks);
      }
    });

    btnWa.addEventListener("click", (e) => {
      e.preventDefault();
      uploader.waitIfUploading().then(() => {
        updateBuilderLinks();
        window.open(btnWa.href, "_blank", "noopener,noreferrer");
      });
    });

    btnEmail.addEventListener("click", (e) => {
      e.preventDefault();
      uploader.waitIfUploading().then(() => {
        updateBuilderLinks();
        window.location.href = btnEmail.href;
      });
    });

    updateBuilderLinks();
  }

  /* ==================== EVENT WIRING & INIT ==================== */
  function bindEvents() {
    const dismissBtn = document.getElementById("dismiss-banner-btn");
    if (dismissBtn) {
      dismissBtn.addEventListener("click", () => {
        document.getElementById("festive-banner").hidden = true;
      });
    }

    const menuBtn = document.getElementById("mobile-menu-btn");
    const mobileDrawer = document.getElementById("mobile-nav-drawer");
    if (menuBtn && mobileDrawer) {
      const closeMobileNav = () => {
        mobileDrawer.hidden = true;
        menuBtn.setAttribute("aria-expanded", "false");
      };
      menuBtn.addEventListener("click", () => {
        const open = mobileDrawer.hidden;
        mobileDrawer.hidden = !open;
        menuBtn.setAttribute("aria-expanded", String(open));
      });
      mobileDrawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMobileNav);
      });
      document.addEventListener("click", (e) => {
        if (!mobileDrawer.hidden && !mobileDrawer.contains(e.target) && !menuBtn.contains(e.target)) {
          closeMobileNav();
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !mobileDrawer.hidden) closeMobileNav();
      });
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.dataset.lang;
        localStorage.setItem(STORAGE_KEYS.lang, state.lang);
        refreshAllUI();
      });
    });

    const royalEnquireBtn = document.getElementById("royal-custom-enquire-btn");
    if (royalEnquireBtn) {
      royalEnquireBtn.addEventListener("click", () => {
        jumpToEnquiryForm(
          "Royal Luxury Custom Creation",
          "Interested in a custom Royal Luxury bridal blouse/outfit (Kanchipuram silk, Aari work, or 22K gold coin option)."
        );
      });
    }

    document.querySelectorAll("[data-service-prefill]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const svc = link.getAttribute("data-service-prefill");
        jumpToEnquiryForm("Custom Consultation", `Service Enquiry: ${svc}`);
      });
    });

    const heroCarousel = document.getElementById("hero-carousel");
    if (heroCarousel) {
      document.getElementById("hero-prev-btn").addEventListener("click", () => goToSlide(state.heroIndex - 1));
      document.getElementById("hero-next-btn").addEventListener("click", () => goToSlide(state.heroIndex + 1));
      const pauseBtn = document.getElementById("hero-pause-btn");
      pauseBtn.addEventListener("click", () => {
        state.heroPaused = !state.heroPaused;
        pauseBtn.setAttribute("aria-pressed", String(state.heroPaused));
        pauseBtn.textContent = state.heroPaused ? "▶" : "❚❚";
        if (state.heroPaused) stopHeroAutoplay();
        else startHeroAutoplay();
      });

      heroCarousel.addEventListener("mouseenter", stopHeroAutoplay);
      heroCarousel.addEventListener("mouseleave", startHeroAutoplay);

      heroCarousel.addEventListener("click", (e) => {
        const pill = e.target.closest("[data-filter-cat]");
        if (!pill) return;
        state.activeCategory = pill.dataset.filterCat;
        state.collectionPage = 1;
        renderCategories();
        renderLookbook();
        document.getElementById("collections").scrollIntoView({ behavior: "smooth" });
      });
    }

    const catSelect = document.getElementById("filter-category");
    const sortSelect = document.getElementById("filter-sort");
    const occSelect = document.getElementById("filter-occasion");
    const fabSelect = document.getElementById("filter-fabric");
    if (catSelect) {
      catSelect.addEventListener("change", (e) => {
        state.activeCategory = e.target.value;
        state.collectionPage = 1;
        renderLookbook();
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        state.activeSort = e.target.value;
        state.collectionPage = 1;
        renderLookbook();
      });
    }
    if (occSelect) {
      occSelect.addEventListener("change", (e) => {
        state.activeOccasion = e.target.value;
        state.collectionPage = 1;
        renderLookbook();
      });
    }
    if (fabSelect) {
      fabSelect.addEventListener("change", (e) => {
        state.activeFabric = e.target.value;
        state.collectionPage = 1;
        renderLookbook();
      });
    }

    function resetAllFilters() {
      state.activeCategory = "all";
      state.activeOccasion = "all";
      state.activeFabric = "all";
      state.activeColor = "all";
      state.activeSort = "default";
      state.collectionPage = 1;
      if (catSelect) catSelect.value = "all";
      if (sortSelect) sortSelect.value = "default";
      if (occSelect) occSelect.value = "all";
      if (fabSelect) fabSelect.value = "all";
      renderCategories();
      renderColorSwatches();
      renderLookbook();
    }

    const resetBtn = document.getElementById("reset-filters-btn");
    const emptyResetBtn = document.getElementById("empty-reset-btn");
    if (resetBtn) resetBtn.addEventListener("click", resetAllFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAllFilters);

    const closeModalBtn = document.getElementById("close-dress-modal");
    const dressModal = document.getElementById("dress-modal");
    if (closeModalBtn && dressModal) {
      closeModalBtn.addEventListener("click", closeDressModal);
      dressModal.addEventListener("click", (e) => {
        if (e.target.id === "dress-modal") closeDressModal();
      });
    }

    const fillFormBtn = document.getElementById("modal-fill-form-btn");
    if (fillFormBtn) {
      fillFormBtn.addEventListener("click", () => {
        const dress = findPieceById(state.activeDressId);
        if (dress) {
          const pairing = state.activePairingNote ? ` Colour/Saree: ${state.activePairingNote}.` : "";
          openCallbackModal(
            `${loc(dress.name)} (${dress.code})`,
            `Preferred Size: ${state.activeSize}.${pairing} Please share custom options and dates.`
          );
        } else {
          openCallbackModal("Custom Consultation", "Please share custom bridal blouse options and dates.");
        }
      });
    }

    const callbackModal = document.getElementById("callback-enquiry-modal");
    const closeCallbackBtn = document.getElementById("close-callback-modal");
    if (callbackModal && closeCallbackBtn) {
      closeCallbackBtn.addEventListener("click", closeCallbackModal);
      callbackModal.addEventListener("click", (e) => {
        if (e.target.id === "callback-enquiry-modal") closeCallbackModal();
      });
    }

    const savedDrawer = document.getElementById("saved-drawer");
    const openSavedBtn = document.getElementById("open-saved-btn");
    const closeSavedBtn = document.getElementById("close-saved-drawer");
    const clearSavedBtn = document.getElementById("clear-saved-btn");
    if (savedDrawer && openSavedBtn && closeSavedBtn) {
      openSavedBtn.addEventListener("click", () => {
        renderSavedDrawer();
        savedDrawer.hidden = false;
        document.body.style.overflow = "hidden";
      });
      closeSavedBtn.addEventListener("click", () => {
        savedDrawer.hidden = true;
        document.body.style.overflow = "";
      });
      savedDrawer.addEventListener("click", (e) => {
        if (e.target.id === "saved-drawer") {
          savedDrawer.hidden = true;
          document.body.style.overflow = "";
        }
      });
    }
    if (clearSavedBtn) {
      clearSavedBtn.addEventListener("click", () => {
        state.savedIds = [];
        persistSavedIds();
        updateSavedBadge();
        renderLookbook();
        renderSavedDrawer();
      });
    }

    document.querySelectorAll(".gallery-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        state.galleryFilter = tab.dataset.galleryFilter;
        document.querySelectorAll(".gallery-tab").forEach((b) => {
          b.classList.toggle("is-active", b === tab);
        });
        renderGallery();
      });
    });

    const lightbox = document.getElementById("lightbox-modal");
    const closeLightbox = document.getElementById("close-lightbox");
    if (lightbox && closeLightbox) {
      closeLightbox.addEventListener("click", () => {
        lightbox.hidden = true;
        document.body.style.overflow = "";
      });
      lightbox.addEventListener("click", (e) => {
        if (e.target.id === "lightbox-modal") {
          lightbox.hidden = true;
          document.body.style.overflow = "";
        }
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (callbackModal && !callbackModal.hidden) {
        closeCallbackModal();
        return;
      }
      if (dressModal && !dressModal.hidden) closeDressModal();
      if (savedDrawer && !savedDrawer.hidden) {
        savedDrawer.hidden = true;
        document.body.style.overflow = "";
      }
      if (lightbox && !lightbox.hidden) {
        lightbox.hidden = true;
        document.body.style.overflow = "";
      }
    });
  }

  function refreshAllUI() {
    applyStaticTranslations();
    const tabColors = document.getElementById("detail-tab-colors");
    const colorsPanel = document.getElementById("detail-panel-colors");
    if (tabColors && colorsPanel && !colorsPanel.hidden) {
      tabColors.textContent = t("detail.tabBack");
    }
    renderFestiveBanner();
    renderHeroSlides();
    renderRoyalCollection();
    renderMulticolorSection();
    renderCategories();
    populateFilterControls();
    renderLookbook();
    renderGallery();
    renderTestimonials();
    populateDressDropdown();
    renderSavedDrawer();
    updateSavedBadge();
    initDirectionalReveals();
  }

  function openDeepLinkedPiece() {
    try {
      const params = new URLSearchParams(window.location.search);
      const pieceId = params.get("piece");
      if (!pieceId) return false;
      const color = params.get("color") || "";
      if (!findPieceById(pieceId)) return false;
      openDressModal(pieceId, color);
      return true;
    } catch {
      return false;
    }
  }

  function init() {
    const yr = document.getElementById("footer-year");
    if (yr) yr.textContent = String(new Date().getFullYear());
    setupDetailZoom();
    setupEnquiryForm();
    setupSignatureBuilder();
    bindEvents();
    refreshAllUI();
    startHeroAutoplay();

    let deepLinkHandled = openDeepLinkedPiece();

    // Sync live edits (seasonal banner, uploaded/replaced collections) from Supabase
    if (window.EZHA_STORAGE && typeof window.EZHA_STORAGE.syncFromCloud === "function") {
      window.EZHA_STORAGE.syncFromCloud().then((ok) => {
        if (ok) {
          refreshAllUI();
          if (!deepLinkHandled && !state.activeDressId) {
            deepLinkHandled = openDeepLinkedPiece();
          }
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
