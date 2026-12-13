import React from "react";
import { ArrowRight } from "lucide-react";

export default function Hero({ brand, setsCount }) {
  const heroImgs = brand.heroImages?.length >= 4
    ? brand.heroImages
    : [
        "/images/hero-box.jpg",
        "/images/hero-executive.jpg",
        "/images/hero-apparel.jpg",
        "/images/hero-tumbler.jpg",
      ];

  return (
    <section id="top" className="bg-white pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-0.5 w-8 rounded-full bg-blue-600" />
              <span className="text-[11px] font-bold tracking-[0.16em] text-blue-800 uppercase">
                {brand.heroEyebrow || "Corporate Gift Boxes & Branded Merchandise"}
              </span>
            </div>

            <h1 className="font-editorial text-5xl leading-[1.03] tracking-tight text-slate-950 sm:text-6xl lg:text-[4.25rem]">
              Tell us who it is for. We send back{" "}
              <em className="blue-highlight italic text-blue-900">gift options.</em>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              {brand.heroSubheadline ||
                "Gift sets and branded merchandise for teams, clients, dealers and event guests. Chosen to be used, branded with your logo, and packed for each recipient."}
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

          {/* Right Bento Photo Mosaic */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-3 sm:gap-3.5">
              {/* Tall Left Image */}
              <div className="col-span-5 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 shadow-sm">
                <img
                  src={heroImgs[0]}
                  alt="WELMOX curated corporate welcome box"
                  className="h-full min-h-[300px] w-full object-cover transition duration-500 hover:scale-105 sm:min-h-[420px]"
                />
              </div>

              {/* Middle Column */}
              <div className="col-span-4 flex flex-col gap-3 sm:gap-3.5">
                <div className="flex-1 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 shadow-sm">
                  <img
                    src={heroImgs[1]}
                    alt="WELMOX executive corporate gift box"
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>
                <div className="flex-1 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 shadow-sm">
                  <img
                    src={heroImgs[2]}
                    alt="WELMOX branded merchandise"
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="col-span-3 flex flex-col gap-3 sm:gap-3.5">
                <div className="flex-[1.35] overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50 shadow-sm">
                  <img
                    src={heroImgs[3]}
                    alt="WELMOX laser-engraved tumbler and steel flask"
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>

                {/* Blue Stat Card */}
                <a
                  href="#six-sets"
                  className="group flex flex-1 flex-col justify-between rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 p-3.5 text-white shadow-md shadow-blue-700/20 transition hover:-translate-y-0.5 hover:shadow-lg sm:p-4"
                >
                  <span className="font-editorial text-4xl leading-none font-normal sm:text-5xl">
                    {setsCount}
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
