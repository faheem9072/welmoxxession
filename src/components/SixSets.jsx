import React from "react";
import { Check, Plus, Sparkles } from "lucide-react";
import { OCCASIONS } from "../data/catalog";

export default function SixSets({ sets, selectedSets, onToggleSet }) {
  return (
    <section id="six-sets" className="bg-[#0A1D42] text-white">
      {/* Occasion Marquee Strip */}
      <div className="overflow-hidden border-b border-blue-900/70 bg-[#071533] py-3">
        <div className="animate-marquee flex items-center gap-8 text-xs font-medium tracking-wide text-blue-200/80">
          {[...OCCASIONS, ...OCCASIONS].map((item, idx) => (
            <span key={idx} className="inline-flex items-center gap-8 whitespace-nowrap">
              <span>{item}</span>
              <span className="h-1 w-1 rounded-full bg-blue-400" />
            </span>
          ))}
        </div>
      </div>

      {/* Main Sets Container */}
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-editorial text-4xl leading-tight sm:text-5xl">
              {sets.length === 6 ? "Six sets" : `${sets.length} sets`}, ready for your{" "}
              <em className="italic text-sky-300">logo.</em>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-blue-100/80 sm:text-base">
              A starting point, not a catalogue. Any set can be changed, extended or rebuilt
              around your budget.
            </p>
          </div>

          <a
            href="#quote-builder"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition hover:bg-blue-400"
          >
            <Sparkles className="h-4 w-4" />
            <span>Ask about a set</span>
          </a>
        </div>

        {/* Dynamic Sets Grid */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {sets.map((set) => {
            const isSelected = selectedSets.some((s) => s.id === set.id);
            return (
              <div
                key={set.id}
                onClick={() => onToggleSet(set)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onToggleSet(set);
                  }
                }}
                className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl bg-white text-slate-900 shadow-lg transition duration-200 hover:-translate-y-1 ${
                  isSelected ? "ring-3 ring-sky-400" : "hover:ring-2 hover:ring-blue-400/70"
                }`}
              >
                <div className="relative aspect-square overflow-hidden bg-slate-100">
                  <img
                    src={set.image}
                    alt={`${set.name} - WELMOX corporate gift box`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-bold tracking-wide text-blue-800 shadow-sm backdrop-blur-sm">
                    {set.tag}
                  </span>
                  {set.priceHint && (
                    <span className="absolute right-2.5 bottom-2.5 rounded-md bg-blue-950/85 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-sm">
                      {set.priceHint}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <span className="text-[10px] font-bold tracking-[0.14em] text-blue-700 uppercase">
                      {set.code}
                    </span>
                    <h3 className="font-editorial mt-1 text-xl leading-snug text-slate-950">
                      {set.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {set.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-[11px] font-medium text-slate-400">
                      {set.items?.length || 0} items
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                        isSelected
                          ? "bg-blue-700 text-white"
                          : "bg-blue-50 text-blue-700 group-hover:bg-blue-700 group-hover:text-white"
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3 w-3" /> Selected
                        </>
                      ) : (
                        <>
                          <Plus className="h-3 w-3" /> Select
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
