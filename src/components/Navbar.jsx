import React, { useState } from "react";
import { Menu, X, Phone, Sparkles } from "lucide-react";
import { BRAND } from "../data/catalog";

export default function Navbar({ selectedCount }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Brand Logo & Name */}
        <div className="flex items-center gap-3 sm:gap-4">
          <a
            href="#top"
            className="flex items-center gap-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <img
              src={BRAND.logo}
              alt="WELMOX International Logo"
              className="h-10 w-auto object-contain sm:h-11"
            />
            <div className="hidden h-7 w-px bg-slate-200 sm:block" />
            <div className="flex flex-col">
              <span className="text-sm font-extrabold tracking-tight text-blue-950 sm:text-base">
                {BRAND.name}
              </span>
              <span className="hidden text-[11px] font-medium text-slate-500 md:block">
                {BRAND.tagline}
              </span>
            </div>
          </a>
        </div>

        {/* Right: Navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          <a
            href="#how-it-works"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-800"
          >
            How it works
          </a>
          <a
            href="#six-sets"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-800"
          >
            Gift sets
          </a>
          <a
            href="#gallery"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-800"
          >
            Range
          </a>
          <a
            href={`tel:${BRAND.phoneRaw}`}
            className="ml-1 inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-blue-800 transition hover:bg-blue-50"
          >
            <Phone className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{BRAND.phoneDisplay}</span>
          </a>
          <a
            href="#quote-builder"
            className="ml-2 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 transition hover:bg-blue-800"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Corporate boxes</span>
            {selectedCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-blue-800">
                {selectedCount}
              </span>
            )}
          </a>
        </nav>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          <a
            href="#quote-builder"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm"
          >
            <span>Get options</span>
            {selectedCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-blue-800">
                {selectedCount}
              </span>
            )}
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            <a
              href="#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-blue-50"
            >
              How it works
            </a>
            <a
              href="#six-sets"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-blue-50"
            >
              Six ready sets
            </a>
            <a
              href="#gallery"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-blue-50"
            >
              Browse range
            </a>
            <a
              href={`tel:${BRAND.phoneRaw}`}
              className="mt-1 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-800"
            >
              <Phone className="h-4 w-4" />
              {BRAND.phoneDisplay}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
