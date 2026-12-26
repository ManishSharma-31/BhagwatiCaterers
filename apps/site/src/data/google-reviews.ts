// Switch for the Google reviews section. It turns on by itself when the site is built with GOOGLE_PLACE_ID set
// (in Vercel: Settings > Environment Variables, then redeploy). See docs/google-reviews-setup.md.
// While it is off, the home page shows the cards from content/testimonials.ts (hidden if that list is empty).
export const googleReviewsOn = Boolean(process.env.GOOGLE_PLACE_ID);
