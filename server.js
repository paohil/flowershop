require('./lib/env').load();
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const { CATALOG } = require('./lib/bouquets');
const store = require('./lib/store');
const mailer = require('./lib/mailer');

const PORT = process.env.PORT || 3000;
const APP_URL = (process.env.APP_URL || `http://localhost:${PORT}`).replace(/\/$/, '');

const OCCASIONS = {
  valentines: "Valentine's Day",
  anniversary: 'Anniversary',
  birthday: 'Birthday',
  'just-because': 'Just Because',
  'thank-you': 'Thank You',
  'get-well': 'Get Well Soon',
  sorry: "I'm Sorry",
};

const app = express();
app.use(express.json({ limit: '50kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// --- tiny in-memory rate limiter: 10 sends per IP per hour ---
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v, max) => String(v ?? '').trim().slice(0, max);

app.get('/api/catalog', (req, res) => {
  res.json({
    occasions: OCCASIONS,
    flowers: CATALOG.map(({ id, name, meaning, blurb }) => ({
      id, name, meaning, blurb, image: `/flowers/${id}.svg`,
    })),
  });
});

app.post('/api/orders', async (req, res) => {
  const b = req.body || {};
  const order = {
    id: crypto.randomBytes(9).toString('base64url'),
    occasion: clean(b.occasion, 40),
    flowerId: clean(b.flowerId, 40),
    recipientName: clean(b.recipientName, 80),
    recipientEmail: clean(b.recipientEmail, 200).toLowerCase(),
    senderName: clean(b.senderName, 80),
    senderEmail: clean(b.senderEmail, 200).toLowerCase(),
    letter: clean(b.letter, 3000),
    sendAt: b.sendAt ? new Date(b.sendAt).toISOString() : null,
    createdAt: new Date().toISOString(),
    status: 'pending',
    opened: false,
  };

  const errors = [];
  if (!OCCASIONS[order.occasion]) errors.push('Pick an occasion.');
  if (!CATALOG.find((c) => c.id === order.flowerId)) errors.push('Pick a bouquet.');
  if (!order.recipientName) errors.push("Add your sweetheart's name.");
  if (!EMAIL_RE.test(order.recipientEmail)) errors.push("Their email address doesn't look right.");
  if (!order.senderName) errors.push('Add your name.');
  if (order.senderEmail && !EMAIL_RE.test(order.senderEmail)) errors.push("Your email address doesn't look right.");
  if (order.letter.length < 2) errors.push('Write a little love letter.');
  if (b.sendAt && Number.isNaN(Date.parse(b.sendAt))) errors.push('That delivery date is invalid.');
  if (errors.length) return res.status(400).json({ errors });

  if (rateLimited(req.ip)) {
    return res.status(429).json({ errors: ['Whoa, so much love! Please wait a bit before sending more.'] });
  }

  const scheduled = order.sendAt && new Date(order.sendAt) > new Date(Date.now() + 60_000);
  if (scheduled) order.status = 'scheduled';
  store.save(order);

  if (!scheduled) {
    try {
      await deliver(order);
    } catch (err) {
      console.error('Send failed:', err);
      store.update(order.id, { status: 'failed', error: err.message });
      return res.status(502).json({ errors: ["We couldn't send the email right now. Please try again."] });
    }
  }

  res.json({
    id: order.id,
    status: order.status,
    sendAt: order.sendAt,
    letterUrl: `${APP_URL}/letter/${order.id}`,
    previewUrl: mailer.isDevMode() ? `${APP_URL}/outbox/${order.id}` : null,
  });
});

// Public view of a letter (never exposes email addresses)
app.get('/api/letters/:id', (req, res) => {
  const o = store.get(req.params.id);
  if (!o || o.status !== 'sent') return res.status(404).json({ error: 'Not found' });
  const flower = CATALOG.find((c) => c.id === o.flowerId);
  if (!o.opened) store.update(o.id, { opened: true, openedAt: new Date().toISOString() });
  res.json({
    occasion: OCCASIONS[o.occasion],
    recipientName: o.recipientName,
    senderName: o.senderName,
    letter: o.letter,
    flower: { name: flower.name, meaning: flower.meaning, image: `/flowers/${flower.id}.svg` },
    sentAt: o.sentAt,
  });
});

app.get('/letter/:id', (req, res) => res.sendFile(path.join(__dirname, 'public', 'letter.html')));

// Dev mode: view emails that would have been sent
app.get('/outbox/:id', (req, res) => {
  if (!mailer.isDevMode()) return res.status(404).end();
  const html = mailer.readOutbox(req.params.id);
  if (!html) return res.status(404).send('No email found');
  res.type('html').send(html);
});

async function deliver(order) {
  const flower = CATALOG.find((c) => c.id === order.flowerId);
  await mailer.sendBouquet({
    order,
    flower,
    occasion: OCCASIONS[order.occasion],
    letterUrl: `${APP_URL}/letter/${order.id}`,
    appUrl: APP_URL,
  });
  store.update(order.id, { status: 'sent', sentAt: new Date().toISOString() });
}

// Scheduler: deliver scheduled bouquets when their time comes
setInterval(async () => {
  for (const o of store.due()) {
    store.update(o.id, { status: 'sending' }); // prevent double-sends
    try {
      await deliver(o);
      console.log(`Delivered scheduled bouquet ${o.id}`);
    } catch (err) {
      store.update(o.id, { status: 'scheduled' }); // retry next tick
      console.error(`Scheduled send failed for ${o.id}:`, err.message);
    }
  }
}, 30_000);

app.listen(PORT, () => {
  console.log(`💐 Bloomletter running at ${APP_URL}`);
  if (mailer.isDevMode()) {
    console.log('   (dev mode: no SMTP configured — emails are saved to data/outbox and viewable at /outbox/<id>)');
  }
});
