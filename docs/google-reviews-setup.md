# Connect Google reviews to the home page

The website is ready. Google reviews appear after these steps. Until then the reviews section is hidden.

## What you get
- The home page shows the current Google rating, the number of ratings, and up to 5 reviews. New reviews can appear without any change to the website.
- **Google sends at most 5 reviews and chooses which ones.** A new review is not guaranteed to be one of the five. A "See all reviews" button opens the rest on Google.
- We may not hide bad reviews, edit reviews or store copies. That is Google's rule.

## Step 1. Google Business Profile (free)
1. Go to https://business.google.com and add **Bhagwati Caterers**, or claim it if it is already on Google Maps.
2. Finish Google's verification. Reviews can only be collected on a public profile.

## Step 2. Find the Place ID
Open Google's "Place ID Finder" (https://developers.google.com/maps/documentation/places/web-service/place-id), search for the business and copy the ID. It usually starts with `ChIJ`.
A business that serves customers at their location and hides its address may not appear in the finder.

## Step 3. Make a Google key
1. Open https://console.cloud.google.com, make a project and add a billing account. Google needs a card even for free use.
2. Turn on **Places API (New)**.
3. Create an API key and restrict it to **Places API (New)** only.
4. **Limit the cost.** The first 1,000 review requests each month are free. After that Google's global price is $25 per 1,000 (checked 2026-12-26; India prices are listed separately). To stay free, set the daily quota for Place Details requests to 30. When the limit is reached, the reviews section is simply hidden until the next day.

## Step 4. Put both values in Vercel
In the Vercel project: Settings > Environment Variables. Add these for Production, then redeploy:

| Name | Value |
|---|---|
| `GOOGLE_PLACE_ID` | the ID from Step 2 |
| `GOOGLE_PLACES_API_KEY` | the key from Step 3 |

Never put the key in the code, in a chat or in GitHub.

## Step 5. Check
Open the home page and scroll to the reviews. Real reviews show.
If nothing shows, open Vercel > Logs and look for "Google Places error". 403 usually means the key or its restriction is wrong. 429 means the daily limit is reached.

## How it works
`api/reviews.js` (Vercel function, holds the key) > `src/scripts/google-reviews.ts` (fills the section) > `src/components/GoogleReviews.astro`. The switch is `src/data/google-reviews.ts`. When it is on, the Privacy and Cookie pages add a section about Google automatically.
This needs Vercel. On another host the function must be rebuilt there.
