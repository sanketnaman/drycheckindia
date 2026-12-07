import { MetadataRoute } from 'next';
import {
  getAllStates,
  dateToSlug,
  slugToDate,
  isDatePageIndexable,
} from '@/lib/dryday';
import { getPublicEntries } from '@/lib/public-drydays';
import { getPublishedGuides, isPastEventGuide } from '@/lib/guides';

const SITE_URL = 'https://drycheck.in';

// Render dynamically so /dry-days/<date> indexability and past-event guides stay accurate without KV writes
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL },
    { url: `${SITE_URL}/states` },
    { url: `${SITE_URL}/guides` },
    { url: `${SITE_URL}/about` },
    { url: `${SITE_URL}/contact` },
    { url: `${SITE_URL}/privacy-policy` },
    { url: `${SITE_URL}/terms` },
    { url: `${SITE_URL}/disclaimer` },
    { url: `${SITE_URL}/editorial-policy` },
    { url: `${SITE_URL}/advertising-disclosure` },
  ];

  // Published State & UT Guides with genuine editorial update dates (excluding past-event guides)
  const publishedGuides = getPublishedGuides().filter((g) => !isPastEventGuide(g.slug));
  const guideRoutes: MetadataRoute.Sitemap = publishedGuides.map((guide) => {
    const parsed = Date.parse(guide.lastUpdatedDate);
    return {
      url: `${SITE_URL}/guides/${guide.slug}`,
      ...(!Number.isNaN(parsed)
        ? { lastModified: new Date(parsed).toISOString() }
        : {}),
    };
  });

  // State routes: lastModified sourced from each state's lastVerified date
  const states = getAllStates();
  const stateRoutes: MetadataRoute.Sitemap = states.map((state) => {
    const parsed = state.lastVerified ? Date.parse(state.lastVerified) : NaN;
    return {
      url: `${SITE_URL}/india/${state.slug}`,
      ...(!Number.isNaN(parsed)
        ? { lastModified: new Date(parsed).toISOString() }
        : {}),
    };
  });

  // Date routes: include only dates matching the shared indexability rule.
  // The freshest state verification date doubles as each date page's lastModified,
  // because these pages are generated from those same verified records.
  const entries = await getPublicEntries();
  const dateSlugs = Array.from(new Set(entries.map((entry) => dateToSlug(entry.date))));

  const freshestVerification = states.reduce((latest, state) => {
    const parsed = state.lastVerified ? Date.parse(state.lastVerified) : NaN;
    return !Number.isNaN(parsed) && parsed > latest ? parsed : latest;
  }, 0);
  const dateLastModified = freshestVerification
    ? new Date(freshestVerification).toISOString()
    : undefined;

  const dateRoutes: MetadataRoute.Sitemap = dateSlugs
    .filter((dateSlug) => {
      const dateStr = slugToDate(dateSlug);
      return dateStr ? isDatePageIndexable(dateStr) : false;
    })
    .map((dateSlug) => ({
      url: `${SITE_URL}/dry-days/${dateSlug}`,
      ...(dateLastModified ? { lastModified: dateLastModified } : {}),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));

  return [...staticRoutes, ...guideRoutes, ...stateRoutes, ...dateRoutes];
}
