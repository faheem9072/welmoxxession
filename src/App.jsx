import React, { useState } from "react";
import { MessageCircle } from "lucide-react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import ProcessStrip from "./components/ProcessStrip";
import SixSets from "./components/SixSets";
import GallerySection from "./components/GallerySection";
import QuoteBuilder from "./components/QuoteBuilder";
import Footer from "./components/Footer";
import InfoModal from "./components/InfoModal";
import { BRAND } from "./data/catalog";

export default function App() {
  const [selectedSets, setSelectedSets] = useState([]);
  const [savedItems, setSavedItems] = useState([]);
  const [infoKey, setInfoKey] = useState(null);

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
      <Navbar selectedCount={totalSelected} />

      <main>
        <Hero />
        <ProcessStrip />
        <SixSets selectedSets={selectedSets} onToggleSet={toggleSet} />
        <GallerySection savedItems={savedItems} onToggleItem={toggleItem} />
        <QuoteBuilder
          selectedSets={selectedSets}
          savedItems={savedItems}
          onRemoveSet={(id) => setSelectedSets((prev) => prev.filter((s) => s.id !== id))}
          onRemoveItem={(id) => setSavedItems((prev) => prev.filter((i) => i.id !== id))}
        />
      </main>

      <Footer onOpenInfo={setInfoKey} />
      <InfoModal infoKey={infoKey} onClose={() => setInfoKey(null)} />

      {/* Floating WhatsApp Action Button */}
      <a
        href={BRAND.whatsappUrl}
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
