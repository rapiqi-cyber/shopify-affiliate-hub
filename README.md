# Benzy Store — Shopee Malaysia Affiliate Showcase ("Link in Bio")

A fast, dark-mode, mobile-first Shopee Malaysia (`RM`) affiliate showcase built with clean HTML, Tailwind CSS (via CDN), and vanilla JavaScript. Zero backend, zero build step—deploy directly to **Vercel** or **GitHub Pages**.

## Features
- **Single-file product catalog (`products.json`)** — add a new item in 10 seconds with `number`, `title`, `category`, `priceTag` (`RM`), `imageUrl`, and `affiliateUrl`.
- **Sticky real-time search bar** — filters instantly by showcase number (`#01`, `01`, `1`) or product name, plus deep-link support (`/?q=01`).
- **Horizontal scrollable category filter pills** — `All`, `Study & Desk`, `Hostel & Dorm`, `Campus Carry`, `Student Fitness` (plus any custom category added in `products.json`).
- **Clean dark-mode 2-column mobile grid** — bold `#01` badge, square product image, short title, `RM` price badge, and bright Shopee-orange **"Check Price on Shopee"** button (`target="_blank" rel="noopener noreferrer"`).
- **Shopee Affiliate Referral Card** — includes your referral link (`https://s.shopee.com.my/A0006Rhyxq`) and one-tap copy button for referral code `VTHX279`.

---

## Add a New Product in 10 Seconds

Open [`products.json`](products.json) and add a new object:

```json
{
  "number": "#04",
  "title": "Waterproof 15.6\" Laptop Sleeve & Cable Pouch",
  "category": "Campus Carry",
  "priceTag": "RM 25.90",
  "imageUrl": "https://your-image-url-or-local-path.jpg",
  "affiliateUrl": "https://s.shopee.com.my/your-product-link"
}
```

Save and push to update your live showcase immediately.

## Deploy
- **Vercel:** Import the repo with **Framework Preset: Other** and **Output Directory: `.`**.
- **GitHub Pages:** Enable **Settings → Pages → Deploy from a branch (`main` / root)**.
