const state = { step: 1, occasion: null, flowerId: null, catalog: null };
// Set by scripts/build-pages.js for the GitHub Pages (no server) version.
const STATIC = !!window.BLOOM_STATIC;

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const form = $('#letter-form');

const EMOJI = {
  valentines: '💘', anniversary: '💍', birthday: '🎂', 'just-because': '🌷',
  'thank-you': '🙏', 'get-well': '🩹', sorry: '🥺',
};

const INSPIRATION = {
  valentines: [
    "Happy Valentine's Day, my love. Every day with you feels like the best kind of gift, and I'd choose you again in every lifetime.",
    "Roses are red, violets are blue, there's no one in this world I'd rather annoy than you. Happy Valentine's Day 💘",
  ],
  anniversary: [
    "Another year of us, and I'm still amazed I get to call you mine. Thank you for every laugh, every adventure, and every quiet morning. Here's to forever.",
    "Happy anniversary! Loving you is the easiest and best thing I've ever done. I can't wait for all the years still ahead of us.",
  ],
  birthday: [
    "Happy birthday to my favorite person! The world got a whole lot brighter the day you were born. I hope this year is as wonderful as you are.",
  ],
  'just-because': [
    "No special reason — I just saw these and thought of you. You make my ordinary days feel extraordinary.",
    "Just because you're you, and that's more than enough reason. Thinking of you today 🌷",
  ],
  'thank-you': [
    "Thank you for everything you do — big and small. I notice it, I appreciate it, and I appreciate you.",
  ],
  'get-well': [
    "Sending you flowers, warm hugs and all my love. Rest up and feel better soon — I miss your smile.",
  ],
  sorry: [
    "I'm sorry. You mean the world to me, and I never want to be the reason you're hurting. Can we talk soon? I love you.",
  ],
};

// ---------- render ----------
async function init() {
  const res = await fetch(STATIC ? 'catalog.json' : 'api/catalog');
  state.catalog = await res.json();

  $('#occasions').innerHTML = Object.entries(state.catalog.occasions).map(([id, label]) => `
    <button type="button" class="occasion" role="radio" aria-checked="false" data-id="${id}">
      <span class="emoji">${EMOJI[id] || '💐'}</span>${label}
    </button>`).join('');

  $('#flowers').innerHTML = state.catalog.flowers.map((f) => `
    <button type="button" class="flower" role="radio" aria-checked="false" data-id="${f.id}">
      <div class="img-wrap"><img src="${f.image}" alt="${f.name} bouquet" loading="lazy"></div>
      <h3>${f.name}</h3>
      <p class="meaning">${f.meaning}</p>
      <p class="blurb">${f.blurb}</p>
    </button>`).join('');

  $$('.occasion').forEach((b) => b.addEventListener('click', () => {
    state.occasion = b.dataset.id;
    select('.occasion', b);
    setTimeout(() => go(2), 220);
  }));
  $$('.flower').forEach((b) => b.addEventListener('click', () => {
    state.flowerId = b.dataset.id;
    select('.flower', b);
    updatePreview();
  }));

  // Default schedule time: tomorrow 9am local
  const t = new Date(); t.setDate(t.getDate() + 1); t.setHours(9, 0, 0, 0);
  const sendAt = $('#sendAt');
  sendAt.value = toLocalInput(t);
  sendAt.min = toLocalInput(new Date());
  $$('input[name="when"]').forEach((r) => r.addEventListener('change', () => {
    sendAt.hidden = form.when.value !== 'later';
  }));

  if (STATIC) {
    $('#sender-email-field').hidden = true;
    $('#delivery').hidden = true;
  }

  form.addEventListener('input', updatePreview);
  $('#share-copy').addEventListener('click', copyLink);
  $('#inspire').addEventListener('click', inspire);
  $('#next').addEventListener('click', next);
  $('#back').addEventListener('click', () => go(state.step - 1));
  $('#again').addEventListener('click', reset);
  updatePreview();
}

function select(sel, el) {
  $$(sel).forEach((b) => b.setAttribute('aria-checked', String(b === el)));
}

function toLocalInput(d) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

const flower = () => state.catalog.flowers.find((f) => f.id === state.flowerId);

function updatePreview() {
  const f = flower();
  const img = $('#preview-img');
  if (f) { img.src = f.image; img.alt = f.name; }
  $('#pv-to').textContent = form.recipientName.value || '…';
  $('#pv-from').textContent = form.senderName.value || '…';
  $('#pv-letter').textContent = form.letter.value || 'Your words will appear here…';
  $('#count').textContent = form.letter.value.length;
}

let inspireIdx = 0;
function inspire() {
  const list = INSPIRATION[state.occasion] || INSPIRATION['just-because'];
  form.letter.value = list[inspireIdx++ % list.length];
  updatePreview();
  form.letter.focus();
}

// ---------- navigation ----------
function validate(step) {
  if (step === 1 && !state.occasion) return 'Pick an occasion to continue.';
  if (step === 2 && !state.flowerId) return 'Pick a bouquet to continue.';
  if (step === 3) {
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.recipientName.value.trim()) return "Add your sweetheart's name.";
    if (!email.test(form.recipientEmail.value.trim())) return "Their email address doesn't look right.";
    if (form.letter.value.trim().length < 2) return 'Write a little something in your letter 💌';
    if (!form.senderName.value.trim()) return 'Add your name so they know who it\'s from.';
    if (form.senderEmail.value.trim() && !email.test(form.senderEmail.value.trim())) return "Your email address doesn't look right.";
    if (form.when.value === 'later') {
      const d = new Date(form.sendAt.value);
      if (Number.isNaN(d.getTime()) || d < new Date()) return 'Pick a delivery time in the future.';
    }
  }
  return null;
}

