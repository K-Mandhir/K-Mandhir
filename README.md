# Wingpup app

Installable, mobile-first web app for Wingpup: Wing Studio (try glowing wings on your dog), shop, cart with Shopify checkout, and colour waitlist.

## Edit products, prices and copy
Everything lives in **`data/products.json`**: products, variants, Shopify variant IDs, prices, colours, bundle tiers, FAQ, shipping/returns text. No code changes needed.
- `status`: `available`, `preorder`, or `coming_soon` (shows "Notify me").
- `shopifyVariantId`: from Shopify admin (Products → product → variant → number at the end of the URL). `null` = not sold yet.
- Hero video: put a compressed MP4 in `media/` and set `hero.video` to `"media/hero.mp4"`.

## Structure
- `index.html`: app shell · `css/app.css`: styles (night + light theme)
- `js/app.js`: router, home, shop, product, cart, waitlist, install prompt
- `js/studio.js`: Wing Studio (canvas, gestures, glow card export) · `js/art.js`: logo, breeds, wings, scenes
- `manifest.webmanifest`, `sw.js`, `icons/`: PWA

Static files only: no build step, no API keys, no backend.

## Embarko
Deploy the folder as a static site. Ask Embarko to connect the waitlist form (`data-embarko-form="waitlist"`, fields: name, email, product) to its form storage. The code calls `window.embarkoSubmit("waitlist", entry)` if Embarko provides it.
