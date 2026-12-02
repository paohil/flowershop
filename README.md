# 💐 Bloomletter

Send someone a bouquet and a love letter by email, for Valentine's Day, an anniversary, a birthday, or just because.

## How it works

1. **Pick an occasion**: Valentine's, Anniversary, Birthday, Just Because, Thank You, Get Well Soon, or I'm Sorry.
2. **Choose a bouquet** from 8 illustrated arrangements (roses, peonies, sunflowers, tulips, daisies, lavender, lilies, wildflowers). Each one shows what the flower means.
3. **Write the letter** with a live preview. "✨ Inspire me" fills in a starter message for the occasion.
4. **Send it now or schedule it**, for example 9am on February 14th.

The recipient gets an email with the bouquet, the letter, and an **"Open your bouquet"** button. The button opens a page with an animated envelope, the bouquet, the handwritten-style letter, and falling petals.

## Two ways to run it

| | GitHub Pages version (`docs/`) | Server version (`server.js`) |
|---|---|---|
| Hosting | Free, static, nothing to run | Needs a Node host (Render, Railway, Fly.io…) |
| How the email is sent | The sender sends a link from their own email (email app, Gmail, or copy the link) | The site sends a designed email with the bouquet image |
| Scheduled delivery | No | Yes |
| Where letters are stored | Packed into the link itself, nothing stored | `data/orders.json` |

### GitHub Pages

The `docs/` folder is a ready-to-host static build. In the repo on GitHub, go to **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch **main**, folder **/docs**, and save. The site appears at `https://<your-username>.github.io/<repo-name>/` after a minute or two.

It's also an **installable app**: visitors can tap **📲 Get the app** (Android/desktop Chrome and Edge) or use Safari's **Share → Add to Home Screen** on iPhone. They get a Bloomletter icon on their home screen, it opens full-screen, and it works offline.

After changing anything in `public/` or `lib/bouquets.js`, rebuild it, then commit:

```bash
npm run build:pages
```

### Server version

```bash
npm install
npm start
```

Then open http://localhost:3000.

With no email settings, the app runs in **dev mode**. Emails aren't sent. They're saved to `data/outbox/`, and the success screen links to a preview of each one.

## Sending real emails

Copy `.env.example` to `.env` and fill in SMTP details from any email provider:

| Provider | SMTP_HOST | Notes |
|---|---|---|
| Gmail | `smtp.gmail.com` | Use an [App Password](https://myaccount.google.com/apppasswords), not your normal password. Fine for personal use. |
| Resend | `smtp.resend.com` | User `resend`, password = API key. Good free tier. |
| SendGrid | `smtp.sendgrid.net` | User `apikey`, password = API key. |
| Brevo, Mailgun, Postmark | see their docs | All work over SMTP. |

Set `APP_URL` to your public site address so the "Open your bouquet" link works.

> For a public site, send from your own domain and verify it with your provider (SPF/DKIM). Otherwise the flowers will land in spam.

## Project layout

```
server.js            Express server: API, scheduler, letter pages
lib/bouquets.js      Flower catalog + bouquet illustration generator
lib/mailer.js        Email template + sending (SMTP or dev outbox)
lib/store.js         Saves orders to data/orders.json
public/index.html    The ordering flow (shared by both versions)
public/letter.html   The page the recipient opens
public/flowers/      Bouquet images (SVG for the site, PNG for email)
scripts/build-images.js  Regenerates the bouquet images
scripts/build-pages.js   Builds the GitHub Pages site into docs/
docs/                Generated GitHub Pages site (don't edit by hand)
```

## Adding or changing flowers

Edit `CATALOG` in `lib/bouquets.js` (name, meaning, colors, wrapping paper, ribbon). Then run:

```bash
npm run build:images
```

To use your own photos instead, put e.g. `my-roses.jpg` in `public/flowers/` and point the `image` field in `server.js` at it.

## Before going public

- Orders live in a JSON file. That's fine for a small site; switch to SQLite or Postgres for real traffic.
- There's a basic rate limit (10 sends per IP per hour) to stop spam abuse. Consider adding a CAPTCHA (e.g. Cloudflare Turnstile).
- Scheduled bouquets only go out while the server is running, so deploy somewhere that stays on (Render, Railway, Fly.io, a VPS).