function next() {
  if (state.step === 4) return send();
  const err = validate(state.step);
  if (err) return showError(err);
  go(state.step + 1);
}

function go(step) {
  if (step < 1 || step > 4) return;
  showError('');
  state.step = step;
  $$('.step').forEach((s) => s.classList.toggle('active', +s.dataset.step === step));
  $$('.stepper li').forEach((li) => {
    li.classList.toggle('active', +li.dataset.step === step);
    li.classList.toggle('done', +li.dataset.step < step);
  });
  $('#back').style.visibility = step > 1 ? 'visible' : 'hidden';
  $('#next').textContent = step === 4 ? 'Send bouquet 💌' : 'Next →';
  if (step === 4) renderReview();
  $('#builder').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showError(msg) { $('#errors').textContent = msg; }

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function renderReview() {
  const f = flower();
  const later = form.when.value === 'later';
  const when = later ? new Date(form.sendAt.value).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' }) : 'Right away';
  $('#review').innerHTML = `
    <img src="${f.image}" alt="${escapeHtml(f.name)}">
    <dl>
      <dt>Occasion</dt><dd>${escapeHtml(state.catalog.occasions[state.occasion])}</dd>
      <dt>Bouquet</dt><dd>${escapeHtml(f.name)}</dd>
      <dt>To</dt><dd>${escapeHtml(form.recipientName.value)} &lt;${escapeHtml(form.recipientEmail.value)}&gt;</dd>
      <dt>From</dt><dd>${escapeHtml(form.senderName.value)}</dd>
      <dt>Delivery</dt><dd>${escapeHtml(when)}</dd>
      <dt>Letter</dt><dd class="excerpt">${escapeHtml(form.letter.value.slice(0, 220))}${form.letter.value.length > 220 ? '…' : ''}</dd>
    </dl>`;
}

async function send() {
  if (STATIC) return sendStatic();
  const btn = $('#next');
  btn.disabled = true;
  btn.textContent = 'Sending…';
  showError('');
  const later = form.when.value === 'later';
  const body = {
    occasion: state.occasion,
    flowerId: state.flowerId,
    recipientName: form.recipientName.value,
    recipientEmail: form.recipientEmail.value,
    senderName: form.senderName.value,
    senderEmail: form.senderEmail.value,
    letter: form.letter.value,
    sendAt: later ? new Date(form.sendAt.value).toISOString() : null,
  };
  try {
    const res = await fetch('api/orders', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error((data.errors || ['Something went wrong.']).join(' '));
    showDone(data, body);
  } catch (e) {
    showError(e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Send bouquet 💌';
  }
}

function showDone(data, body) {
  $('#builder').hidden = true;
  $('.hero').hidden = true;
  $('#done').hidden = false;
  const scheduled = data.status === 'scheduled';
  $('#done-title').textContent = scheduled ? 'Your bouquet is scheduled! 🗓️' : 'Your bouquet is on its way!';
  $('#done-text').textContent = scheduled
    ? `We'll deliver it to ${body.recipientName} on ${new Date(data.sendAt).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}.`
    : `${body.recipientName} will find your flowers and letter in their inbox shortly.`;
  const letterLink = $('#done-letter');
  letterLink.href = data.letterUrl;
  letterLink.hidden = scheduled;
  const preview = $('#done-preview');
  preview.hidden = !data.previewUrl;
  if (data.previewUrl) preview.href = data.previewUrl;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ---------- static mode: the letter lives in the link ----------
async function pack(obj) {
  let bytes = new TextEncoder().encode(JSON.stringify(obj));
  let prefix = 'p';
  if (window.CompressionStream) {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    bytes = new Uint8Array(await new Response(stream).arrayBuffer());
    prefix = 'z';
  }
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return prefix + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sendStatic() {
  const f = flower();
  const to = form.recipientName.value.trim();
  const from = form.senderName.value.trim();
  const packed = await pack({
    o: state.occasion, f: state.flowerId, t: to, s: from, l: form.letter.value.trim(),
  });
  const link = new URL(`letter.html#${packed}`, location.href).href;
  const subject = `💐 ${from} sent you flowers`;
  const body = `Dear ${to},\n\nI sent you a bouquet of ${f.name} and a little love letter 💌\n\nOpen it here:\n${link}\n\n— ${from}`;
  const email = form.recipientEmail.value.trim();

  state.link = link;
  $('#share-mail').href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $('#share-gmail').href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  $('#share-open').href = link;

  $('#builder').hidden = true;
  $('.hero').hidden = true;
  $('#done').hidden = false;
  $('.done-actions').hidden = true;
  $('#share').hidden = false;
  $('#done-title').textContent = 'Your bouquet is ready!';
  $('#done-text').textContent = `Send it to ${to} by email, or copy the link and send it however you like.`;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function copyLink() {
  const btn = $('#share-copy');
  try {
    await navigator.clipboard.writeText(state.link);
    btn.textContent = '✓ Link copied';
  } catch {
    prompt('Copy this link:', state.link);
  }
  setTimeout(() => { btn.textContent = '🔗 Copy link'; }, 2000);
}

function reset() {
  form.reset();
  $('#sendAt').hidden = true;
  state.occasion = state.flowerId = null;
  $$('[aria-checked]').forEach((b) => b.setAttribute('aria-checked', 'false'));
  $('#done').hidden = true;
  $('.hero').hidden = false;
  $('#builder').hidden = false;
  updatePreview();
  go(1);
}

init();
