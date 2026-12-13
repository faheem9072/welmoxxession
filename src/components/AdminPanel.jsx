import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Layers,
  Lock,
  LogOut,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { BRAND as DEFAULT_BRAND } from "../data/catalog";
import { uploadProductPhoto } from "../utils/imageUpload";

function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    credentials: "include",
    headers: {
      ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
      ...(options.headers || {}),
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export default function AdminPanel({ onBackToSite, onCatalogChanged }) {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState("sets");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const [sets, setSets] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [media, setMedia] = useState([]);
  const [totalMediaBytes, setTotalMediaBytes] = useState(0);
  const [brandForm, setBrandForm] = useState(DEFAULT_BRAND);

  // Modals / Drawers
  const [editingSet, setEditingSet] = useState(null);
  const [editingGallery, setEditingGallery] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Password update
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [copiedId, setCopiedId] = useState("");

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/api/admin/dashboard");
      setSets(data.sets || []);
      setGallery(data.gallery || []);
      setMedia(data.media || []);
      setTotalMediaBytes(data.totalMediaBytes || 0);
      if (data.brand) {
        setBrandForm({ ...DEFAULT_BRAND, ...data.brand });
      }
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    apiFetch("/api/admin/session")
      .then((res) => {
        setAuthenticated(Boolean(res.authenticated));
        if (res.authenticated) {
          loadDashboard();
        }
      })
      .catch(() => setAuthenticated(false))
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setLoggingIn(true);
    try {
      await apiFetch("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      setAuthenticated(true);
      setPassword("");
      await loadDashboard();
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await apiFetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    setAuthenticated(false);
  };

  const handleUploadFile = async (file, onSuccessUrl) => {
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const uploaded = await uploadProductPhoto(file);
      setMedia((prev) => [uploaded, ...prev]);
      setTotalMediaBytes((prev) => prev + (uploaded.totalBytes || 0));
      onSuccessUrl(uploaded.url);
      showToast(`Uploaded ${uploaded.filename}`);
    } catch (err) {
      showToast(err.message, "error");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveSet = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...editingSet,
        items: String(editingSet.itemsText || "")
          .split(/\n|,/)
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingSet.id) {
        await apiFetch(`/api/admin/sets/${editingSet.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("Gift set updated live!");
      } else {
        await apiFetch("/api/admin/sets", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("New gift set added live!");
      }
      setEditingSet(null);
      await loadDashboard();
      onCatalogChanged?.();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleToggleSetActive = async (setObj) => {
    try {
      await apiFetch(`/api/admin/sets/${setObj.id}`, {
        method: "PUT",
        body: JSON.stringify({ ...setObj, isActive: !setObj.isActive }),
      });
      await loadDashboard();
      onCatalogChanged?.();
      showToast(setObj.isActive ? "Set hidden from site" : "Set visible on site");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleDeleteSet = async (id) => {
    if (!window.confirm("Delete this gift set?")) return;
    try {
      await apiFetch(`/api/admin/sets/${id}`, { method: "DELETE" });
      await loadDashboard();
      onCatalogChanged?.();
      showToast("Gift set deleted");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleSaveGallery = async (e) => {
    e.preventDefault();
    try {
      if (editingGallery.id) {
        await apiFetch(`/api/admin/gallery/${editingGallery.id}`, {
          method: "PUT",
          body: JSON.stringify(editingGallery),
        });
        showToast("Product updated live!");
      } else {
        await apiFetch("/api/admin/gallery", {
          method: "POST",
          body: JSON.stringify(editingGallery),
        });
        showToast("New product added live!");
      }
      setEditingGallery(null);
      await loadDashboard();
      onCatalogChanged?.();
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleToggleGalleryActive = async (item) => {
    try {
      await apiFetch(`/api/admin/gallery/${item.id}`, {
        method: "PUT",
        body: JSON.stringify({ ...item, isActive: !item.isActive }),
      });
      await loadDashboard();
      onCatalogChanged?.();
      showToast(item.isActive ? "Product hidden" : "Product visible on site");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleDeleteGallery = async (id) => {
    if (!window.confirm("Delete this product from gallery?")) return;
    try {
      await apiFetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
      await loadDashboard();
      onCatalogChanged?.();
      showToast("Product deleted");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleDeleteMedia = async (id) => {
    if (!window.confirm("Delete this uploaded photo? Any product using its URL will lose this image.")) return;
    try {
      await apiFetch(`/api/admin/media/${id}`, { method: "DELETE" });
      await loadDashboard();
      showToast("Photo deleted from Cloudflare D1");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleSaveBrand = async (e) => {
    e.preventDefault();
    try {
      const cleanedPhone = String(brandForm.phoneDisplay || "").replace(/\D/g, "");
      const payload = {
        ...brandForm,
        phoneRaw: cleanedPhone || brandForm.phoneRaw,
        whatsappUrl: `https://wa.me/${cleanedPhone || brandForm.phoneRaw}`,
      };
      await apiFetch("/api/admin/brand", {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setBrandForm(payload);
      onCatalogChanged?.();
      showToast("Site & contact settings saved live!");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match", "error");
      return;
    }
    try {
      await apiFetch("/api/admin/password", {
        method: "POST",
        body: JSON.stringify({ newPassword }),
      });
      setNewPassword("");
      setConfirmPassword("");
      showToast("Admin password updated!");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2 text-sm font-semibold text-blue-800">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>Connecting to Cloudflare...</span>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-blue-50/70 to-white px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl shadow-blue-950/5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-5">
            <div className="flex items-center gap-3">
              <img src="/images/welmox-logo.png" alt="WELMOX" className="h-9 w-auto" />
              <div>
                <h1 className="text-base font-extrabold text-blue-950">welmoxxession</h1>
                <p className="text-xs text-slate-500">Admin Panel</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700">
              <Lock className="h-3 w-3" /> Protected
            </span>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-password" className="block text-xs font-bold text-slate-700">
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            {authError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white shadow-md shadow-blue-700/20 transition hover:bg-blue-800 disabled:opacity-60"
            >
              {loggingIn ? "Signing in..." : "Sign in to Admin Panel"}
            </button>
          </form>

          <button
            type="button"
            onClick={onBackToSite}
            className="mt-5 flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to website</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold shadow-xl ${
            toast.type === "error"
              ? "bg-red-600 text-white"
              : "bg-blue-900 text-white"
          }`}
        >
          <Check className="h-4 w-4" />
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img src="/images/welmox-logo.png" alt="WELMOX" className="h-9 w-auto" />
            <div className="h-6 w-px bg-slate-200" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-extrabold text-blue-950 sm:text-base">
                  welmoxxession Admin
                </h1>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Cloudflare D1 Live
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Manage gift sets, product range, photo uploads &amp; site info
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>View Live Site</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
          {[
            { id: "sets", label: `Gift Sets (${sets.length})`, icon: Package },
            { id: "gallery", label: `Product Range (${gallery.length})`, icon: Layers },
            { id: "media", label: `Uploaded Photos (${media.length})`, icon: ImageIcon },
            { id: "settings", label: "Site & Security", icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-xs font-bold transition sm:text-sm ${
                  active
                    ? "border-blue-700 text-blue-800"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* TAB 1: GIFT SETS */}
        {tab === "sets" && (
          <div>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-editorial text-3xl text-slate-950">Ready Gift Sets</h2>
                <p className="text-xs text-slate-500 sm:text-sm">
                  Add unlimited gift sets, upload new box photos, or edit existing sets. Changes go
                  live immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingSet({
                    code: `SET ${String(sets.length + 1).padStart(2, "0")}`,
                    name: "",
                    description: "",
                    tag: "Corporate",
                    image: "",
                    itemsText: "Insulated Bottle\nHardcover Notebook\nMetal Pen",
                    priceHint: "",
                    isActive: true,
                    sortOrder: sets.length + 1,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-800"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Gift Set</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {sets.map((s) => (
                <div
                  key={s.id}
                  className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition ${
                    s.isActive ? "border-slate-200" : "border-amber-200 opacity-70"
                  }`}
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <img src={s.image} alt={s.name} className="h-full w-full object-cover" />
                    <span className="absolute top-3 left-3 rounded-md bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-blue-800 shadow-xs">
                      {s.code} · {s.tag}
                    </span>
                    {!s.isActive && (
                      <span className="absolute top-3 right-3 rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        Hidden
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-editorial text-2xl text-slate-950">{s.name}</h3>
                        {s.priceHint && (
                          <span className="shrink-0 rounded bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-800">
                            {s.priceHint}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{s.description}</p>
                      <p className="mt-2 text-[11px] font-medium text-slate-400">
                        {s.items?.length || 0} items · Order #{s.sortOrder}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() =>
                          setEditingSet({
                            ...s,
                            itemsText: (s.items || []).join("\n"),
                          })
                        }
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-800 hover:bg-blue-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleSetActive(s)}
                        title={s.isActive ? "Hide from website" : "Show on website"}
                        className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                      >
                        {s.isActive ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSet(s.id)}
                        title="Delete set"
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: PRODUCT GALLERY */}
        {tab === "gallery" && (
          <div>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-editorial text-3xl text-slate-950">
                  Product Range (&ldquo;Pick what you like&rdquo;)
                </h2>
                <p className="text-xs text-slate-500 sm:text-sm">
                  Upload unlimited corporate boxes, bottles, apparel, or packaging items under any
                  category.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setEditingGallery({
                    title: "",
                    category: "Gift sets",
                    image: "",
                    caption: "",
                    isActive: true,
                    sortOrder: gallery.length + 1,
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-800"
              >
                <Plus className="h-4 w-4" />
                <span>Add New Product</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {gallery.map((g) => (
                <div
                  key={g.id}
                  className={`flex flex-col overflow-hidden rounded-xl border bg-white shadow-xs ${
                    g.isActive ? "border-slate-200" : "border-amber-200 opacity-70"
                  }`}
                >
                  <div className="relative aspect-[4/3] bg-slate-100">
                    <img src={g.image} alt={g.title} className="h-full w-full object-cover" />
                    <span className="absolute bottom-2 left-2 rounded bg-blue-950/85 px-2 py-0.5 text-[10px] font-semibold text-white">
                      {g.category}
                    </span>
                    {!g.isActive && (
                      <span className="absolute top-2 right-2 rounded bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white">
                        Hidden
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{g.title}</h3>
                      <p className="mt-1 text-xs text-slate-500">{g.caption}</p>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => setEditingGallery({ ...g })}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-blue-800 hover:bg-blue-100"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleGalleryActive(g)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                      >
                        {g.isActive ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGallery(g.id)}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: MEDIA LIBRARY */}
        {tab === "media" && (
          <div>
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-editorial text-3xl text-slate-950">Cloudflare Photo Library</h2>
                <p className="text-xs text-slate-500 sm:text-sm">
                  Photos uploaded here are stored in Cloudflare D1 with chunked storage &amp; Edge
                  CDN caching ({formatBytes(totalMediaBytes)} total uploaded).
                </p>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-800">
                <Upload className="h-4 w-4" />
                <span>{uploadingPhoto ? "Uploading..." : "Upload Product Photos"}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingPhoto}
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    for (const f of files) {
                      await handleUploadFile(f, () => {});
                    }
                    e.target.value = "";
                  }}
                />
              </label>
            </div>

            {media.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
                <ImageIcon className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm font-bold text-slate-700">No custom uploads yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Upload any product photo here or directly inside the Add/Edit Set and Product
                  forms.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {media.map((m) => (
                  <div
                    key={m.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
                  >
                    <div className="aspect-square bg-slate-100">
                      <img src={m.url} alt={m.filename} className="h-full w-full object-cover" />
                    </div>
                    <div className="p-3">
                      <p className="truncate text-xs font-bold text-slate-800">{m.filename}</p>
                      <p className="mt-0.5 text-[10px] text-slate-400">
                        {formatBytes(m.totalBytes)}
                      </p>
                      <div className="mt-2.5 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(m.url);
                            setCopiedId(m.id);
                            setTimeout(() => setCopiedId(""), 1800);
                          }}
                          className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-blue-50 px-2 py-1.5 text-[11px] font-bold text-blue-800 hover:bg-blue-100"
                        >
                          {copiedId === m.id ? (
                            <>
                              <Check className="h-3 w-3" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" /> Copy URL
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMedia(m.id)}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SITE & SECURITY SETTINGS */}
        {tab === "settings" && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSaveBrand}
              className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-8"
            >
              <div className="border-b border-slate-100 pb-4">
                <h2 className="font-editorial text-3xl text-slate-950">
                  Website &amp; Contact Settings
                </h2>
                <p className="text-xs text-slate-500">
                  Update your phone/WhatsApp number, address, hero copy, and the 4 hero mosaic
                  photos.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Brand Name</label>
                  <input
                    type="text"
                    value={brandForm.name || ""}
                    onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Phone &amp; WhatsApp Number
                  </label>
                  <input
                    type="text"
                    value={brandForm.phoneDisplay || ""}
                    onChange={(e) => setBrandForm({ ...brandForm, phoneDisplay: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Working Hours</label>
                  <input
                    type="text"
                    value={brandForm.hours || ""}
                    onChange={(e) => setBrandForm({ ...brandForm, hours: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Contact Email</label>
                  <input
                    type="email"
                    value={brandForm.email || ""}
                    onChange={(e) => setBrandForm({ ...brandForm, email: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Studio Address</label>
                <textarea
                  rows={2}
                  value={brandForm.address || ""}
                  onChange={(e) => setBrandForm({ ...brandForm, address: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Hero Tagline</label>
                <input
                  type="text"
                  value={brandForm.heroEyebrow || ""}
                  onChange={(e) => setBrandForm({ ...brandForm, heroEyebrow: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Hero Description</label>
                <textarea
                  rows={3}
                  value={brandForm.heroSubheadline || ""}
                  onChange={(e) => setBrandForm({ ...brandForm, heroSubheadline: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Hero Mosaic Photos (4 slots)
                </label>
                <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[0, 1, 2, 3].map((idx) => {
                    const currentUrl = brandForm.heroImages?.[idx] || DEFAULT_BRAND.heroImages[idx];
                    return (
                      <div
                        key={idx}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2"
                      >
                        <img
                          src={currentUrl}
                          alt={`Hero slot ${idx + 1}`}
                          className="aspect-square w-full rounded-lg object-cover"
                        />
                        <label className="mt-2 flex cursor-pointer items-center justify-center gap-1 rounded-lg bg-blue-50 py-1.5 text-[11px] font-bold text-blue-800 hover:bg-blue-100">
                          <Upload className="h-3 w-3" />
                          <span>Replace</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              handleUploadFile(f, (url) => {
                                const next = [...(brandForm.heroImages || DEFAULT_BRAND.heroImages)];
                                next[idx] = url;
                                setBrandForm({ ...brandForm, heroImages: next });
                              });
                            }}
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end border-t border-slate-100 pt-4">
                <button
                  type="submit"
                  className="rounded-xl bg-blue-700 px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-800"
                >
                  Save Site Settings
                </button>
              </div>
            </form>

            {/* Change Admin Password */}
            <form
              onSubmit={handleChangePassword}
              className="h-fit space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-4"
            >
              <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
                <ShieldCheck className="h-5 w-5 text-blue-700" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">Change Admin Password</h3>
                  <p className="text-[11px] text-slate-500">Stored salted &amp; hashed in D1</p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">New Password</label>
                <input
                  type="password"
                  minLength={6}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Confirm Password</label>
                <input
                  type="password"
                  minLength={6}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800"
              >
                Update Password
              </button>
            </form>
          </div>
        )}
      </main>

      {/* ADD / EDIT GIFT SET MODAL */}
      {editingSet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveSet}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-editorial text-2xl text-slate-950">
                {editingSet.id ? `Edit ${editingSet.code}` : "Add New Gift Set"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingSet(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {/* Photo Upload + Preview */}
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Product Box Photo *
                </label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    {editingSet.image ? (
                      <img
                        src={editingSet.image}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        <ImageIcon className="h-8 w-8" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingPhoto ? "Uploading..." : "Upload Photo from Device"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingPhoto}
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleUploadFile(f, (url) =>
                              setEditingSet((prev) => ({ ...prev, image: url }))
                            );
                          }
                        }}
                      />
                    </label>
                    <input
                      type="text"
                      required
                      value={editingSet.image}
                      onChange={(e) => setEditingSet({ ...editingSet, image: e.target.value })}
                      placeholder="Or paste /images/... or /api/media/... URL"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
                    />
                    {media.length > 0 && (
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            setEditingSet({ ...editingSet, image: e.target.value });
                          }
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700"
                      >
                        <option value="">Or pick from Uploaded Photos...</option>
                        {media.map((m) => (
                          <option key={m.id} value={m.url}>
                            {m.filename}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Set Code</label>
                  <input
                    type="text"
                    required
                    value={editingSet.code}
                    onChange={(e) => setEditingSet({ ...editingSet, code: e.target.value })}
                    placeholder="SET 07"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Badge Tag</label>
                  <input
                    type="text"
                    value={editingSet.tag}
                    onChange={(e) => setEditingSet({ ...editingSet, tag: e.target.value })}
                    placeholder="Festive / Onboarding"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Set Name *</label>
                  <input
                    type="text"
                    required
                    value={editingSet.name}
                    onChange={(e) => setEditingSet({ ...editingSet, name: e.target.value })}
                    placeholder="e.g. Executive Coffee Box"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Price / MOQ Note <span className="font-normal text-slate-400">optional</span>
                  </label>
                  <input
                    type="text"
                    value={editingSet.priceHint || ""}
                    onChange={(e) => setEditingSet({ ...editingSet, priceHint: e.target.value })}
                    placeholder="e.g. From ₹950"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Short Description</label>
                <textarea
                  rows={2}
                  value={editingSet.description}
                  onChange={(e) => setEditingSet({ ...editingSet, description: e.target.value })}
                  placeholder="Describe what makes this box special..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Included Items (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={editingSet.itemsText || ""}
                    onChange={(e) => setEditingSet({ ...editingSet, itemsText: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">Sort Order</label>
                  <input
                    type="number"
                    value={editingSet.sortOrder}
                    onChange={(e) =>
                      setEditingSet({ ...editingSet, sortOrder: Number(e.target.value) })
                    }
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  <label className="mt-3 flex items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={editingSet.isActive !== false}
                      onChange={(e) =>
                        setEditingSet({ ...editingSet, isActive: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-slate-300 text-blue-700"
                    />
                    <span>Show on site</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setEditingSet(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploadingPhoto}
                className="rounded-lg bg-blue-700 px-5 py-2 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                Save Gift Set
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ADD / EDIT GALLERY PRODUCT MODAL */}
      {editingGallery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveGallery}
            className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-editorial text-2xl text-slate-950">
                {editingGallery.id ? "Edit Product" : "Add Product to Range"}
              </h3>
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700">Product Photo *</label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="h-28 w-36 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    {editingGallery.image ? (
                      <img
                        src={editingGallery.image}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-400">
                        <ImageIcon className="h-8 w-8" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingPhoto ? "Uploading..." : "Upload Photo from Device"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingPhoto}
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            handleUploadFile(f, (url) =>
                              setEditingGallery((prev) => ({ ...prev, image: url }))
                            );
                          }
                        }}
                      />
                    </label>
                    <input
                      type="text"
                      required
                      value={editingGallery.image}
                      onChange={(e) =>
                        setEditingGallery({ ...editingGallery, image: e.target.value })
                      }
                      placeholder="Or paste /images/... or /api/media/... URL"
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:outline-none"
                    />
                    {media.length > 0 && (
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) {
                            setEditingGallery({ ...editingGallery, image: e.target.value });
                          }
                        }}
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700"
                      >
                        <option value="">Or pick from Uploaded Photos...</option>
                        {media.map((m) => (
                          <option key={m.id} value={m.url}>
                            {m.filename}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={editingGallery.title}
                    onChange={(e) =>
                      setEditingGallery({ ...editingGallery, title: e.target.value })
                    }
                    placeholder="e.g. Royal Blue Executive Kit"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Category (existing or custom)
                  </label>
                  <input
                    type="text"
                    required
                    list="category-suggestions"
                    value={editingGallery.category}
                    onChange={(e) =>
                      setEditingGallery({ ...editingGallery, category: e.target.value })
                    }
                    placeholder="Gift sets / Merchandise / Branding"
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                  <datalist id="category-suggestions">
                    <option value="Gift sets" />
                    <option value="Merchandise" />
                    <option value="Branding" />
                    <option value="Packaging" />
                    <option value="Festive Hampers" />
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Caption</label>
                <textarea
                  rows={2}
                  value={editingGallery.caption}
                  onChange={(e) =>
                    setEditingGallery({ ...editingGallery, caption: e.target.value })
                  }
                  placeholder="Short details about items & branding..."
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="w-32">
                  <label className="block text-xs font-bold text-slate-700">Sort Order</label>
                  <input
                    type="number"
                    value={editingGallery.sortOrder}
                    onChange={(e) =>
                      setEditingGallery({
                        ...editingGallery,
                        sortOrder: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <label className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={editingGallery.isActive !== false}
                    onChange={(e) =>
                      setEditingGallery({ ...editingGallery, isActive: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-blue-700"
                  />
                  <span>Show on live website</span>
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setEditingGallery(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploadingPhoto}
                className="rounded-lg bg-blue-700 px-5 py-2 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
