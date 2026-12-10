# Broccoli ($BROCCOLI)

Static one-page meme-coin site.

- No build step: Vercel serves `index.html` directly (`vercel.json`).
- Import the repo in Vercel with Root Directory `broccolibsc`, then add the domain **broccolicoin.fun** under Project → Settings → Domains.

## Custom domain: broccolicoin.fun

1. Push this folder to GitHub and create a Vercel project from it (Root Directory = `broccolibsc`).
2. In Vercel → Settings → Domains, add `broccolicoin.fun` (and `www.broccolicoin.fun`).
3. At the registrar, in the DNS settings of `broccolicoin.fun`, add:

| Type | Name | Value |
|------|------|-------|
| A | @ | 76.76.21.21 |
| CNAME | www | cname.vercel-dns.com |

   If Vercel shows a different (project-specific) IP or CNAME target in Settings → Domains, use Vercel’s values. Remove other A/AAAA records on the same name.
4. Wait for DNS to update (minutes, up to 48 h). Vercel issues HTTPS automatically.

Check: `dig +short A broccolicoin.fun` should return 76.76.21.21.
