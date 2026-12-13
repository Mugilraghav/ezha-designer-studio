/* ==========================================================================
   Ezha Designer Studio — Private Owner Admin Studio (Supabase Live Sync)
   ========================================================================== */

(function () {
  "use strict";

  const state = {
    angleImages: [],
    pairingImages: [],
    ownerTargetSelection: new Set(["collections", "royal"]),
    ownerCategorySelection: null
  };

  function guessHexFromColorName(name) {
    const n = String(name || "").toLowerCase();
    if (n.includes("royal blue") || n.includes("navy") || n.includes("blue")) return "#1B3F8B";
    if (n.includes("emerald") || n.includes("green")) return "#0E5E42";
    if (n.includes("purple") || n.includes("violet") || n.includes("lavender")) return "#531B6B";
    if (n.includes("mustard") || n.includes("gold") || n.includes("yellow") || n.includes("marigold")) return "#B87D14";
    if (n.includes("teal") || n.includes("peacock")) return "#0F6B6B";
    if (n.includes("pink") || n.includes("magenta") || n.includes("rose")) return "#B02A5C";
    if (n.includes("orange") || n.includes("coral")) return "#D95D24";
    if (n.includes("ivory") || n.includes("cream") || n.includes("white")) return "#D8CBB2";
    if (n.includes("black") || n.includes("charcoal")) return "#2B1B17";
    return "#7B1E2B";
  }

  function locText(val) {
    if (!val) return "";
    if (typeof val === "string") return val;
    return val.en || val.ta || "";
  }

  function compressImageFile(file, maxDim = 1000, quality = 0.84) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /* ==================== SEASONAL BANNER EDITOR ==================== */
  function loadBannerForm() {
    const custom = window.EZHA_STORAGE.getBannerConfig();
    const cfg = custom || window.EZHA_CONFIG.festiveBanner;
    document.getElementById("adm-banner-enabled").checked = cfg.enabled !== false;
    document.getElementById("adm-banner-badge").value = locText(cfg.badge);
    document.getElementById("adm-banner-text").value = locText(cfg.text);
    document.getElementById("adm-banner-cta").value = locText(cfg.ctaText);
    document.getElementById("adm-banner-cat").value = cfg.ctaCategory || "Festive";
  }

  function setupBannerForm() {
    const form = document.getElementById("banner-admin-form");
    const status = document.getElementById("banner-admin-status");
    const saveBtn = document.getElementById("banner-save-btn");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      saveBtn.disabled = true;
      saveBtn.textContent = "Saving Live...";
      try {
        const badge = document.getElementById("adm-banner-badge").value.trim();
        const text = document.getElementById("adm-banner-text").value.trim();
        const ctaText = document.getElementById("adm-banner-cta").value.trim();
        const ctaCategory = document.getElementById("adm-banner-cat").value;
        const enabled = document.getElementById("adm-banner-enabled").checked;

        await window.EZHA_STORAGE.saveBannerConfig({
          enabled,
          badge: { en: badge, ta: badge },
          text: { en: text, ta: text },
          ctaText: { en: ctaText, ta: ctaText },
          ctaCategory
        });

        status.hidden = false;
        status.classList.remove("is-error");
        status.textContent = "Seasonal top ad bar saved live! All website visitors see this update immediately.";
      } catch (err) {
        status.hidden = false;
        status.classList.add("is-error");
        status.textContent = err && err.message ? err.message : "Failed to save banner.";
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = "Save Top Ad Bar Live";
      }
    });

    document.getElementById("banner-reset-btn").addEventListener("click", async () => {
      try {
        await window.EZHA_STORAGE.resetBannerConfig(window.EZHA_CONFIG.festiveBanner);
        loadBannerForm();
        status.hidden = false;
        status.classList.remove("is-error");
        status.textContent = "Seasonal top ad bar reset to default live.";
      } catch (err) {
        status.hidden = false;
        status.classList.add("is-error");
        status.textContent = err && err.message ? err.message : "Failed to reset banner.";
      }
    });
  }

  /* ==================== IMAGE PREVIEWS & EDITOR ==================== */
  function renderAnglePreviews() {
    const grid = document.getElementById("up-angle-previews");
    grid.innerHTML = "";
    state.angleImages.forEach((imgObj, idx) => {
      const box = document.createElement("div");
      box.className = "owner-photo-card";
      box.innerHTML = `
        <img src="${imgObj.src}" alt="${imgObj.label || "Photo"}" />
        <div class="owner-photo-card__fields">
          <input
            type="text"
            class="owner-photo-input"
            value="${imgObj.label || ""}"
            placeholder="Colour name (e.g. Bridal Maroon)"
            aria-label="Colour name for photo ${idx + 1}"
          />
        </div>
        <button type="button" class="owner-photo-remove" aria-label="Remove image">&times;</button>
      `;
      box.querySelector(".owner-photo-input").addEventListener("input", (e) => {
        state.angleImages[idx].label = e.target.value;
      });
      box.querySelector(".owner-photo-remove").addEventListener("click", () => {
        state.angleImages.splice(idx, 1);
        renderAnglePreviews();
      });
      grid.appendChild(box);
    });
  }

  function renderPairingPreviews() {
    const grid = document.getElementById("up-pairing-previews");
    grid.innerHTML = "";
    state.pairingImages.forEach((pair, idx) => {
      const currentHex = pair.hex || guessHexFromColorName(pair.colorName);
      const box = document.createElement("div");
      box.className = "owner-photo-card";
      box.innerHTML = `
        <img src="${pair.src}" alt="${pair.colorName || "Colour option"}" />
        <div class="owner-photo-card__fields">
          <input
            type="text"
            class="owner-photo-input"
            value="${pair.colorName || ""}"
            placeholder="Colour name (e.g. Royal Blue)"
            aria-label="Colour name for uploaded colour photo ${idx + 1}"
          />
          <label class="owner-color-dot-picker" title="Dot colour">
            <input type="color" value="${currentHex}" aria-label="Swatch dot colour" />
            <span>Dot</span>
          </label>
        </div>
        <button type="button" class="owner-photo-remove" aria-label="Remove colour photo">&times;</button>
      `;
      const nameInput = box.querySelector(".owner-photo-input");
      const hexInput = box.querySelector('input[type="color"]');
      nameInput.addEventListener("input", (e) => {
        state.pairingImages[idx].colorName = e.target.value;
        const autoHex = guessHexFromColorName(e.target.value);
        state.pairingImages[idx].hex = autoHex;
        hexInput.value = autoHex;
      });
      hexInput.addEventListener("input", (e) => {
        state.pairingImages[idx].hex = e.target.value;
      });
      box.querySelector(".owner-photo-remove").addEventListener("click", () => {
        state.pairingImages.splice(idx, 1);
        renderPairingPreviews();
      });
      grid.appendChild(box);
    });
  }

  function resetCardEditorToCreate() {
    document.getElementById("upload-card-form").reset();
    document.getElementById("editing-id").value = "";
    document.getElementById("editing-is-builtin").value = "false";
    document.getElementById("editor-heading").textContent = "2. Add New Collection Card";
    document.getElementById("save-card-btn").textContent = "Publish Card Live";
    document.getElementById("cancel-edit-btn").hidden = true;
    state.angleImages = [];
    state.pairingImages = [];
    renderAnglePreviews();
    renderPairingPreviews();
  }

  function loadCardIntoEditor(item, targetSection, isBuiltin) {
    document.getElementById("editing-id").value = item.id;
    document.getElementById("editing-is-builtin").value = String(isBuiltin);
    document.getElementById("editor-heading").textContent = `Editing: ${locText(item.name)}`;
    document.getElementById("save-card-btn").textContent = "Save Changes Live";
    document.getElementById("cancel-edit-btn").hidden = false;

    document.getElementById("up-name").value = locText(item.name);
    document.getElementById("up-target").value = targetSection;
    const catSelect = document.getElementById("up-category");
    const itemCat = item.category || "Custom Designs";
    if (!Array.from(catSelect.options).some((o) => o.value === itemCat)) {
      const opt = document.createElement("option");
      opt.value = itemCat;
      opt.textContent = itemCat;
      catSelect.appendChild(opt);
    }
    catSelect.value = itemCat;
    document.getElementById("up-fabric").value = item.fabric || "";
    document.getElementById("up-color").value = item.color || "";
    document.getElementById("up-occasion").value = item.occasion || "Wedding / Muhurtham";
    document.getElementById("up-timeline").value = locText(item.timeline) || "3 Weeks";
    document.getElementById("up-price").value = locText(item.price) || "";
    document.getElementById("up-free-saree").value = locText(item.freeSaree);
    document.getElementById("up-discount").value = locText(item.discount);
    document.getElementById("up-work").value = locText(item.workType);
    document.getElementById("up-desc").value = locText(item.shortDesc);
    document.getElementById("up-real-gold").checked = Boolean(item.usesRealGoldCoins);

    state.angleImages = (item.images || []).map((img) => ({
      ...img,
      label: img.label && !/^angle\s*\d+$/i.test(img.label) ? img.label : (item.color || "")
    }));
    state.pairingImages = (item.colorPairings || []).map((p) => ({ ...p }));
    renderAnglePreviews();
    renderPairingPreviews();

    document.getElementById("upload-card-form").scrollIntoView({ behavior: "smooth" });
  }

  function getAllEditableWebsiteCards() {
    const overrides = window.EZHA_STORAGE.getOverrides();

    const customRoyal = window.EZHA_STORAGE.getCustomItems()
      .filter((i) => i.target === "royal")
      .map((item) => ({ item, target: "royal", isBuiltin: false, isModified: false }));

    const builtinRoyal = window.EZHA_STORAGE.applyOverrides(window.EZHA_ROYAL_COLLECTION || []).map((item) => ({
      item,
      target: "royal",
      isBuiltin: true,
      isModified: Boolean(overrides[item.id])
    }));

    const customMain = window.EZHA_STORAGE.getCustomItems()
      .filter((i) => i.target !== "royal")
      .map((item) => ({ item, target: "collections", isBuiltin: false, isModified: false }));

    const builtinMain = window.EZHA_STORAGE.applyOverrides(window.EZHA_DRESSES || []).map((item) => ({
      item,
      target: "collections",
      isBuiltin: true,
      isModified: Boolean(overrides[item.id])
    }));

    return [...customRoyal, ...customMain, ...builtinRoyal, ...builtinMain];
  }

  function getCategoryDisplayName(cat) {
    const dict = (window.EZHA_I18N && window.EZHA_I18N.en) || {};
    return dict[cat.key] || cat.id;
  }

  function getOwnerCategoryOptions(allCards, targetCards) {
    const baseCats = (window.EZHA_CATEGORIES || []).filter((c) => c.id !== "all");
    const knownIds = new Set(baseCats.map((c) => c.id));
    allCards.forEach(({ item }) => {
      if (item.category && !knownIds.has(item.category)) {
        knownIds.add(item.category);
        baseCats.push({ id: item.category, icon: "❖", key: "" });
      }
    });
    return baseCats.map((cat) => ({
      value: cat.id,
      shortLabel: getCategoryDisplayName(cat),
      label: `${cat.icon}  ${getCategoryDisplayName(cat)}`,
      count: targetCards.filter(({ item }) => item.category === cat.id).length
    }));
  }

  function renderCheckboxDropdown({
    btnId,
    menuId,
    options,
    selectedSet,
    allLabel,
    allSummaryLabel,
    totalCount,
    noneLabel = "None",
    pluralLabel = "selected",
    onChange
  }) {
    const btn = document.getElementById(btnId);
    const menu = document.getElementById(menuId);
    if (!btn || !menu) return;

    const allValues = options.map((o) => o.value);
    const allSelected = allValues.length > 0 && allValues.every((v) => selectedSet.has(v));
    const noneSelected = selectedSet.size === 0;

    const summaryEl = btn.querySelector(".owner-ms__summary");
    if (summaryEl) {
      if (noneSelected) {
        summaryEl.textContent = noneLabel;
      } else if (allSelected) {
        summaryEl.textContent = allSummaryLabel;
      } else {
        const picked = options.filter((o) => selectedSet.has(o.value));
        if (picked.length === 1) {
          summaryEl.textContent = picked[0].label;
        } else {
          const names = picked.slice(0, 2).map((o) => o.shortLabel || o.label).join(", ");
          summaryEl.textContent =
            picked.length > 2 ? `${picked.length} ${pluralLabel}` : `${picked.length}: ${names}`;
        }
      }
    }

    menu.innerHTML = "";

    function appendCheckboxRow({ label, count, checked, isMeta, onToggle }) {
      const rowLabel = document.createElement("label");
      rowLabel.className = `owner-ms__option${isMeta ? " owner-ms__option--meta" : ""}`;
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = Boolean(checked);
      cb.addEventListener("change", () => {
        onToggle(cb.checked);
      });
      const textSpan = document.createElement("span");
      textSpan.className = "owner-ms__text";
      textSpan.textContent = label;
      rowLabel.appendChild(cb);
      rowLabel.appendChild(textSpan);
      if (typeof count === "number") {
        const countSpan = document.createElement("span");
        countSpan.className = "owner-ms__count";
        countSpan.textContent = String(count);
        rowLabel.appendChild(countSpan);
      }
      menu.appendChild(rowLabel);
    }

    appendCheckboxRow({
      label: allLabel,
      count: totalCount,
      checked: allSelected,
      isMeta: true,
      onToggle(nowChecked) {
        if (nowChecked) {
          onChange(new Set(allValues));
        } else {
          onChange(new Set());
        }
      }
    });

    appendCheckboxRow({
      label: noneLabel,
      count: 0,
      checked: noneSelected,
      isMeta: true,
      onToggle(nowChecked) {
        if (nowChecked) {
          onChange(new Set());
        } else {
          onChange(new Set(allValues));
        }
      }
    });

    options.forEach((opt) => {
      appendCheckboxRow({
        label: opt.label,
        count: opt.count,
        checked: selectedSet.has(opt.value),
        isMeta: false,
        onToggle(nowChecked) {
          const next = new Set(selectedSet);
          if (nowChecked) next.add(opt.value);
          else next.delete(opt.value);
          onChange(next);
        }
      });
    });
  }

  function getFilteredEditableCards() {
    const allCards = getAllEditableWebsiteCards();
    const targetFiltered =
      state.ownerTargetSelection.size === 0
        ? []
        : allCards.filter(({ target }) =>
            state.ownerTargetSelection.has(target === "royal" ? "royal" : "collections")
          );

    const catOptions = getOwnerCategoryOptions(allCards, targetFiltered);
    if (!state.ownerCategorySelection) {
      state.ownerCategorySelection = new Set(catOptions.map((c) => c.value));
    }

    const cards =
      state.ownerCategorySelection.size === 0
        ? []
        : targetFiltered.filter(({ item }) => state.ownerCategorySelection.has(item.category));

    return { allCards, targetFiltered, catOptions, cards };
  }

  function renderOwnerList() {
    const list = document.getElementById("owner-items-list");
    const countEl = document.getElementById("owner-results-count");
    const bulkScopeEl = document.getElementById("owner-bulk-scope");
    const { allCards, targetFiltered, catOptions, cards } = getFilteredEditableCards();

    const targetOptions = [
      {
        value: "collections",
        shortLabel: "Signature",
        label: "Signature Collections",
        count: allCards.filter((c) => c.target !== "royal").length
      },
      {
        value: "royal",
        shortLabel: "Royal Luxury",
        label: "Royal Luxury Collection",
        count: allCards.filter((c) => c.target === "royal").length
      }
    ];

    renderCheckboxDropdown({
      btnId: "owner-filter-target-btn",
      menuId: "owner-filter-target-menu",
      options: targetOptions,
      selectedSet: state.ownerTargetSelection,
      allLabel: "All Pages",
      allSummaryLabel: `All Pages (${allCards.length})`,
      totalCount: allCards.length,
      noneLabel: "NONE",
      pluralLabel: "pages",
      onChange(nextSet) {
        state.ownerTargetSelection = nextSet;
        renderOwnerList();
      }
    });

    renderCheckboxDropdown({
      btnId: "owner-filter-category-btn",
      menuId: "owner-filter-category-menu",
      options: catOptions,
      selectedSet: state.ownerCategorySelection,
      allLabel: "❖ All Categories",
      allSummaryLabel: `❖ All Pieces (${targetFiltered.length})`,
      totalCount: targetFiltered.length,
      noneLabel: "NONE",
      pluralLabel: "categories",
      onChange(nextSet) {
        state.ownerCategorySelection = nextSet;
        renderOwnerList();
      }
    });

    if (countEl) {
      countEl.textContent = `${cards.length} ${cards.length === 1 ? "piece" : "pieces"}`;
    }
    if (bulkScopeEl) {
      bulkScopeEl.textContent =
        cards.length === 0
          ? "No pieces match the selected filter"
          : `Ready to update ${cards.length} filtered ${cards.length === 1 ? "piece" : "pieces"}`;
    }

    document.querySelectorAll(".owner-bulk-btn").forEach((btn) => {
      btn.disabled = cards.length === 0;
    });

    list.innerHTML = "";

    cards.forEach(({ item, target, isBuiltin, isModified }) => {
      const row = document.createElement("div");
      row.className = "owner-item-row";
      const pageLabel = target === "royal" ? "Royal Luxury" : "Signature Collections";
      const statusTag = !isBuiltin ? "Owner Added (Live)" : isModified ? "Edited Live" : "Default";
      const priceText = locText(item.price) ? ` • ${locText(item.price)}` : "";
      const freeText = locText(item.freeSaree) ? ` • ${locText(item.freeSaree)}` : "";
      const discountText = locText(item.discount) ? ` • ${locText(item.discount)}` : "";
      row.innerHTML = `
        <img src="${item.images[0].src}" alt="${locText(item.name)}" />
        <div>
          <strong style="color:var(--color-maroon); font-family:var(--font-serif); font-size:1.1rem;">${locText(item.name)}</strong>
          <div style="font-size:0.78rem; color:var(--color-text-muted);">
            ${pageLabel} • ${item.category}${priceText}${freeText}${discountText} • ${item.images.length} photo(s) • <strong>${statusTag}</strong>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:0.35rem;">
          <button type="button" class="btn btn-secondary" style="min-height:34px; padding:0.3rem 0.7rem; font-size:0.76rem;" data-edit-btn>
            Edit / Replace Images
          </button>
          ${
            !isBuiltin
              ? `<button type="button" class="btn btn-outline-dark" style="min-height:32px; padding:0.25rem 0.7rem; font-size:0.74rem;" data-del-btn>Delete</button>`
              : isModified
              ? `<button type="button" class="btn btn-outline-dark" style="min-height:32px; padding:0.25rem 0.7rem; font-size:0.74rem;" data-reset-btn>Reset Original</button>`
              : ""
          }
        </div>
      `;

      row.querySelector("[data-edit-btn]").addEventListener("click", () => {
        loadCardIntoEditor(item, target, isBuiltin);
      });

      const delBtn = row.querySelector("[data-del-btn]");
      if (delBtn) {
        delBtn.addEventListener("click", async () => {
          await window.EZHA_STORAGE.deleteCollectionRecord(item.id, false);
          renderOwnerList();
        });
      }

      const resetBtn = row.querySelector("[data-reset-btn]");
      if (resetBtn) {
        resetBtn.addEventListener("click", async () => {
          await window.EZHA_STORAGE.deleteCollectionRecord(item.id, true);
          renderOwnerList();
        });
      }

      list.appendChild(row);
    });
  }

  async function refreshAuthView() {
    const session = await window.EZHA_STORAGE.getOwnerSession();
    const unlocked = Boolean(session);
    document.getElementById("pin-gate").hidden = unlocked;
    document.getElementById("upload-portal").hidden = !unlocked;
    if (unlocked) {
      document.getElementById("owner-email-display").textContent = session.user.email || "";
      await window.EZHA_STORAGE.syncFromCloud();
      loadBannerForm();
      renderOwnerList();
    }
  }

  async function init() {
    await refreshAuthView();
    setupBannerForm();

    document.getElementById("pin-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = document.getElementById("owner-email-input").value.trim();
      const password = document.getElementById("owner-pin-input").value;
      const errEl = document.getElementById("pin-error");
      const loginBtn = document.getElementById("owner-login-btn");

      loginBtn.disabled = true;
      loginBtn.textContent = "Signing In...";
      errEl.hidden = true;

      try {
        await window.EZHA_STORAGE.signInOwner(email, password);
        await refreshAuthView();
      } catch (err) {
        errEl.hidden = false;
        errEl.textContent = err && err.message ? err.message : "Sign-in failed.";
      } finally {
        loginBtn.disabled = false;
        loginBtn.textContent = "Sign In to Admin Studio";
      }
    });

    document.getElementById("lock-portal-btn").addEventListener("click", async () => {
      await window.EZHA_STORAGE.signOutOwner();
      document.getElementById("owner-pin-input").value = "";
      await refreshAuthView();
    });

    document.getElementById("cancel-edit-btn").addEventListener("click", resetCardEditorToCreate);

    function closeAllOwnerDropdowns(exceptWrap = null) {
      document.querySelectorAll(".owner-ms").forEach((wrap) => {
        if (wrap === exceptWrap) return;
        const btn = wrap.querySelector(".owner-ms__trigger");
        const menu = wrap.querySelector(".owner-ms__menu");
        if (btn) btn.setAttribute("aria-expanded", "false");
        if (menu) menu.hidden = true;
      });
    }

    document.querySelectorAll(".owner-ms").forEach((wrap) => {
      const btn = wrap.querySelector(".owner-ms__trigger");
      const menu = wrap.querySelector(".owner-ms__menu");
      if (!btn || !menu) return;
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const willOpen = menu.hidden;
        closeAllOwnerDropdowns(wrap);
        menu.hidden = !willOpen;
        btn.setAttribute("aria-expanded", String(willOpen));
      });
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".owner-ms")) {
        closeAllOwnerDropdowns();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllOwnerDropdowns();
      }
    });

    const ownerResetBtn = document.getElementById("owner-reset-filter-btn");
    if (ownerResetBtn) {
      ownerResetBtn.addEventListener("click", () => {
        state.ownerTargetSelection = new Set(["collections", "royal"]);
        state.ownerCategorySelection = null;
        closeAllOwnerDropdowns();
        renderOwnerList();
      });
    }

    async function applyBulkOfferField(fieldKey, rawValue, offerLabel) {
      const statusEl = document.getElementById("bulk-offer-status");
      const { cards } = getFilteredEditableCards();
      const val = String(rawValue || "").trim();

      if (!cards.length) {
        if (statusEl) {
          statusEl.hidden = false;
          statusEl.classList.add("is-error");
          statusEl.textContent = "No filtered pieces available to update.";
        }
        return;
      }

      const bulkBtns = Array.from(document.querySelectorAll(".owner-bulk-btn"));
      bulkBtns.forEach((b) => {
        b.disabled = true;
      });
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.classList.remove("is-error");
        statusEl.textContent = `Updating ${offerLabel} across ${cards.length} filtered piece(s)...`;
      }

      try {
        for (const { item, target, isBuiltin } of cards) {
          const updatedPayload = {
            ...item,
            id: item.id,
            target,
            [fieldKey]: val
          };
          await window.EZHA_STORAGE.upsertCollectionRecord({
            id: item.id,
            target,
            isBuiltin,
            data: updatedPayload
          });
        }
        renderOwnerList();
        if (statusEl) {
          statusEl.hidden = false;
          statusEl.classList.remove("is-error");
          statusEl.textContent = val
            ? `Applied "${val}" (${offerLabel}) to ${cards.length} filtered piece(s) live!`
            : `Cleared ${offerLabel} on ${cards.length} filtered piece(s) live!`;
        }
      } catch (err) {
        if (statusEl) {
          statusEl.hidden = false;
          statusEl.classList.add("is-error");
          statusEl.textContent = err && err.message ? err.message : `Failed to update ${offerLabel}.`;
        }
      } finally {
        renderOwnerList();
      }
    }

    const bulkApplyDiscBtn = document.getElementById("bulk-apply-discount-btn");
    const bulkClearDiscBtn = document.getElementById("bulk-clear-discount-btn");
    const bulkApplyFreeBtn = document.getElementById("bulk-apply-free-btn");
    const bulkClearFreeBtn = document.getElementById("bulk-clear-free-btn");

    if (bulkApplyDiscBtn) {
      bulkApplyDiscBtn.addEventListener("click", () => {
        const val = document.getElementById("bulk-discount-input").value.trim();
        if (!val) {
          const st = document.getElementById("bulk-offer-status");
          if (st) {
            st.hidden = false;
            st.classList.add("is-error");
            st.textContent = "Please enter a discount offer first (or click Clear to remove).";
          }
          return;
        }
        applyBulkOfferField("discount", val, "Discount Offer");
      });
    }
    if (bulkClearDiscBtn) {
      bulkClearDiscBtn.addEventListener("click", () => {
        document.getElementById("bulk-discount-input").value = "";
        applyBulkOfferField("discount", "", "Discount Offer");
      });
    }
    if (bulkApplyFreeBtn) {
      bulkApplyFreeBtn.addEventListener("click", () => {
        const val = document.getElementById("bulk-free-saree-input").value.trim();
        if (!val) {
          const st = document.getElementById("bulk-offer-status");
          if (st) {
            st.hidden = false;
            st.classList.add("is-error");
            st.textContent = "Please enter a Free Gift / Free Saree text first (or click Clear to remove).";
          }
          return;
        }
        applyBulkOfferField("freeSaree", val, "Free Gift / Saree");
      });
    }
    if (bulkClearFreeBtn) {
      bulkClearFreeBtn.addEventListener("click", () => {
        document.getElementById("bulk-free-saree-input").value = "";
        applyBulkOfferField("freeSaree", "", "Free Gift / Saree");
      });
    }

    const angleInput = document.getElementById("up-angles-input");
    document.getElementById("up-angles-drop").addEventListener("click", () => angleInput.click());
    angleInput.addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      const defaultColor = document.getElementById("up-color").value.trim();
      for (const f of files) {
        const dataUrl = await compressImageFile(f);
        state.angleImages.push({
          src: dataUrl,
          label: defaultColor,
          alt: f.name
        });
      }
      angleInput.value = "";
      renderAnglePreviews();
    });

    const pairInput = document.getElementById("up-pairing-input");
    document.getElementById("up-pairing-drop").addEventListener("click", () => pairInput.click());
    pairInput.addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      for (const f of files) {
        const dataUrl = await compressImageFile(f);
        const suggestedName = f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim() || "Custom Colour";
        state.pairingImages.push({
          colorName: suggestedName,
          hex: guessHexFromColorName(suggestedName),
          sareeMatch: "",
          src: dataUrl,
          sareeImg: dataUrl
        });
      }
      pairInput.value = "";
      renderPairingPreviews();
    });

    document.getElementById("upload-card-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const status = document.getElementById("upload-status");
      const saveBtn = document.getElementById("save-card-btn");
      const name = document.getElementById("up-name").value.trim();

      if (!name) {
        status.hidden = false;
        status.classList.add("is-error");
        status.textContent = "Please enter a name for the collection card.";
        return;
      }
      if (state.angleImages.length === 0) {
        status.hidden = false;
        status.classList.add("is-error");
        status.textContent = "Please keep or upload at least one photo for this collection card.";
        return;
      }

      saveBtn.disabled = true;
      saveBtn.textContent = "Uploading Images & Publishing Live...";
      status.hidden = true;

      try {
        const editingId = document.getElementById("editing-id").value;
        const isBuiltin = document.getElementById("editing-is-builtin").value === "true";
        const targetId = editingId || `ezh-own-${Date.now()}`;

        // Upload any newly added local photos to Supabase Storage CDN
        const mainColorFallback = document.getElementById("up-color").value.trim();
        const uploadedAngles = [];
        for (let i = 0; i < state.angleImages.length; i++) {
          const imgObj = state.angleImages[i];
          const url = await window.EZHA_STORAGE.uploadImageToCloud(imgObj.src, `${targetId}-img-${i + 1}`);
          const cleanLabel = (imgObj.label || "").trim() || mainColorFallback;
          uploadedAngles.push({ ...imgObj, label: cleanLabel, src: url });
        }

        const uploadedPairings = [];
        for (let i = 0; i < state.pairingImages.length; i++) {
          const pair = state.pairingImages[i];
          const url = await window.EZHA_STORAGE.uploadImageToCloud(pair.src, `${targetId}-color-${i + 1}`);
          const colorName = (pair.colorName || "").trim() || `Colour ${i + 1}`;
          uploadedPairings.push({
            ...pair,
            colorName,
            hex: pair.hex || guessHexFromColorName(colorName),
            src: url,
            sareeImg: pair.sareeImg && !pair.sareeImg.startsWith("data:") ? pair.sareeImg : url
          });
        }

        const target = document.getElementById("up-target").value;
        const category = document.getElementById("up-category").value;
        const fabric = document.getElementById("up-fabric").value.trim() || "Kanchipuram Silk";
        const occasion = document.getElementById("up-occasion").value.trim() || "Wedding / Muhurtham";
        const color = mainColorFallback;
        const price = document.getElementById("up-price").value.trim() || "On Request";
        const freeSaree = document.getElementById("up-free-saree").value.trim();
        const discount = document.getElementById("up-discount").value.trim();
        const work = document.getElementById("up-work").value.trim() || "Custom Aari & Tailoring";
        const desc = document.getElementById("up-desc").value.trim() || "Handcrafted to order at Ezha Designer Studio, Karur.";
        const timeline = document.getElementById("up-timeline").value.trim() || "3 Weeks";
        const realGold = document.getElementById("up-real-gold").checked;

        const payload = {
          id: targetId,
          code: isBuiltin ? undefined : `EZH-NEW-${String(Math.floor(100 + Math.random() * 900))}`,
          target,
          category,
          price,
          freeSaree,
          discount,
          name: { en: name, ta: name },
          fabric,
          occasion,
          color,
          shortDesc: { en: desc, ta: desc },
          workType: { en: work, ta: work },
          sizes: ["Custom Tailored", "XS", "S", "M", "L", "XL"],
          customization: {
            en: "Custom necklines, sleeve lengths, colours, and made-to-measure stitching.",
            ta: "விருப்ப கழுத்து வடிவம், கை நீளம் மற்றும் நிற மாற்றங்கள்."
          },
          timeline: { en: timeline, ta: timeline },
          images: uploadedAngles,
          colorPairings: uploadedPairings
        };

        if (target === "royal") {
          payload.usesRealGoldCoins = realGold;
          payload.goldBadge = realGold
            ? { en: "★ Genuine 22K Hallmarked Gold Coins Used", ta: "★ அசல் 22K தங்க நாணயங்கள்" }
            : { en: "✦ Pure Gold Zari & Hand Aari", ta: "✦ சுத்தமான தங்க ஜரிகை & ஆரி" };
          payload.goldSpec = realGold
            ? { en: "Incorporates genuine hallmarked 22K gold coins.", ta: "அசல் 22K ஹால்மார்க் தங்க நாணயங்கள் இணைக்கப்பட்டது." }
            : { en: "Pure tested gold zari and hand Aari work (no gold coins).", ta: "சுத்தமான தங்க ஜரிகை & கை ஆரி." };
        }

        await window.EZHA_STORAGE.upsertCollectionRecord({
          id: targetId,
          target,
          isBuiltin,
          data: payload
        });

        status.hidden = false;
        status.classList.remove("is-error");
        status.textContent = `"${name}" saved live to Supabase! Every website visitor will see this update immediately.`;

        resetCardEditorToCreate();
        renderOwnerList();
      } catch (err) {
        status.hidden = false;
        status.classList.add("is-error");
        status.textContent = err && err.message ? err.message : "Failed to publish changes.";
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = document.getElementById("editing-id").value ? "Save Changes Live" : "Publish Card Live";
      }
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
