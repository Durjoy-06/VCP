# AI Probate — Landing Page

Single-page landing for an AI-guided probate & estate administration platform.
Shipped in the 60-minute sprint per the strategy + architecture briefs.

## Files

- `index.html` — the landing page (6 sections: Hero → Problem → Solution → Features → Social Proof → CTA + Form + FAQ + Footer)
- `styles.css` — design system: Playfair Display + Inter, navy/off-white/white/near-black palette, 8px spacing, soft radius
- `app.js` — form handler (validates + posts to webhook) and chat stub (Tidio-style FAQ bot)

## Run locally

Open `index.html` directly in a browser, or:

```powershell
cd "c:\Users\shuvo\Downloads\llm\VCP"
python -m http.server 8000
# then visit http://localhost:8000
```

## Wire the lead form to Airtable / Zapier

1. In Zapier, create a Zap with trigger **"Catch Hook"** → copy the webhook URL.
2. In `app.js`, replace the empty string:
   ```js
   const LEAD_WEBHOOK_URL = "https://hooks.zapier.com/hooks/catch/xxxx/yyyy/";
   ```
3. Add a Zap action to push the payload into Airtable (or HubSpot / Sheets / your CRM).
4. Submit a test lead on the page → confirm it lands in your destination.

Until you set the URL, leads are kept in `localStorage` under `ai_probate_leads`
and logged to the browser console — nothing is lost.

## Brand tokens (locked)

| Token | Value |
|---|---|
| Primary | `#1E3A5F` (navy) |
| Background | `#FAF8F4` (warm off-white) |
| Surface | `#FFFFFF` (pure white) |
| Text | `#1A1A1A` (near-black) |
| Accent | `#B08D57` (muted gold — used on "Settled in days" only) |
| Headings | Playfair Display |
| Body | Inter |
| Radius | 8px cards, 6px buttons, 4px inputs |
| Spacing | 8px base scale |

## Section map (top → bottom)

1. **Hero** — split, with timeline preview card on the right
2. **Problem** — 3-card pain grid (months, dollars, family conflict)
3. **How it works** — split, with 3 numbered steps + court-ready filing mock
4. **Features** — 4-card icon grid
5. **Social proof** — 3 stat cards + 2 testimonials + AI vs traditional table
6. **Final CTA + Form** — 6-field lead form (Name, Email, Role, Estate Size, Urgency, State) + FAQ + Footer

## Replace placeholders before launch

- Real product screenshots in the timeline preview + filing mock card
- Real executor testimonial photos (currently text-only)
- Logo / press strip in the trust row of the hero
- Set `LEAD_WEBHOOK_URL` in `app.js` to your Airtable/Zapier endpoint
- Connect custom domain in Puku publish settings
