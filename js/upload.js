/* ==========================================================================
   Ezha Designer Studio — Private Owner Admin Studio (Supabase Live Sync)
   ========================================================================== */

(function () {
  "use strict";

  const state = {
    angleImages: [],
    pairingImages: []
  };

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
      box.className = "upload-thumb";
      box.innerHTML = `
        <img src="${imgObj.src}" alt="${imgObj.label || "Photo"}" />
        <button type="button" aria-label="Remove image">&times;</button>
      `;
      box.querySelector("button").addEventListener("click", () => {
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
      const box = document.createElement("div");
      box.className = "upload-thumb";
      box.innerHTML = `
        <img src="${pair.src}" alt="${pair.colorName}" />
        <button type="button" aria-label="Remove colour pairing">&times;</button>
      `;
      box.querySelector("button").addEventListener("click", () => {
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
    document.getElementById("up-category").value = item.category || "Custom Designs";
    document.getElementById("up-fabric").value = item.fabric || "";
    document.getElementById("up-color").value = item.color || "Kumkum Maroon";
    document.getElementById("up-occasion").value = item.occasion || "Wedding / Muhurtham";
    document.getElementById("up-timeline").value = locText(item.timeline) || "3 Weeks";
    document.getElementById("up-work").value = locText(item.workType);
    document.getElementById("up-desc").value = locText(item.shortDesc);
    document.getElementById("up-real-gold").checked = Boolean(item.usesRealGoldCoins);

    state.angleImages = (item.images || []).map((img) => ({ ...img }));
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

  function renderOwnerList() {
    const list = document.getElementById("owner-items-list");
    const cards = getAllEditableWebsiteCards();
    list.innerHTML = "";

    cards.forEach(({ item, target, isBuiltin, isModified }) => {
      const row = document.createElement("div");
      row.className = "owner-item-row";
      const pageLabel = target === "royal" ? "Royal Luxury" : "Signature Collections";
      const statusTag = !isBuiltin ? "Owner Added (Live)" : isModified ? "Edited Live" : "Default";
      row.innerHTML = `
        <img src="${item.images[0].src}" alt="${locText(item.name)}" />
        <div>
          <strong style="color:var(--color-maroon); font-family:var(--font-serif); font-size:1.1rem;">${locText(item.name)}</strong>
          <div style="font-size:0.78rem; color:var(--color-text-muted);">
            ${pageLabel} • ${item.category} • ${item.images.length} photo(s) • <strong>${statusTag}</strong>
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

    const angleInput = document.getElementById("up-angles-input");
    document.getElementById("up-angles-drop").addEventListener("click", () => angleInput.click());
    angleInput.addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []);
      for (const f of files) {
        const dataUrl = await compressImageFile(f);
        state.angleImages.push({
          src: dataUrl,
          label: `Angle ${state.angleImages.length + 1}`,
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
      const colorLabel = document.getElementById("up-pairing-color").value.trim() || "Custom Shade";
      const sareeNote = document.getElementById("up-pairing-saree").value.trim() || "Matching Kanchipuram Saree";
      for (const f of files) {
        const dataUrl = await compressImageFile(f);
        state.pairingImages.push({
          colorName: colorLabel,
          hex: "#7B1E2B",
          sareeMatch: sareeNote,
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
        const uploadedAngles = [];
        for (let i = 0; i < state.angleImages.length; i++) {
          const imgObj = state.angleImages[i];
          const url = await window.EZHA_STORAGE.uploadImageToCloud(imgObj.src, `${targetId}-angle-${i + 1}`);
          uploadedAngles.push({ ...imgObj, src: url });
        }

        const uploadedPairings = [];
        for (let i = 0; i < state.pairingImages.length; i++) {
          const pair = state.pairingImages[i];
          const url = await window.EZHA_STORAGE.uploadImageToCloud(pair.src, `${targetId}-pair-${i + 1}`);
          uploadedPairings.push({ ...pair, src: url, sareeImg: pair.sareeImg && !pair.sareeImg.startsWith("data:") ? pair.sareeImg : url });
        }

        const target = document.getElementById("up-target").value;
        const category = document.getElementById("up-category").value;
        const fabric = document.getElementById("up-fabric").value.trim() || "Kanchipuram Silk";
        const occasion = document.getElementById("up-occasion").value;
        const color = document.getElementById("up-color").value;
        const work = document.getElementById("up-work").value.trim() || "Custom Aari & Tailoring";
        const desc = document.getElementById("up-desc").value.trim() || "Handcrafted to order at Ezha Designer Studio, Karur.";
        const timeline = document.getElementById("up-timeline").value.trim() || "3 Weeks";
        const realGold = document.getElementById("up-real-gold").checked;

        const payload = {
          id: targetId,
          code: isBuiltin ? undefined : `EZH-NEW-${String(Math.floor(100 + Math.random() * 900))}`,
          target,
          category,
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
