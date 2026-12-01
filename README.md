# Emergency Dentist Birmingham AL — multi-page site

Static rebuild of https://emergencydentistbirminghamal.com/ using its own content, styled after the
look of the Klaas dentist Webflow template (warm linen + deep navy palette, Gilda Display serif headings,
Inter body text, square letter-spaced buttons, image colour-wipe reveals, fade-up on scroll).

Built with **Tailwind CSS v4** (CLI build, no CDN).

## Pages

| File            | Live page        |
|-----------------|------------------|
| `index.html`    | Home             |
| `about.html`    | About us         |
| `services.html` | Services         |
| `contact.html`  | Contact          |

## Files

```
index.html, about.html, services.html, contact.html
src/input.css          Tailwind v4 entry: @theme tokens (colours, fonts, easing) + components
assets/css/style.css   compiled output (generated — do not edit by hand)
assets/js/main.js      menu, sticky header, reveals, hero slider, counters, FAQ, contact form
assets/images/         logo + photos (live site photos and template stock photos)
```

## Develop

```bash
npm install
npm run dev     # watch src/input.css + HTML and rebuild assets/css/style.css
npm run build   # minified production build
```

Open any `.html` file in a browser (or serve the folder, e.g. `npx serve .`).
Always run `npm run build` after changing classes in the HTML, so the new classes end up in `style.css`.

### Design tokens (`src/input.css`)

| Token            | Value     | Use                     |
|------------------|-----------|-------------------------|
| `navy`           | `#03192c` | dark sections, header   |
| `ink`            | `#02101d` | footer                  |
| `brown`          | `#382e27` | body text               |
| `dim` / `grey`   | `#68574b` / `#927e70` | secondary text, solid buttons |
| `tan` / `tan-2`  | `#b69f8f` / `#c9b4a7` | accents, borders |
| `linen*`         | `#e4d9d1`, `#ebe3de`, `#faf7f5` | light sections |
| `ivory`, `honeydew`, `azure` | pastel card backgrounds |
| `font-serif`     | Gilda Display | headings |
| `font-sans`      | Inter     | body |
| `ease-klaas`     | `cubic-bezier(.075,.82,.165,1)` | letter-spacing / hover motion |

### Shared header & footer

The header, mobile menu, footer and the "Don't worry" call band are the same on every page.
If you change one, copy the change into all four HTML files. The current nav link is highlighted
automatically by `main.js` (via `data-nav`).

## Before going live

- [ ] The contact form has no backend. It opens the visitor's email app (`mailto:`) with the message filled in. Connect it to Formspree, a CRM or similar if you need real submissions.
- [ ] The live site's testimonials (Brad Wilson, Trixie Payton…) are theme placeholder text, and its statistics show placeholder digits. Neither was used. Add real Google reviews if available.
- [ ] Left out on purpose because they can't be verified: "rated best dentist in Birmingham AL 10 times in a row by the Dental Association of Alabama" and "treated … 10x over". Add them back only with proof.
- [ ] Photos other than the logo and the three live-site photos (`clinic-care.jpg`, `dental-emergency.jpg`, `contact-dentist.jpg`) come from the Klaas template demo (Pexels/Unsplash stock). Confirm you are allowed to use them, or replace them with your own photos.
- [ ] Confirm whether this is one clinic or a referral network: the FAQ says there is "a dentist nearby nationwide".
- [ ] Update `og:image` to absolute URLs once the site has its final domain.
