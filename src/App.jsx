import React, { useCallback, useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProcessStrip from "./components/ProcessStrip";
import SixSets from "./components/SixSets";
import GallerySection from "./components/GallerySection";
import QuoteBuilder from "./components/QuoteBuilder";
import Footer from "./components/Footer";
import InfoModal from "./components/InfoModal";
import AdminPanel from "./components/AdminPanel";
import { BRAND as DEFAULT_BRAND, GALLERY_ITEMS as DEFAULT_GALLERY, SIX_SETS as DEFAULT_SETS } from "./data/catalog";

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [brand, setBrand] = useState(DEFAULT_BRAND);
  const [sets, setSets] = useState(DEFAULT_SETS);
  const [gallery, setGallery] = useState(DEFAULT_GALLERY);

  const [selectedSets, setSelectedSets] = useState([]);
  const [savedItems, setSavedItems] = useState([]);
  const [infoKey, setInfoKey] = useState(null);

  const loadLiveCatalog = useCallback(async () => {
    try {
      const res = await fetch("/api/catalog", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.sets) && data.sets.length > 0) {
        setSets(data.sets);
      }
      if (Array.isArray(data.gallery) && data.gallery.length > 0) {
        setGallery(data.gallery);
      }
      if (data.brand && typeof data.brand === "object") {
        setBrand((prev) => ({ ...prev, ...data.brand }));
      }
    } catch {
      // Fall back silently to static catalog defaults if offline
    }
  }, []);

  useEffect(() => {
    loadLiveCatalog();
  }, [loadLiveCatalog]);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = (nextPath) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
      setPathname(nextPath);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (pathname.startsWith("/admin")) {
    return (
      <AdminPanel
        onBackToSite={() => {
          loadLiveCatalog();
          navigate("/");
        }}
        onCatalogChanged={loadLiveCatalog}
      />
    );
  }

  const toggleSet = (setObj) => {
    setSelectedSets((prev) =>
      prev.some((s) => s.id === setObj.id)
        ? prev.filter((s) => s.id !== setObj.id)
        : [...prev, setObj]
    );
  };

  const toggleItem = (itemObj) => {
    setSavedItems((prev) =>
      prev.some((i) => i.id === itemObj.id)
        ? prev.filter((i) => i.id !== itemObj.id)
        : [...prev, itemObj]
    );
  };

  const totalSelected = selectedSets.length + savedItems.length;

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar brand={brand} selectedCount={totalSelected} />

      <main>
        <Hero brand={brand} setsCount={sets.length} />
        <ProcessStrip />
        <SixSets sets={sets} selectedSets={selectedSets} onToggleSet={toggleSet} />
        <GallerySection items={gallery} savedItems={savedItems} onToggleItem={toggleItem} />
        <QuoteBuilder
          brand={brand}
          selectedSets={selectedSets}
          savedItems={savedItems}
          onRemoveSet={(id) => setSelectedSets((prev) => prev.filter((s) => s.id !== id))}
          onRemoveItem={(id) => setSavedItems((prev) => prev.filter((i) => i.id !== id))}
        />
      </main>

      <Footer
        brand={brand}
        onOpenInfo={setInfoKey}
        onOpenAdmin={() => navigate("/admin")}
      />
      <InfoModal brand={brand} infoKey={infoKey} onClose={() => setInfoKey(null)} />

      {/* Floating WhatsApp Action Button */}
      <a
        href={brand.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed right-5 bottom-5 z-40 inline-flex h-13 w-13 items-center justify-center rounded-full bg-blue-700 text-white shadow-xl shadow-blue-900/30 transition hover:scale-105 hover:bg-blue-800"
      >
        <MessageCircle className="h-6 w-6" />
      </a>
    </div>
  );
}
