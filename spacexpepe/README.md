# SpaceX Pepe ($SEPE)

Static one-page meme-coin site for **spacexpepe.fun**. No build step: Vercel serves `index.html` directly (`vercel.json`).

- Vercel project root directory: `spacexpepe`
- Domain: `spacexpepe.fun`

## Edit the page

All copy links live in `index.html`:

| What | Where |
| --- | --- |
| Contract address | Text inside `#contract-address`. It is the only copy of the address. Placeholder: `CA: Coming soon`. The copy button copies that text. |
| Buy | `href` on every `a.buy-link` (nav and hero) |
| Chart | `href` on `a.chart-link` |
| X | `href` on `a.social-x` |
| Telegram | `href` on `a.social-tg` |

`href="#"` is a placeholder. Paste the real URL in its place. Links that still start with `#` do not navigate.

## Assets

- `assets/logo.png` — mascot logo (favicon and social fallback)
- `assets/banner.png` — original 3000×1000 banner
- `assets/banner.webp` and `assets/banner.jpg` — compressed copies used on the page and for `og:image`
- `assets/fonts/` — self-hosted Bricolage Grotesque and Outfit (SIL Open Font License)

## Custom domain

1. Push this folder and create a Vercel project with Root Directory `spacexpepe`.
2. In Vercel → Settings → Domains, add `spacexpepe.fun` and `www.spacexpepe.fun`.
3. At the registrar, point DNS at the records Vercel shows. The usual Vercel targets are:

| Type | Name | Value |
| --- | --- | --- |
| A | @ | 76.76.21.21 |
| CNAME | www | cname.vercel-dns.com |

If Vercel shows a different project-specific target, use that. Vercel issues HTTPS once DNS resolves.
