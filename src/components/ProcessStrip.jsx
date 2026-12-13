import React from "react";
import { PROCESS_STEPS } from "../data/catalog";

export default function ProcessStrip() {
  return (
    <section
      id="how-it-works"
      className="border-y border-slate-200 bg-white py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-4">
          <h2 className="font-editorial text-2xl text-slate-950 sm:text-3xl">
            You see the options first.
          </h2>
          <p className="text-sm text-slate-500">
            Nothing is ordered or branded until you approve the set and the quotation.
          </p>
        </div>

        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white sm:grid-cols-2 lg:grid-cols-5">
          {PROCESS_STEPS.map((step, index) => (
            <div
              key={step.num}
              className={`flex flex-col justify-between p-5 transition sm:p-6 ${
                index !== PROCESS_STEPS.length - 1
                  ? "border-b border-slate-200 lg:border-r lg:border-b-0"
                  : ""
              } ${
                step.highlight
                  ? "bg-gradient-to-br from-blue-600 to-blue-800 text-white"
                  : "bg-white hover:bg-blue-50/40"
              }`}
            >
              <div>
                <div className="flex items-center gap-2.5">
                  <span
                    className={`font-editorial text-2xl leading-none ${
                      step.highlight ? "text-white" : "text-slate-900"
                    }`}
                  >
                    {step.num}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase ${
                      step.highlight
                        ? "bg-white/20 text-white"
                        : step.actor === "YOU"
                          ? "border border-slate-300 bg-slate-50 text-slate-700"
                          : "bg-blue-950 text-white"
                    }`}
                  >
                    {step.actor}
                  </span>
                </div>

                <h3
                  className={`mt-4 text-sm font-bold ${
                    step.highlight ? "text-white" : "text-slate-900"
                  }`}
                >
                  {step.title}
                </h3>
                <p
                  className={`mt-1.5 text-xs leading-relaxed ${
                    step.highlight ? "text-blue-100" : "text-slate-500"
                  }`}
                >
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
