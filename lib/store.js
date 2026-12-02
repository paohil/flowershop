// Simple JSON-file storage. Fine for a small site; swap for a real database
// (SQLite, Postgres, etc.) if you expect lots of traffic.
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'data');
const FILE = path.join(DIR, 'orders.json');
fs.mkdirSync(DIR, { recursive: true });

let orders = {};
try {
  orders = JSON.parse(fs.readFileSync(FILE, 'utf8'));
} catch {
  orders = {};
}

function persist() {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(orders, null, 2));
  fs.renameSync(tmp, FILE);
}

exports.save = (order) => { orders[order.id] = order; persist(); };
exports.get = (id) => orders[id];
exports.update = (id, patch) => { Object.assign(orders[id], patch); persist(); };
exports.due = () => Object.values(orders).filter(
  (o) => o.status === 'scheduled' && new Date(o.sendAt) <= new Date()
);
