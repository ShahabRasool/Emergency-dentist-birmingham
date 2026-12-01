# Emergency Dentist Birmingham AL — Homepage Concept

Homepage redesign concept for https://emergencydentistbirminghamal.com/ (outreach preview).

- **Direction:** Bold Swiss Modern
- **Palette:** off-white `#f4f4f0`, ink `#111111`, signal red `#ff3b30` (small red text uses AA-safe `#d1001f`)
- **Fonts:** Archivo (headings/body) + Archivo Narrow (labels, nav, numbers), loaded from Google Fonts without blocking the page
- **Header:** full-width bar with a black 24/7 strip. It hides when you scroll down and comes back when you scroll up, and the nav underlines the section you are in.

## Files

```
index.html            semantic markup, Tailwind utility classes only (no <style>, no custom CSS)
assets/js/main.js     all behaviour (Web Animations API, transform/opacity only)
README.md
```

Tailwind is loaded from the pinned CDN build:
`https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.1.11`.
There is no build step, no package.json, no node_modules and no tailwind.config.

## Run it

Option 1: double-click `index.html` to open it in any modern browser. You need an internet connection for Tailwind, the fonts and the images.

Option 2: use a local server (recommended, so that the `tel:` links, the map and the JS work the same way they will in production):

```bash
cd edb-concept
python3 -m http.server 8080
# open http://localhost:8080
```

Other ways to run a local server: `npx serve .`, or `ddev` / any Apache/Nginx docroot.

## What's on the page

1. **Hero:** headline letters rise in one by one, a single image is revealed by a red wipe and drifts slightly on scroll, a live Central-Time tile shows "Open now", plus a call tile and quick-book chips. Each chip shows a short note taken from the live site, and "Continue" pre-fills the booking form.
2. **Dual marquee:** two strips running in opposite directions. They speed up while you scroll and pause when off-screen.
3. **01 How it works:** three steps with a connecting line that draws in, a statement whose words light up as you scroll, and count-up figures (24 / 7 / 365, all stated on the live site).
4. **Around the clock:** the slider. It has a numbered index list, progress bars, arrows, pause, swipe and keyboard support, and an "n of N" counter.
5. **02 Services:** a bento grid with a hover spotlight, plus a numbered list of the 12 common emergencies.
6. **Emergency band:** a big call card with a phone-number marquee.
7. **Google reviews slider:** compact cards. Long reviews are clamped with a "Read full review" button, and there are "n of N" labels. **These are empty slots for now.**
8. **03 FAQ:** the 6 questions from the live site, with animated answers.
9. **Booking form:** floating labels, service chips, date and time fields, validation, a 3-step tracker and a success animation. **This is a preview only. Nothing is sent.**
10. **04 Contact:** address, directions link, phone, emails, a 24/7 hours list with today highlighted, and a Google map.
11. **Footer:** a giant tap-to-call number, then 4 columns: logo, contact, hours and quick links.

The page respects `prefers-reduced-motion`. Infinite animations pause when off-screen. Sections below the fold use `content-visibility:auto`. Mobile works from 360px up, and the mobile menu has exactly one Book button and one Call button, styled differently.

## Before going live: checklist

- [ ] **Booking form is preview only.** Connect it to a real endpoint (Drupal Webform, Formspree, CRM, etc.) and remove the "preview only" text. Add spam protection and a privacy note.
- [ ] **Reviews are placeholders.** The live site has no verifiable Google reviews; its theme testimonials (Brad Wilson, Trixie Payton, etc.) are generic filler and were NOT used. Add real Google reviews (name, rating, text, date), or embed them through the Google Places API or a widget.
- [ ] **Host the images yourself.** The logo and photos are hotlinked from `emergencydentistbirminghamal.com/wp-content/uploads/...`. Download them, convert them to WebP/AVIF, add `srcset`, and update the paths. Replace the empty alt text on the originals with the alt text written here.
- [ ] **No doctors are named on the live site**, so there is no doctor section. Add real dentist names, photos and credentials if the client provides them.
- [ ] **Clarify the business model.** The live FAQ says the service "connects" callers to the nearest office, has a dentist "nearby nationwide", and can't confirm insurance or Medicaid. Confirm whether this is one clinic or a referral network, and adjust the `Dentist` JSON-LD type (it might be better as `MedicalBusiness`) and the copy to match.
- [ ] **Hours and address mismatch.** The homepage says "24/7" and the About page says "24 hours a day, 365 days a year". The address (1616 Montclair Rd, Birmingham, AL 35210) appears only on the homepage. Verify both with the owner and against the Google Business Profile.
- [ ] **Unverified claims were left out on purpose:** the "best dentist in Birmingham AL 10 times in a row by the Dental Association of Alabama" award, the "treated 10x over" line, and the placeholder statistics (client satisfaction %, etc.). Only add them back with proof.
- [ ] **Social links:** none are on the live site. Add them to the footer if they exist.
- [ ] **Brand colours:** the logo could not be inspected (the image host was blocked from the build sandbox). Check that it sits well on the white tile and against the red accent.
- [ ] The live Contact link uses `http://`. Make sure the whole site is served over HTTPS with redirects.
- [ ] For production, replace the Tailwind browser CDN with a compiled CSS build (or Drupal theme integration) for performance.
- [ ] Update the canonical URL, the `og:image` (ideally 1200×630) and the meta description if the copy changes.
- [ ] Test the `tel:` links on real phones, and check the map embed and the time-zone badge (America/Chicago).
- [ ] **Text adapted from the live site:** headings, taglines, services, FAQ and contact details come from the live site (the paragraphs are lightly rewritten to fit the layout). Re-check the wording with the owner.

## Editing tips

- **Hours:** change the `HOURS` object in `assets/js/main.js` (minutes from midnight per weekday, where 0 = Sunday) and the hours list in `#contact`.
- **Slider autoplay:** change `data-autoplay="5500"` on `[data-slider]` and `data-autoplay="7000"` on `[data-reviews]`.
- **Triage notes:** edit the `NOTES` object in `main.js`.
