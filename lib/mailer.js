const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const OUTBOX = path.join(__dirname, '..', 'data', 'outbox');
const FLOWERS = path.join(__dirname, '..', 'public', 'flowers');

const isDevMode = () => !process.env.SMTP_HOST;

let transport;
function getTransport() {
  if (transport) return transport;
  transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_PORT) === '465',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transport;
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));

function renderEmail({ order, flower, occasion, letterUrl, imageSrc }) {
  const letterHtml = esc(order.letter).replace(/\n/g, '<br>');
  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(order.senderName)} sent you flowers</title></head>
<body style="margin:0;padding:0;background:#fbf4ee;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf4ee;padding:24px 12px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:18px;overflow:hidden;font-family:Georgia,'Times New Roman',serif;color:#3d2a2f;">
    <tr><td style="background:#8c1c3a;color:#fff;text-align:center;padding:14px 20px;font-size:13px;letter-spacing:2px;text-transform:uppercase;font-family:Arial,sans-serif;">
      ${esc(occasion)} delivery
    </td></tr>
    <tr><td style="padding:28px 28px 0;text-align:center;">
      <p style="margin:0 0 6px;font-size:15px;color:#8a6f74;">Dear ${esc(order.recipientName)},</p>
      <h1 style="margin:0;font-size:26px;font-weight:normal;color:#8c1c3a;">${esc(order.senderName)} sent you flowers 💐</h1>
    </td></tr>
    <tr><td align="center" style="padding:18px 28px 0;">
      <img src="${imageSrc}" width="260" alt="${esc(flower.name)} bouquet" style="display:block;width:260px;max-width:80%;height:auto;border:0;">
      <p style="margin:8px 0 0;font-size:14px;color:#8a6f74;font-style:italic;">${esc(flower.name)} — ${esc(flower.meaning.toLowerCase())}</p>
    </td></tr>
    <tr><td style="padding:24px 28px;">
      <div style="background:#fffaf3;border:1px solid #f0e1cf;border-radius:12px;padding:22px 24px;font-size:17px;line-height:1.6;">
        ${letterHtml}
        <p style="margin:18px 0 0;text-align:right;">— ${esc(order.senderName)}</p>
      </div>
    </td></tr>
    <tr><td align="center" style="padding:0 28px 30px;">
      <a href="${letterUrl}" style="display:inline-block;background:#8c1c3a;color:#ffffff;text-decoration:none;padding:13px 26px;border-radius:999px;font-family:Arial,sans-serif;font-size:15px;">Open your bouquet ✉️</a>
    </td></tr>
  </table>
  <p style="font-family:Arial,sans-serif;font-size:12px;color:#a8949a;margin:16px 0 0;">Sent with love via Bloomletter. These flowers never wilt.</p>
</td></tr></table>
</body></html>`;
}

async function sendBouquet({ order, flower, occasion, letterUrl, appUrl }) {
  const subject = `💐 ${order.senderName} sent you flowers`;
  const text = `Dear ${order.recipientName},\n\n${order.senderName} sent you ${flower.name} for ${occasion}.\n\n${order.letter}\n\n— ${order.senderName}\n\nOpen your bouquet: ${letterUrl}`;

  if (isDevMode()) {
    fs.mkdirSync(OUTBOX, { recursive: true });
    const html = renderEmail({ order, flower, occasion, letterUrl, imageSrc: `${appUrl}/flowers/${flower.id}.png` });
    fs.writeFileSync(path.join(OUTBOX, `${order.id}.html`), html);
    console.log(`[dev] Email to ${order.recipientEmail} saved → ${appUrl}/outbox/${order.id}`);
    return;
  }

  await getTransport().sendMail({
    from: process.env.MAIL_FROM || `Bloomletter <${process.env.SMTP_USER}>`,
    to: `"${order.recipientName.replace(/"/g, '')}" <${order.recipientEmail}>`,
    replyTo: order.senderEmail || undefined,
    subject,
    text,
    html: renderEmail({ order, flower, occasion, letterUrl, imageSrc: 'cid:bouquet@bloomletter' }),
    attachments: [{
      filename: `${flower.id}.png`,
      path: path.join(FLOWERS, `${flower.id}.png`),
      cid: 'bouquet@bloomletter',
    }],
  });
}

function readOutbox(id) {
  if (!/^[\w-]+$/.test(id)) return null;
  const file = path.join(OUTBOX, `${id}.html`);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

module.exports = { sendBouquet, isDevMode, readOutbox };
