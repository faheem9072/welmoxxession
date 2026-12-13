import React, { useState } from "react";
import { ArrowRight, MapPin, Phone, MessageSquare, Check, Lock } from "lucide-react";

export default function Footer({ brand, onOpenInfo, onOpenAdmin }) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer>
      {/* Pre-Footer Highlight Strip */}
      <div className="border-y border-blue-100 bg-blue-50/60 py-6">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p className="font-editorial text-2xl text-slate-900">
            Also from <span className="text-blue-800">{brand.name}</span>
          </p>

          <div className="flex flex-wrap gap-3">
            <a
              href="#six-sets"
              className="inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-blue-400 hover:text-blue-800"
            >
              <img
                src="/images/set-04-flask.jpg"
                alt="Corporate Gift Sets"
                className="h-8 w-8 rounded-md object-cover"
              />
              <span>Executive Gift Sets</span>
              <ArrowRight className="h-4 w-4 text-blue-600" />
            </a>

            <a
              href="#gallery"
              className="inline-flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-blue-400 hover:text-blue-800"
            >
              <img
                src="/images/hero-apparel.jpg"
                alt="Branded Merchandise"
                className="h-8 w-8 rounded-md object-cover"
              />
              <span>Branded Merchandise</span>
              <ArrowRight className="h-4 w-4 text-blue-600" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Dark Navy Footer */}
      <div className="bg-[#060F24] pt-14 pb-10 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* About Store */}
            <div className="lg:col-span-4">
              <div className="inline-flex items-center gap-3 rounded-xl bg-white px-3.5 py-2">
                <img
                  src={brand.logo || "/images/welmox-logo.png"}
                  alt="WELMOX International Logo"
                  className="h-8 w-auto object-contain"
                />
                <span className="text-sm font-extrabold text-blue-950">{brand.name}</span>
              </div>

              <h3 className="mt-5 text-[11px] font-bold tracking-[0.16em] text-sky-400 uppercase">
                About Studio
              </h3>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                <strong className="text-white">{brand.name}</strong> ({brand.company}) is a
                corporate and personalized gift box studio crafting branded onboarding kits,
                executive boxes, and merchandise with in-house branding.
              </p>

              <div className="mt-4 space-y-2.5 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                  <span>{brand.address}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-sky-400" />
                  <a href={`tel:${brand.phoneRaw}`} className="font-semibold hover:text-white">
                    {brand.phoneDisplay}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="h-4 w-4 shrink-0 text-sky-400" />
                  <a
                    href={brand.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold hover:text-white"
                  >
                    WhatsApp: {brand.phoneDisplay}
                  </a>
                </div>
              </div>
            </div>

            {/* Know Us */}
            <div className="lg:col-span-2">
              <h3 className="text-[11px] font-bold tracking-[0.16em] text-sky-400 uppercase">
                Know Us
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                <li>
                  <a href="#how-it-works" className="hover:text-white">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#six-sets" className="hover:text-white">
                    Ready Gift Sets
                  </a>
                </li>
                <li>
                  <a href="#gallery" className="hover:text-white">
                    Product Range
                  </a>
                </li>
                <li>
                  <a href="#quote-builder" className="hover:text-white">
                    Request a Quote
                  </a>
                </li>
              </ul>
            </div>

            {/* Further Info */}
            <div className="lg:col-span-2">
              <h3 className="text-[11px] font-bold tracking-[0.16em] text-sky-400 uppercase">
                Further Info
              </h3>
              <ul className="mt-4 space-y-2.5 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfo("branding")}
                    className="text-left hover:text-white"
                  >
                    Branding &amp; Mockups
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfo("shipping")}
                    className="text-left hover:text-white"
                  >
                    Shipping &amp; Dispatch
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfo("privacy")}
                    className="text-left hover:text-white"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenInfo("terms")}
                    className="text-left hover:text-white"
                  >
                    Terms &amp; Conditions
                  </button>
                </li>
                <li>
                  <a
                    href="/admin"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenAdmin();
                    }}
                    className="inline-flex items-center gap-1.5 text-sky-300 hover:text-white"
                  >
                    <Lock className="h-3 w-3" />
                    <span>Admin Panel</span>
                  </a>
                </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div className="lg:col-span-4">
              <h3 className="text-[11px] font-bold tracking-[0.16em] text-sky-400 uppercase">
                Request Full PDF Catalogue
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                Enter your work email for seasonal corporate box lookbooks and custom pricing
                tiers.
              </p>

              <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email..."
                  className="w-full rounded-lg border border-blue-900 bg-[#0C1A3A] px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-500"
                >
                  Send
                </button>
              </form>

              {subscribed && (
                <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-sky-300">
                  <Check className="h-3.5 w-3.5" /> Thanks! We will share the latest lookbook.
                </p>
              )}
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-blue-900/60 pt-6 text-[11px] text-slate-500 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {brand.name} · {brand.company}. All rights reserved.
            </p>
            <p>
              All product concepts feature WELMOX studio branding; custom sets are branded with your
              company logo.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
