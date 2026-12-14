import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

const {
  BOT_TOKEN,
  GROUP_ID,
  USER_ID,
  PORT = 3000,
  ALLOWED_ORIGIN = '*',
} = process.env;

if (!BOT_TOKEN || (!GROUP_ID && !USER_ID)) {
  console.error('❌ .env faylda BOT_TOKEN va GROUP_ID (yoki USER_ID) bo\'lishi shart');
  process.exit(1);
}

// Yosh filtri: shu qiymatlardan boshqasi qabul qilinmaydi
const ALLOWED_AGES = ['18-24', '25-34', '35-44', '45-54', '55+'];

app.use(cors({ origin: ALLOWED_ORIGIN }));
app.use(express.json({ limit: '10kb' }));

// Oddiy spam himoyasi: bitta IP dan 1 daqiqada 3 tadan ko'p emas
const hits = new Map();
function rateLimit(req, res, next) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress;
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (list.length >= 3) {
    return res.status(429).json({ ok: false, message: 'Juda ko\'p so\'rov. Birozdan so\'ng urinib ko\'ring.' });
  }
  list.push(now);
  hits.set(ip, list);
  next();
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function sendToTelegram(chatId, text) {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`Telegram (${chatId}): ${data.description}`);
}

app.post('/api/lead', rateLimit, async (req, res) => {
  const { name, phone, age, website } = req.body || {};

  // honeypot — botlar to'ldiradi, odam ko'rmaydi
  if (website) return res.json({ ok: true });

  const cleanName = String(name || '').trim();
  const digits = String(phone || '').replace(/\D/g, '');

  if (cleanName.length < 2) {
    return res.status(400).json({ ok: false, message: 'Ismingizni kiriting' });
  }
  if (!/^998\d{9}$/.test(digits)) {
    return res.status(400).json({ ok: false, message: 'Telefon raqam noto\'g\'ri' });
  }
  if (!ALLOWED_AGES.includes(age)) {
    return res.status(400).json({ ok: false, message: 'Yoshingizni tanlang' });
  }

  const prettyPhone = `+998 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 10)} ${digits.slice(10)}`;
  const time = new Date().toLocaleString('uz-UZ', { timeZone: 'Asia/Tashkent' });

  const text =
    `🆕 <b>Yangi ariza — HALILA</b>\n\n` +
    `👤 <b>Ismi:</b> ${escapeHtml(cleanName)}\n` +
    `📞 <b>Telefon:</b> ${prettyPhone}\n` +
    `🎂 <b>Yoshi:</b> ${age}\n` +
    `🕒 <b>Vaqt:</b> ${time}`;

  const targets = [GROUP_ID, USER_ID].filter(Boolean);
  const results = await Promise.allSettled(targets.map((id) => sendToTelegram(id, text)));
  const failed = results.filter((r) => r.status === 'rejected');
  failed.forEach((f) => console.error('❌', f.reason.message));

  if (failed.length === targets.length) {
    return res.status(500).json({ ok: false, message: 'Xatolik yuz berdi. Qayta urinib ko\'ring.' });
  }
  res.json({ ok: true });
});

// Production: Vue build'ni shu server tarqatadi
const dist = path.join(__dirname, '../client/dist');
app.use(express.static(dist));
app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));

app.listen(PORT, () => console.log(`✅ Server: http://localhost:${PORT}`));
