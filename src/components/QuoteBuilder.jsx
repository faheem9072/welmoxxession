import React, { useState } from "react";
import { Clock, MapPin, Phone, MessageSquare, CheckCircle2, Trash2 } from "lucide-react";
import { BRAND } from "../data/catalog";

const OCCASION_CHOICES = [
  "Employee Onboarding",
  "Client Appreciation",
  "Festive / Seasonal",
  "Dealer / Channel Meet",
  "Conference / Event",
  "Leadership / Milestone",
];

const QUANTITY_CHOICES = ["10–25 boxes", "25–50 boxes", "50–100 boxes", "100–250 boxes", "250+ boxes"];

export default function QuoteBuilder({ selectedSets, savedItems, onRemoveSet, onRemoveItem }) {
  const [occasion, setOccasion] = useState("Employee Onboarding");
  const [quantity, setQuantity] = useState("50–100 boxes");
  const [budget, setBudget] = useState("");
  const [neededBy, setNeededBy] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");

  const hasRequired = occasion.trim() && quantity.trim() && name.trim();

  const buildWhatsAppLink = () => {
    const pickedSets = selectedSets.map((s) => `${s.code}: ${s.name}`);
    const pickedGallery = savedItems.map((g) => g.title);
    const allPicked = [...pickedSets, ...pickedGallery];

    const lines = [
      `Hello ${BRAND.name} (${BRAND.company}),`,
      `I would like corporate gift box options:`,
      ``,
      `• Occasion: ${occasion}`,
      `• Quantity: ${quantity}`,
      budget ? `• Budget per box: ${budget}` : null,
      neededBy ? `• Needed by: ${neededBy}` : null,
      `• Name: ${name || "Not provided"}`,
      company ? `• Company: ${company}` : null,
      allPicked.length > 0 ? `• Shortlisted items:\n  - ${allPicked.join("\n  - ")}` : null,
    ].filter(Boolean);

    return `${BRAND.whatsappUrl}?text=${encodeURIComponent(lines.join("\n"))}`;
  };

  return (
    <section
      id="quote-builder"
      className="bg-gradient-to-b from-[#0A1D42] to-[#081736] py-14 text-white sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/20 px-3 py-1 text-[11px] font-bold tracking-wider text-sky-300 uppercase">
            Free Mockup &amp; Quotation
          </span>
          <h2 className="font-editorial mt-3 text-4xl sm:text-5xl">
            Tell us what you need. <em className="italic text-sky-300">We do the rest.</em>
          </h2>
          <p className="mt-2 text-sm text-blue-100/80 sm:text-base">
            Pick your details below and continue straight to WhatsApp. Nothing is ordered until
            you approve the options.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Studio Info Column */}
          <div className="flex flex-col justify-between rounded-2xl border border-blue-800/60 bg-[#0D2452]/70 p-6 lg:col-span-3">
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-sky-300 uppercase">
                  <Clock className="h-4 w-4" />
                  <span>Working Hours</span>
                </div>
                <p className="mt-2 font-editorial text-xl text-white">Monday to Saturday</p>
                <p className="text-sm text-blue-200/80">9:30 AM to 6:00 PM</p>
              </div>

              <div className="border-t border-blue-800/60 pt-5">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-sky-300 uppercase">
                  <MapPin className="h-4 w-4" />
                  <span>Studio Address</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-blue-100">{BRAND.address}</p>
              </div>

              <div className="border-t border-blue-800/60 pt-5">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-sky-300 uppercase">
                  <Phone className="h-4 w-4" />
                  <span>Direct Line</span>
                </div>
                <a
                  href={`tel:${BRAND.phoneRaw}`}
                  className="mt-2 inline-block text-lg font-bold text-white transition hover:text-sky-300"
                >
                  {BRAND.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="mt-8 rounded-xl bg-blue-900/50 p-4 text-xs leading-relaxed text-blue-100/90">
              In-house branding studio for custom WELMOX-grade UV printing, laser engraving and
              bespoke rigid boxes.
            </div>
          </div>

          {/* Middle Form Card */}
          <div className="rounded-2xl bg-white p-6 text-slate-900 shadow-xl sm:p-7 lg:col-span-5">
            <div className="space-y-5">
              {/* Step 1: Occasion */}
              <div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-700 text-[11px] font-bold text-white">
                    1
                  </span>
                  <span>What is it for?</span>
                </label>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {OCCASION_CHOICES.map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => setOccasion(choice)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        occasion === choice
                          ? "bg-blue-700 text-white shadow-sm"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                      }`}
                    >
                      {choice}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 2: Quantity */}
              <div>
                <label className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-700 text-[11px] font-bold text-white">
                    2
                  </span>
                  <span>How many boxes?</span>
                </label>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {QUANTITY_CHOICES.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setQuantity(q)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        quantity === q
                          ? "bg-blue-700 text-white shadow-sm"
                          : "border border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 3 & 4: Budget & Needed By */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="budget-input"
                    className="flex items-center gap-2 text-xs font-bold text-slate-900"
                  >
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-700 text-[11px] font-bold text-white">
                      3
                    </span>
                    <span>
                      Budget / box <span className="font-normal text-slate-400">optional</span>
                    </span>
                  </label>
                  <input
                    id="budget-input"
                    type="text"
                    placeholder="e.g. ₹850 – ₹1,500"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="date-input"
                    className="flex items-center gap-2 text-xs font-bold text-slate-900"
                  >
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-700 text-[11px] font-bold text-white">
                      4
                    </span>
                    <span>Needed by</span>
                  </label>
                  <input
                    id="date-input"
                    type="date"
                    value={neededBy}
                    onChange={(e) => setNeededBy(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              {/* Step 5: Name & Company */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="name-input"
                    className="flex items-center gap-2 text-xs font-bold text-slate-900"
                  >
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-700 text-[11px] font-bold text-white">
                      5
                    </span>
                    <span>Your name</span>
                  </label>
                  <input
                    id="name-input"
                    type="text"
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="company-input"
                    className="flex items-center gap-2 text-xs font-bold text-slate-900"
                  >
                    <span>
                      Company <span className="font-normal text-slate-400">optional</span>
                    </span>
                  </label>
                  <input
                    id="company-input"
                    type="text"
                    placeholder="Company name"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Live Summary & WhatsApp Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50 p-6 text-slate-900 shadow-xl lg:col-span-4">
            <div>
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="font-editorial text-2xl text-slate-950">Your brief summary</h3>
                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                  Live preview
                </span>
              </div>

              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Occasion:</dt>
                  <dd className="font-semibold text-slate-900">{occasion}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-500">Quantity:</dt>
                  <dd className="font-semibold text-slate-900">{quantity}</dd>
                </div>
                {budget && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Budget:</dt>
                    <dd className="font-semibold text-slate-900">{budget}</dd>
                  </div>
                )}
                {neededBy && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Needed by:</dt>
                    <dd className="font-semibold text-slate-900">{neededBy}</dd>
                  </div>
                )}
              </dl>

              {/* Selected Sets & Saved Items */}
              <div className="mt-5 border-t border-slate-200 pt-4">
                <p className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                  Shortlisted boxes ({selectedSets.length + savedItems.length})
                </p>

                {selectedSets.length === 0 && savedItems.length === 0 ? (
                  <p className="mt-2 rounded-lg border border-dashed border-slate-300 bg-white p-3 text-xs text-slate-500">
                    No sets selected yet — click any set or gallery item above to attach it, or
                    continue directly for custom recommendations.
                  </p>
                ) : (
                  <ul className="mt-2.5 max-h-40 space-y-1.5 overflow-y-auto pr-1">
                    {selectedSets.map((s) => (
                      <li
                        key={s.id}
                        className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs shadow-xs"
                      >
                        <span className="font-semibold text-blue-900">
                          {s.code} · {s.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveSet(s.id)}
                          aria-label={`Remove ${s.name}`}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                    {savedItems.map((g) => (
                      <li
                        key={g.id}
                        className="flex items-center justify-between rounded-lg bg-white px-3 py-2 text-xs shadow-xs"
                      >
                        <span className="font-medium text-slate-800">{g.title}</span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(g.id)}
                          aria-label={`Remove ${g.title}`}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="mt-6 border-t border-slate-200 pt-5">
              {!hasRequired && (
                <p className="mb-2.5 text-center text-xs font-medium text-blue-800">
                  Add your name to personalize the WhatsApp brief
                </p>
              )}

              <a
                href={buildWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-700/25 transition hover:bg-blue-800"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Continue on WhatsApp</span>
              </a>

              <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
                <CheckCircle2 className="h-3.5 w-3.5 text-blue-600" />
                <span>Nothing is stored on this site.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
