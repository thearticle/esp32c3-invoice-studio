# Invoice Studio

A personal, buildless invoice workspace for GitHub Pages. Chat with Routr, edit the structured fields, save multiple invoices locally, reopen them, and download A4 PDF or PNG copies.

## Use

1. Open the website and choose **Routr settings**.
2. Enter your own Routr key. The default model is `glm-5.3-flash`; the exact model ID can be changed.
3. Choose **Remember key on this device** only on a trusted browser. Otherwise, the key stays in memory until the page closes or reloads.
4. Describe the invoice in chat, or choose **Edit details**. Review the preview.
5. Choose **Save invoice** to keep a named library entry. An invoice without a number appears as an unnumbered draft. Saving an opened invoice updates that entry. Use **Duplicate** to make a separate invoice.
6. Download **PDF** or **PNG**, or print. The **Data** menu imports and exports editable JSON backups.

The first invoice contains the supplied ESP32-C3 package, quantity 1, unit price Rp 100.000, contact 0813 8583 1450, and the published blocklist link. Seller defaults are Fauzan, 081385831450, Gempol Asri X, 40215, Bandung. Payment options are Jenius (SMBC Bank), Blue (bca digital), and Jago, each with a Copy button. The confirmed account holder is Fauzan Afianto. Default payment terms state that the product will be shipped after payment is received. Notes include the branded short links https://thearticle.github.io/adblock/ and https://thearticle.github.io/adblock/setup/. PDFs include clickable links to both resources. Unknown buyer and payment terms stay as placeholders. Invoice numbers are generated automatically in INV-YYYYMMDD-random-suffix format and stay stable on save/reopen; duplicated and new invoices receive a fresh number. Existing drafts with the original blank seller defaults are upgraded; issued invoices and custom seller data are preserved. The supplied invoice date is 30 November 2026; new invoices use the browser's current local date.

## Privacy and storage

- GitHub Pages serves the public application files. There is no login or shared invoice database.
- Invoices and chat history are saved only in the current browser profile, on this site's origin. They do not synchronize between devices. Clearing browser data removes them. Export JSON backups for important invoices.
- The key is never embedded in the source, invoice backups, PDF or PNG exports. An optionally remembered key is stored in this browser's local storage; someone with access to this browser profile can access it.
- Sending a chat transmits the current invoice and recent conversation to `https://api.routr.cloud/v1/chat/completions`, using your key and Routr credits.
- Manual editing, saving, and exports work without an AI connection after the page has loaded. There is no service worker for guaranteed offline loading.

## Calculation rules

The app calculates totals deterministically: quantity times unit price, minus a fixed IDR discount, plus shipping. Quantities and prices use whole numbers. Tax is removed from new and working drafts and AI updates; the legacy tax field is retained only for backward compatibility with archived issued records. Shipping remains provisional until confirmed. Missing prices leave totals unknown, and invalid amounts or excessive discounts are rejected.

Buyer phone numbers are optional strings, preserving leading zeros. Add them in Edit details or through chat; the app never guesses a buyer phone number. The payment section directs the buyer to send transfer evidence to https://wa.me/6281385831450. This link opens WhatsApp; no message or payment proof is sent automatically.

## Exports

PDF exports use A4 pages with embedded high resolution invoice images and a matching selectable text layer, including copyable bank account numbers. PNG exports combine the invoice pages into one vertical image. Browser Print provides a separate HTML print layout with selectable text when saved as PDF. Long product lists are paginated by the direct PDF exporter.

## Development and hosting

Serve the directory with any static HTTP server. ES modules require HTTP rather than opening index.html directly from disk. No package installation or build is needed. Publish the repository's `main` branch root with GitHub Pages. `.nojekyll` is included.

Files: `app.mjs` handles chat and saved drafts, `core.mjs` validates details and calculates totals, and `export.mjs` renders invoice exports. The only remote service receiving invoice data is Routr. Courier New is used throughout, with local monospace fallbacks; no remote fonts are loaded.

Run the calculation checks with `node tests/core.test.mjs`.

## Store design

The title is Thearticle's Store, with the tagline Just a regular tukang ngoprek store. The supplied draft buyer is Fauzan Afianto, Gempol Asri X, 40215, Bandung. Newly started invoices leave the buyer blank. The ESP32-C3 package includes Packing Cardboard, Bubble Wrap, and Plastic Packing alongside the engine, cable, and heatsink with thermal pad. Older drafts are upgraded once, without duplicating contents or changing their invoice numbers.

Seller email: fauzan@afianto.dev, with a mail link in the preview and PDF exports.

The invoice header shows only an enlarged invoice number. Bank account numbers are emphasized, and product/totals grids use translucent borders in the preview, PDF and PNG. Payment terms remain in the payment section.

The footer contains only the address, coordinates/map pin, phone and email. Coordinates are editable and remain a placeholder until supplied; the app does not infer an exact location from a street address. Resource links stay in Notes.

## Invoice information hierarchy

The terminal design uses a dark green canvas, high contrast text and restrained lime accents. Billing, order, totals, payment and delivery terms have separate sections. The issue date and invoice number are explicit. Currency is labeled IDR in the order table and summary. Unconfirmed zero tax or shipping is shown as To confirm; the total is labeled Estimated total until charges are confirmed. The supplied shipment statement is labeled Payment & delivery terms, rather than Due. The payment section asks the buyer to choose one bank account and provides an explicit transfer reference. Optional coordinates are omitted when unknown. Issued invoices keep their saved data. PDF/PNG use the terminal style; browser Print provides a light layout.

Table column headings are larger, high contrast and centered in both the page and exports. The invoice number remains in its own prominent header.

Amounts use Rp followed by one space, for example Rp 100.000. Bank account displays group digits in fours, preserving leading zeros. Copy buttons and selecting/copying a bank number return unspaced digits. The PDF text layer also stores raw account numbers, while PDF/PNG show the grouped format. Links are highlighted in cyan, with underlines; browser Print uses darker cyan for paper contrast.

## Shipping rate checker

Choose Check shipping. The protected API is hosted separately at https://thearticle-shipping-api.lyn-scott-6337.chatgpt.site because RajaOngkir does not provide browser CORS access. Its RajaOngkir key is a server secret; it is never in this repository or invoice backups. Shipping connection stores a separate personal access code in memory, optionally in local browser storage. The Copy access code button can transfer that code to another trusted browser. No origin, destination or parcel weight is guessed: search and select locations, enter the total packed weight in grams, compare returned services, and choose Use this rate. Selecting confirms the shipping amount in the draft; it does not book a shipment. Quotes expire after 30 minutes for applying, and changed routes or item quantities invalidate saved quote details. The provider receives location queries, destination IDs, weight and courier codes, not buyer phone or email. Selected courier, service, weight and quote time are saved with the invoice.

## Page fit and validation

Fit to 1 page scales the complete PDF/PNG to one A4 sheet with all content retained. Information size adjusts fonts from 70% to 120%; a saved invoice retains its settings. Very long invoices can become small when fit to one page; turn fitting off for normal multi-page exports. The preview shows a fitted A4 frame. Print opens the generated single-page PDF when fitting is enabled. In normal mode, browser Print uses the light layout.

Check missing details runs locally against the current fields. It works without Routr and does not depend on model JSON. Equivalent missing-fields questions in chat are answered locally too. New invoice is beside Save invoice in the top toolbar.
