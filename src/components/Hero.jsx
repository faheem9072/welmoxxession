import React from "react";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section id="top" className="bg-white pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-0.5 w-8 rounded-full bg-blue-600" />
              <span className="text-[11px] font-bold tracking-[0.16em] text-blue-800 uppercase">
                Corporate Gift Boxes &amp; Branded Merchandise
              </span>
            </div>

            <h1 className="font-editorial text-5xl leading-[1.03] tracking-tight text-slate-950 sm:text-6xl lg:text-[4.25rem]">
              Tell us who it is for. We send back{" "}
              <em className="blue-highlight italic text-blue-900">gift options.</em>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Gift sets and branded merchandise for teams, clients, dealers and event guests.
              Chosen to be used, branded with your logo, and packed for each recipient.
            </p>

            {/* Primary CTA Row */}
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a
                href="#quote-builder"
                className="inline-flex items-center gap-2.5 rounded-lg bg-blue-700 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-700/20 transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
              >
                <span className="h-2.5 w-2.5 rounded-[2px] bg-sky-300" />
                <span>Get gift options</span>
              </a>

              <a
                href="#gallery"
                className="border-b-2 border-blue-700 pb-0.5 text-sm font-semibold text-slate-900 transition hover:border-blue-500 hover:text-blue-700"
              >
                See the range
              </a>
            </div>

            {/* Divider + 3 Trust Pillars */}
            <div className="mt-10 border-t border-slate-200 pt-7">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <div>
                  <h2 className="font-editorial text-xl text-slate-950">No minimum order</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    One executive box or a bulk rollout
                  </p>
                </div>
                <div>
                  <h2 className="font-editorial text-xl text-slate-950">Branded in-house</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Laser, UV &amp; embossed WELMOX quality
                  </p>
                </div>
                <div>
                  <h2 className="font-editorial text-xl text-slate-950">India and abroad</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Delivered from our Kozhikode hub
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Bento Photo Mosaic (Matching Reference Model, Blue Accent) */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-3 sm:gap-3.5">
              {/* Tall Left Image */}
              <div className="col-span-5 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 shadow-sm">
                <img
                  src="/images/hero-box.jpg"
                  alt="WELMOX curated corporate welcome box with steel bottle, notebook and pen"
                  className="h-full min-h-[300px] w-full object-cover transition duration-500 hover:scale-105 sm:min-h-[420px]"
                />
              </div>

              {/* Middle Column (2 Stacked Squares) */}
              <div className="col-span-4 flex flex-col gap-3 sm:gap-3.5">
                <div className="flex-1 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 shadow-sm">
                  <img
                    src="/images/hero-executive.jpg"
                    alt="WELMOX executive dark walnut gift box"
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>
                <div className="flex-1 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 shadow-sm">
                  <img
                    src="/images/hero-apparel.jpg"
                    alt="WELMOX branded polo shirt, cap and canvas tote"
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>
              </div>

              {/* Right Column (Tumbler + Blue Stat Card replacing Yellow) */}
              <div className="col-span-3 flex flex-col gap-3 sm:gap-3.5">
                <div className="flex-[1.35] overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 shadow-sm">
                  <img
                    src="/images/hero-tumbler.jpg"
                    alt="WELMOX laser-engraved insulated tumbler and steel flask"
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>

                {/* Blue Stat Card */}
                <a
                  href="#six-sets"
                  className="group flex flex-1 flex-col justify-between rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 p-3.5 text-white shadow-md shadow-blue-700/20 transition hover:-translate-y-0.5 hover:shadow-lg sm:p-4"
                >
                  <span className="font-editorial text-4xl leading-none font-normal sm:text-5xl">
                    6
                  </span>
                  <div className="mt-2">
                    <p className="text-[11px] leading-snug font-medium text-blue-50 sm:text-xs">
                      ready sets to start from, or one built around your budget.
                    </p>
                    <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-sky-200 transition group-hover:translate-x-1">
                      Explore <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
