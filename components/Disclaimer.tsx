import Link from 'next/link';
import { Info } from 'lucide-react';
import { CONTACT_EMAIL } from '@/lib/site-config';

export default function Disclaimer({ contextName }: { contextName?: string }) {
  const listLabel = contextName ? `${contextName}'s dry-day list` : 'this list';

  return (
    <aside
      aria-label="How we compile this list"
      className="my-6 rounded-xl border border-neutral-800 bg-neutral-900/50 p-4 text-xs text-neutral-400 leading-relaxed flex items-start gap-3"
    >
      <Info className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
      <p>
        How we compile {listLabel}: entries come from state excise orders, news reports, and prior-year schedules, each marked with its status (see our{' '}
        <Link href="/about" className="text-amber-400 underline hover:text-white">
          About page
        </Link>
        ). Spotted an error in the {contextName ? `${contextName} ` : ''}data?{' '}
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
