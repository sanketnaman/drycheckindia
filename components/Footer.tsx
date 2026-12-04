import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { CONTACT_EMAIL } from '@/lib/site-config';

export default function Footer() {
  return (
    <footer className="w-full border-t border-neutral-800/80 bg-neutral-950 mt-12 pb-12 pt-8 text-neutral-400">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">

        {/* Regulatory Disclaimer */}
        <div className="mb-6 rounded-xl border border-neutral-800/70 bg-neutral-900/30 p-4 text-xs text-neutral-400 flex items-start gap-3">
          <ShieldAlert className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-neutral-200">Disclaimer:</strong> Information is compiled from public sources and may change. DryCheck does not guarantee accuracy, completeness, or timeliness. Please verify with your state excise department before making plans. DryCheck India is an independent public-service website and does not endorse or promote the sale or consumption of alcohol.
          </p>
        </div>

        {/* Navigation & Legal Links */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-neutral-800/60 pt-5 text-xs">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link href="/" className="hover:text-white transition-colors min-h-[44px] flex items-center">
              Home
            </Link>
            <Link href="/states" className="hover:text-white transition-colors min-h-[44px] flex items-center font-medium text-neutral-300">
              All States &amp; UTs
            </Link>
            <Link href="/guides" className="hover:text-white transition-colors min-h-[44px] flex items-center">
              State Guides
            </Link>
            <Link href="/about" className="hover:text-white transition-colors min-h-[44px] flex items-center">
              About &amp; Excise Info
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors min-h-[44px] flex items-center">
              Contact / Corrections
            </Link>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="hover:text-white transition-colors min-h-[44px] flex items-center"
            >
              {CONTACT_EMAIL}
            </a>
            <Link href="/privacy-policy" className="hover:text-white transition-colors min-h-[44px] flex items-center">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors min-h-[44px] flex items-center">
              Terms of Use
            </Link>
            <Link href="/disclaimer" className="hover:text-white transition-colors min-h-[44px] flex items-center">
              Disclaimer
            </Link>
            <Link href="/editorial-policy" className="hover:text-white transition-colors min-h-[44px] flex items-center">
              Editorial Policy
            </Link>
            <Link href="/advertising-disclosure" className="hover:text-white transition-colors min-h-[44px] flex items-center">
              Advertising Disclosure
            </Link>
            <a
              href="https://www.buymeacoffee.com/drycheck"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 hover:text-amber-300 transition-colors font-medium min-h-[36px]"
            >
              <span>☕ Buy me a coffee</span>
            </a>
          </div>

          <div className="flex items-center gap-1.5 text-neutral-400 text-center">
            <span>DryCheck India &bull; Asia/Kolkata (IST)</span>
            <span>&bull;</span>
            <span>&copy; 2026</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
