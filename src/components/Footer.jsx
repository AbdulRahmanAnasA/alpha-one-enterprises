import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, Package2, MapPin, Phone, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                <Package2 className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <span className="block text-base font-bold text-white">
                  Alpha One Enterprises
                </span>
                <span className="block text-[11px] font-medium uppercase tracking-wider text-emerald-400">
                  Wholesale &amp; Retail Packing Materials
                </span>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              Quality PET bottles, food containers, kraft carry bags, foils &amp;
              disposables for cafes, restaurants, cloud kitchens, and households across India.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Store &amp; Dispatch
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>Industrial Area Phase 2, Bengaluru, Karnataka — 560058</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>+91 98765 01234 (Wholesale &amp; Retail Desk)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>Mon – Sat: 9:00 AM – 8:30 PM IST</span>
              </li>
            </ul>
          </div>

          {/* GST & Highlights */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Pricing &amp; Billing
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-slate-400">
              <li>Automatic wholesale rates when you meet MOQ</li>
              <li>GST Tax Invoices with CGST + SGST split</li>
              <li>Instant UPI &amp; Cash on Delivery options</li>
              <li className="text-xs text-slate-500 pt-1">
                GSTIN: <span className="font-mono">29ABCDE1234F1Z5</span> (Demo)
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar with subtle hidden Staff Lock icon trigger */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Alpha One Enterprises. All rights reserved.</p>

          <div className="flex items-center gap-4">
            <span>Unified Storefront &amp; POS Demo</span>
            <Link
              to="/login"
              title="Staff Login"
              aria-label="Staff Login"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-700 transition hover:bg-slate-800 hover:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-600"
            >
              <Lock className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
