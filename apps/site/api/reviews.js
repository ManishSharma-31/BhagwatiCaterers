// Vercel function: GET /api/reviews?lang=mr|en|hi
// Asks Google for the business's current rating and reviews, and passes them to the home page.
// - The key stays on the server. Set GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID in Vercel (docs/google-reviews-setup.md).
// - Google returns at most 5 reviews, in Google's own order. We never filter or reorder them.
// - Google does not allow reviews to be stored, so every answer is sent with "no-store".
const FIELDS = 'rating,userRatingCount,googleMapsUri,googleMapsLinks,reviews';
const LANGS = ['mr', 'en', 'hi'];

const reply = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const https = (u) => (typeof u === 'string' && u.startsWith('https://') ? u : '');

/** Keep only what the page shows. Reviews stay in the customer's own words (not Google's translation). */
export function shape(p) {
  return {
    rating: p.rating ?? null,
    count: p.userRatingCount ?? 0,
    allUrl: https(p.googleMapsLinks?.reviewsUri) || https(p.googleMapsUri),
    writeUrl: https(p.googleMapsLinks?.writeAReviewUri),
    reviews: (p.reviews ?? []).map((r) => {
      const t = r.originalText ?? r.text;
      return {
        rating: r.rating ?? 0,
        text: t?.text ?? '',
        lang: t?.languageCode ?? '',
        when: r.relativePublishTimeDescription ?? '',
        name: r.authorAttribution?.displayName ?? '',
        profile: https(r.authorAttribution?.uri),
        photo: https(r.authorAttribution?.photoUri),
        url: https(r.googleMapsUri),
        report: https(r.flagContentUri),
      };
    }),
  };
}

export async function GET(request) {
  // Only our own pages may use this, so that other sites cannot spend the Google quota.
  const from = request.headers.get('sec-fetch-site');
  if (from && from !== 'same-origin') return reply(403, { error: 'forbidden' });

  const key = process.env.GOOGLE_PLACES_API_KEY;
  const place = process.env.GOOGLE_PLACE_ID;
  if (!key || !place) return reply(503, { error: 'not_configured' });

  const asked = new URL(request.url).searchParams.get('lang');
  const lang = LANGS.includes(asked) ? asked : 'mr';
  try {
    const r = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(place)}?languageCode=${lang}`, {
      headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': FIELDS },
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) {
      console.error('Google Places error', r.status);
      return reply(502, { error: 'google_error' });
    }
    return reply(200, shape(await r.json()));
  } catch (e) {
    console.error('Google Places request failed', e?.name);
    return reply(502, { error: 'google_error' });
  }
}
