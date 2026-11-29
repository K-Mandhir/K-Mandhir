# Wingpup · Wing Preview Studio

Mobile-first web app for the Wingpup fairy wing projector, built for the Embarko Student Challenge.

- **Preview your pup's wings**: 6 breeds or your own dog photo, 4 wing colours, Night mode, animated flutter + glow, save/share a watermarked photo.
- **Join the waitlist**: name, email, colour (Blue / Purple / Red). Pink links to the Shopify product.

Single static file (`index.html`), no build step, no API keys. Product images load from the Shopify CDN at reduced width.

## Deploying on Embarko
When pasting the Embarko prompt, also ask: *"Connect the waitlist form (fields: name, email, color) to Embarko's form data storage."*
The form currently calls `saveWaitlistEntry()` in `index.html`; Embarko's AI should wire it to storage. Submit a test entry after deploy and confirm it appears.
