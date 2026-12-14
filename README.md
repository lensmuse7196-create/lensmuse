# Insane Lensmuse website

Static, multi-page website for **Insane Lensmuse** (*Insaniam et Ingenium*): photography, videography, film making, visual storytelling, event coverage, creative writing and script writing.

Built with plain HTML/CSS and [GSAP](https://gsap.com) (ScrollTrigger + SplitText, loaded from jsDelivr). No build step: upload the folder to any static host (Netlify, Vercel, GitHub Pages, cPanel).

## Pages
| File | Title |
| --- | --- |
| `index.html` | Insane Lensmuse \| Photography, Videography & Film Production |
| `services.html` | Photography, Video, Events & Scriptwriting \| Insane Lensmuse |
| `work.html` | Portfolio: Portraits, Events & Fashion \| Insane Lensmuse |
| `about.html` | About Us: Visual Storytellers & Writers \| Insane Lensmuse |
| `contact.html` | Book a Shoot or Get a Quote \| Insane Lensmuse |
| `404.html` | Page Not Found (noindex) |

## SEO included
Unique titles and meta descriptions, canonical URLs, Open Graph/Twitter cards, JSON-LD (ProfessionalService, services catalogue, FAQPage, breadcrumbs, portfolio images), `sitemap.xml`, `robots.txt`, descriptive image filenames and alt text, responsive WebP images with lazy loading, semantic headings, and content that is readable without JavaScript.

## Before going live
1. **Domain:** the site uses `https://lensmuse.vercel.app`. If you add a custom domain, replace it everywhere (HTML files, `sitemap.xml`, `robots.txt`).
2. **Contact:** email lensmuse7196@gmail.com, phone 0816 675 7821 (already set).
3. Add city/location and social links if you want them shown (also helps local search).
4. Submit `sitemap.xml` in Google Search Console.

## Adding photos
Optimised images live in `assets/img/work/` as `name-800.webp` and `name-1600.webp`. Original full-size photos in the project root are ignored by git.
