import { Info } from 'lucide-react';
import { CONTACT_EMAIL } from '@/lib/site-config';

export default function Disclaimer() {
  return (
    <aside
      aria-label="How we compile this list"
      className="my-6 rounded-xl border border-neutral-800 bg-neutral-900/50 p-4 text-xs text-neutral-400 leading-relaxed flex items-start gap-3"
    >
      <Info className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
      <p>
        How we compile this list: dry days are taken from official excise orders where available, and from news reports or the previous year&apos;s schedule where an order has not been published. Each date is labelled with its source type. Orders can change at short notice and we can make mistakes, so please confirm with your local licensed shop or the state excise department before making plans. Spotted an error?{' '}
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="text-amber-400 underline hover:text-white"
        >
          Email us
        </a>{' '}
        and we will correct it.
      </p>
    </aside>
  );
}
