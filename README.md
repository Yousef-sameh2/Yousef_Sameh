# Yousef Sameh — portfolio site

A static portfolio: one main page plus three working demo projects. Plain HTML, CSS and
JavaScript. No build step, no framework, no dependencies to install.

## Open it

Double-click `index.html`. That is it. It works offline and from a folder on a phone or a
laptop, because the fonts are downloaded into `assets/fonts/`.

If you want a local server (some browsers behave better with one):

```bash
cd portfolio
python3 -m http.server 8000
# then open http://localhost:8000
```

## What is in here

```
portfolio/
├── index.html                 the portfolio page
├── assets/
│   ├── css/style.css          all styles for the portfolio
│   ├── js/main.js             all interactions for the portfolio
│   ├── fonts/                 Bricolage Grotesque, Instrument Sans, Instrument Serif (woff2)
│   └── img/                   the two photo crops used on the page
├── work/
│   ├── aurora/                demo 1: SaaS landing page
│   ├── terrace/               demo 2: restaurant landing page
│   └── hue/                   demo 3: gradient tool (a real little app)
├── screenshots/               desktop + mobile captures of every page
└── README.md
```

### The three demos

| Page | What it is | What actually works |
| --- | --- | --- |
| `work/aurora/index.html` | Dark SaaS landing page | Monthly/yearly pricing toggle, count-up stats, accessible FAQ accordion, sticky nav |
| `work/terrace/index.html` | Warm restaurant landing page | Menu tabs (Breakfast/Lunch/Dinner), reservation form with live validation and a confirmation message |
| `work/hue/index.html` | Gradient tool | Angle slider, add/remove colour stops, 6 presets, shuffle, copy the CSS, save palettes to the browser |

They are labelled on the portfolio as **sample builds, not paid client work**. Keep that
wording until they are replaced with real client projects.

## Change the content

Everything is plain HTML, so search for the text you want to change.

- **Name, hero, about text** — `index.html`, the `<section class="hero">` and `<section id="about">`.
- **Skills** — `index.html`, the `.skill-grid` block. Each card is one `<article class="skill-card">`.
- **Stats under the hero** — `index.html`, `.hero-stats`. The `data-count="400"` attribute is the
  number the counter animates to; update it when your Codeforces numbers change.
- **Photo** — `assets/img/yousef-circle.jpg` is the round portrait in the hero (square, 488×488);
  `assets/img/yousef-avatar.jpg` is the circle in the about section (392×392). To swap in a new
  photo, replace both files with square crops at similar sizes and keep the same filenames. The
  hero crop is tight on purpose so the shirt and lanyard are out of frame.
- **Education and contest** — `index.html`: the hero paragraph, the about paragraphs and the
  `.facts` list say *Faculty of Computers and Artificial Intelligence, Cairo University, second
  year* and *ECPC*. Keep the year current.
- **Projects** — `index.html`, `.work-grid`. Each card links to a folder in `work/`. To add a real
  project later, copy one `<article class="work-card">` block, change the title, the description,
  the tags and the link.
- **Contact details** — `index.html`, `<section id="contact">`:
  - phone `01550770150` (link `tel:+201550770150`)
  - WhatsApp `https://wa.me/201550770150`
  - email `samehy784@gmail.com`
  - Instagram `https://www.instagram.com/loyal_yousef0/`
  - Facebook `https://www.facebook.com/profile.php?id=61594351886620`

  If you change the phone number, change it in three places: the visible text, the `tel:` link,
  and the `data-copy` attribute on the copy button.

## Change the colours

Open `assets/css/style.css` and edit the variables at the top. Nothing else needs to move.

```css
:root {
  --paper: #f5f0e6;   /* page background   */
  --ink:   #15120e;   /* text and borders  */
  --flame: #ff4d1c;   /* main accent       */
  --mint:  #0fb89b;   /* secondary accent  */
  --sun:   #ffc94d;   /* highlight block   */
}
```

Each demo has its own variables at the top of its `style.css` too, so you can re-skin one page
without touching the others:

- `work/aurora/style.css` → `--violet`, `--mint`, `--bg`
- `work/terrace/style.css` → `--olive`, `--clay`, `--cream`
- `work/hue/style.css` → `--accent`, `--bg`, `--panel`

## What is a placeholder right now

- The **400+ submissions** stat is approximate, and there is no Codeforces rating on the page.
  Put the real numbers in from your profile when you want them: `data-count="400"` in
  `index.html` drives the counter.
- The three demos are **sample work**, clearly labelled as such on the page.
- The reservation form on the restaurant demo **validates but sends nothing**. There is no backend.
  If you want it to actually send, point it at a form service (Formspree, Netlify Forms) or your
  own endpoint, and change the `submit` handler in `work/terrace/app.js`.
- The Instagram and Facebook links are live and point at your profiles; the copy around them is generic.
- Everything on the site is **front-end only**. Nothing here talks to a server, a database or an
  API, so keep it that way in the copy unless you add a real backend.

## Host it (free options)

The site is static, so any of these work without a build step:

1. **GitHub Pages** — create a repo, upload the contents of this folder, then Settings → Pages →
   deploy from the `main` branch, root folder. Your site appears at
   `https://<username>.github.io/<repo>/`.
2. **Netlify Drop** — go to `app.netlify.com/drop` and drag this folder in. You get a live URL in
   seconds, and you can attach a custom domain later.
3. **Vercel / Cloudflare Pages** — import the folder, choose "static", no build command, output
   directory `/`.

Before you publish, check that `index.html` opens from the deployed URL (not just locally), because
file paths are relative (`assets/...`, `work/...`) and folder names are case-sensitive on servers.

## Notes on quality

- Responsive from 360px up to 1440px, tested at 360 / 390 / 768 / 1024 / 1440.
- Motion respects `prefers-reduced-motion`: the entrance animations, marquee and reveals switch off.
- Every interactive element is keyboard reachable, and the demos use real semantics
  (`<details>` for the FAQ, `role="tablist"` for the menu tabs, `<label>` for every form field).
- No tracking, no analytics, no external requests: fonts are local, so the page makes zero network
  calls after it loads.
- Total weight of the portfolio page including fonts and photos: roughly 400 KB.

## Fonts

Bricolage Grotesque, Instrument Sans and Instrument Serif are from Google Fonts and are licensed
under the SIL Open Font License, so they are free to use on your own site.
