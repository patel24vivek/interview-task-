import Link from "next/link";
import { Briefcase } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <Link href="/" className="flex items-center gap-2 text-slate-900">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Briefcase className="h-4 w-4" />
              </span>
              <span className="text-base font-bold tracking-tight">
                Biz<span className="text-indigo-600">Folio</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-600">
              A curated business portfolio showcase helping customers discover
              verified agencies, services, and recent project deliveries.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">Pages</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/" className="hover:text-indigo-600">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/portfolios" className="hover:text-indigo-600">
                  Businesses &amp; Projects
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-indigo-600">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-indigo-600">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-indigo-600">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Platform Features
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>Date-wise sorting (Newest &amp; Oldest)</li>
              <li>Flexible pagination (10, 25, or 50 per page)</li>
              <li>Category &amp; keyword portfolio search</li>
              <li>Customer, Business Person &amp; Admin ready</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>&copy; 2026 BizFolio. Built with Next.js.</p>
          <p>Customer Showcase &bull; Business Portfolio Platform</p>
        </div>
      </div>
    </footer>
  );
}
