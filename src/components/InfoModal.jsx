import React from "react";
import { X } from "lucide-react";
import { BRAND } from "../data/catalog";

const INFO_CONTENT = {
  branding: {
    title: "In-House Branding & Mockups",
    body: `Before any order enters production, ${BRAND.name} sends digital visual mockups with your logo placed on every bottle, diary, pen, apparel piece, and rigid box. We support UV flatbed printing, laser engraving, screen printing, embroidery, and blind debossing.`,
  },
  shipping: {
    title: "Shipping & Dispatch",
    body: `Orders are packed and dispatched from our studio at ${BRAND.address}. We support single-location bulk drops as well as doorstep multi-address courier dispatch across India and abroad.`,
  },
  privacy: {
    title: "Privacy Policy",
    body: `The quote builder on this website prepares your brief directly in your browser and opens WhatsApp when you choose to send it. No personal details are stored in third-party tracking databases on this site.`,
  },
  terms: {
    title: "Terms & Conditions",
    body: `Production begins only after your formal approval of the digital mockup, item specification, and quotation. Delivery timelines depend on order quantity and customization method.`,
  },
};

export default function InfoModal({ infoKey, onClose }) {
  if (!infoKey || !INFO_CONTENT[infoKey]) return null;
  const content = INFO_CONTENT[infoKey];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-editorial text-2xl text-slate-950">{content.title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-600">{content.body}</p>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
