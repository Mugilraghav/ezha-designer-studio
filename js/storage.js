/* ==========================================================================
   Ezha Designer Studio — Live Supabase Cloud Store + Local Cache
   ========================================================================== */

window.EZHA_STORAGE = (function () {
  "use strict";

  const SUPABASE_URL = "https://ozrrhxvmqepaflmbtgen.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_5PMXuwW3gZQPgHUWJlR1Rg_Ssh40jZs";
  const BUCKET_NAME = "ezha-collections";
  const CUSTOMER_REF_BUCKET = "ezha-customer-refs";

  const CUSTOM_ITEMS_KEY = "ezha_owner_collections_v1";
  const OVERRIDES_KEY = "ezha_owner_overrides_v1";
  const BANNER_KEY = "ezha_owner_banner_v1";

  let sbClient = null;
  if (window.supabase && typeof window.supabase.createClient === "function") {
    sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
  }

  let cloudBanner = null;
  let cloudCustomItems = null;
  let cloudOverrides = null;

  function isCloudReady() {
    return Boolean(sbClient);
  }

  function getClient() {
    return sbClient;
  }

  /* ---- Read Helpers (Sync Reads from Cloud Cache or Local Fallback) ---- */
  function getBannerConfig() {
    if (cloudBanner) return cloudBanner;
    try {
      const raw = localStorage.getItem(BANNER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function getCustomItems() {
    if (Array.isArray(cloudCustomItems)) return cloudCustomItems;
    try {
      const raw = localStorage.getItem(CUSTOM_ITEMS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function getOverrides() {
    if (cloudOverrides && typeof cloudOverrides === "object") return cloudOverrides;
    try {
      const raw = localStorage.getItem(OVERRIDES_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function applyOverrides(list) {
    const overrides = getOverrides();
    return list
      .map((item) => {
        const ov = overrides[item.id];
        if (!ov) return item;
        if (ov.hidden) return null;
        return {
          ...item,
          ...ov,
          name: ov.name || item.name,
          price: ov.price !== undefined ? ov.price : item.price,
          freeSaree: ov.freeSaree !== undefined ? ov.freeSaree : item.freeSaree,
          discount: ov.discount !== undefined ? ov.discount : item.discount,
          color: ov.color !== undefined ? ov.color : item.color,
          shortDesc: ov.shortDesc || item.shortDesc,
          workType: ov.workType || item.workType,
          timeline: ov.timeline || item.timeline,
          images: Array.isArray(ov.images) && ov.images.length ? ov.images : item.images,
          colorPairings: Array.isArray(ov.colorPairings) ? ov.colorPairings : item.colorPairings
        };
      })
      .filter(Boolean);
  }

  /* ---- Live Cloud Sync (Runs for All Customers & Owner) ---- */
  async function syncFromCloud() {
    if (!sbClient) return false;
    try {
      const [bannerRes, itemsRes] = await Promise.all([
        sbClient.from("site_settings").select("value").eq("key", "festive_banner").maybeSingle(),
        sbClient.from("collection_items").select("id, target, is_builtin, hidden, data").order("sort_order", { ascending: true }).order("created_at", { ascending: false })
      ]);

      if (!bannerRes.error && bannerRes.data && bannerRes.data.value) {
        cloudBanner = bannerRes.data.value;
        try {
          localStorage.setItem(BANNER_KEY, JSON.stringify(cloudBanner));
        } catch {}
      }

      if (!itemsRes.error && Array.isArray(itemsRes.data)) {
        const nextCustom = [];
        const nextOverrides = {};

        itemsRes.data.forEach((row) => {
          const itemData = { ...(row.data || {}), id: row.id, target: row.target, hidden: row.hidden };
          if (row.is_builtin) {
            nextOverrides[row.id] = itemData;
          } else if (!row.hidden) {
            nextCustom.push(itemData);
          }
        });

        cloudCustomItems = nextCustom;
        cloudOverrides = nextOverrides;
        try {
          localStorage.setItem(CUSTOM_ITEMS_KEY, JSON.stringify(nextCustom));
          localStorage.setItem(OVERRIDES_KEY, JSON.stringify(nextOverrides));
        } catch {}
      }
      return true;
    } catch {
      return false;
    }
  }

  /* ---- Owner Authentication (Supabase Auth + app_metadata.role === 'owner') ---- */
  async function getOwnerSession() {
    if (!sbClient) return null;
    const { data } = await sbClient.auth.getSession();
    const session = data && data.session;
    if (!session || !session.user) return null;
    const role = session.user.app_metadata && session.user.app_metadata.role;
    if (role !== "owner") return null;
    return session;
  }

  async function signInOwner(email, password) {
    if (!sbClient) throw new Error("Supabase client is unavailable.");
    const { data, error } = await sbClient.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const role = data.user && data.user.app_metadata && data.user.app_metadata.role;
    if (role !== "owner") {
      await sbClient.auth.signOut();
      throw new Error("This account does not have owner permissions.");
    }
    return data.session;
  }

  async function signOutOwner() {
    if (!sbClient) return;
    await sbClient.auth.signOut();
  }

  /* ---- Owner Cloud Write Operations ---- */
  async function saveBannerConfig(cfg) {
    cloudBanner = cfg;
    localStorage.setItem(BANNER_KEY, JSON.stringify(cfg));
    if (!sbClient) return;
    const { error } = await sbClient
      .from("site_settings")
      .upsert({ key: "festive_banner", value: cfg, updated_at: new Date().toISOString() }, { onConflict: "key" });
    if (error) throw error;
  }

  async function resetBannerConfig(defaultCfg) {
    cloudBanner = defaultCfg;
    localStorage.removeItem(BANNER_KEY);
    if (!sbClient || !defaultCfg) return;
    const { error } = await sbClient
      .from("site_settings")
      .upsert({ key: "festive_banner", value: defaultCfg, updated_at: new Date().toISOString() }, { onConflict: "key" });
    if (error) throw error;
  }

  function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(",");
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
    const binary = atob(parts[1]);
    const len = binary.length;
    const arr = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      arr[i] = binary.charCodeAt(i);
    }
    return new Blob([arr], { type: mime });
  }

  async function uploadImageToCloud(srcOrDataUrl, filePrefix = "item") {
    if (!srcOrDataUrl || !srcOrDataUrl.startsWith("data:")) {
      return srcOrDataUrl; // Already a hosted or static URL
    }
    if (!sbClient) return srcOrDataUrl;

    const blob = dataUrlToBlob(srcOrDataUrl);
    const safePrefix = filePrefix.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "ezha";
    const path = `${safePrefix}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;

    const { error } = await sbClient.storage.from(BUCKET_NAME).upload(path, blob, {
      contentType: blob.type || "image/jpeg",
      upsert: true
    });
    if (error) throw error;

    const { data } = sbClient.storage.from(BUCKET_NAME).getPublicUrl(path);
    return data.publicUrl;
  }

  function fileToJpegBlob(file, maxEdge = 1400, quality = 0.85) {
    return new Promise((resolve) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        let { width, height } = img;
        if (width > maxEdge || height > maxEdge) {
          const ratio = Math.min(maxEdge / width, maxEdge / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => resolve(blob || file),
          "image/jpeg",
          quality
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });
  }

  /**
   * Compresses and uploads a customer reference image to public Supabase Storage
   * so its HTTPS URL can be sent directly along with WhatsApp/Email enquiries.
   */
  async function uploadCustomerRefImage(file) {
    if (!sbClient || !file) throw new Error("Cloud storage is unavailable.");
    const blob = await fileToJpegBlob(file);
    const mime = blob.type === "image/png" || blob.type === "image/webp" ? blob.type : "image/jpeg";
    const ext = mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
    const path = `ref/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await sbClient.storage.from(CUSTOMER_REF_BUCKET).upload(path, blob, {
      contentType: mime,
      upsert: false
    });
    if (error) throw error;

    const { data } = sbClient.storage.from(CUSTOMER_REF_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  async function upsertCollectionRecord({ id, target, isBuiltin, data }) {
    if (isBuiltin) {
      cloudOverrides = { ...(getOverrides()), [id]: { ...data, id, target } };
      localStorage.setItem(OVERRIDES_KEY, JSON.stringify(cloudOverrides));
    } else {
      const current = getCustomItems().filter((x) => x.id !== id);
      cloudCustomItems = [{ ...data, id, target }, ...current];
      localStorage.setItem(CUSTOM_ITEMS_KEY, JSON.stringify(cloudCustomItems));
    }

    if (!sbClient) return;
    const { error } = await sbClient.from("collection_items").upsert(
      {
        id,
        target,
        is_builtin: Boolean(isBuiltin),
        hidden: false,
        data,
        updated_at: new Date().toISOString()
      },
      { onConflict: "id" }
    );
    if (error) throw error;
  }

  async function deleteCollectionRecord(id, isBuiltin) {
    if (isBuiltin) {
      const next = { ...getOverrides() };
      delete next[id];
      cloudOverrides = next;
      localStorage.setItem(OVERRIDES_KEY, JSON.stringify(next));
    } else {
      cloudCustomItems = getCustomItems().filter((x) => x.id !== id);
      localStorage.setItem(CUSTOM_ITEMS_KEY, JSON.stringify(cloudCustomItems));
    }

    if (!sbClient) return;
    const { error } = await sbClient.from("collection_items").delete().eq("id", id);
    if (error) throw error;
  }

  return {
    isCloudReady,
    getClient,
    syncFromCloud,
    getBannerConfig,
    getCustomItems,
    getOverrides,
    applyOverrides,
    getOwnerSession,
    signInOwner,
    signOutOwner,
    saveBannerConfig,
    resetBannerConfig,
    uploadImageToCloud,
    uploadCustomerRefImage,
    upsertCollectionRecord,
    deleteCollectionRecord
  };
})();
