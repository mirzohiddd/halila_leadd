# HALILA — lid yig'uvchi landing (Vue 3 + Node.js)

Forma: **Ism, Telefon, Yosh**. Ariza Telegram botingiz orqali **guruhga** (va xohlasangiz shaxsiy chatga) tushadi.

```
halila-landing/
├── client/   → Vue 3 (Vite) — sahifa
└── server/   → Node.js (Express) — /api/lead → Telegram
```

## 1. Telegram sozlash

1. **@BotFather** → `/newbot` → token oling.
2. Botni guruhga qo'shing (admin qilish shart emas, lekin yozish huquqi bo'lsin).
3. **Guruh ID**: guruhga istalgan xabar yozing, keyin brauzerda oching:
   `https://api.telegram.org/bot<TOKEN>/getUpdates` → `"chat":{"id":-100...}` — shu `GROUP_ID`.
   (Yoki guruhga **@getidsbot** qo'shib ham bilsa bo'ladi.)
4. **User ID** (ixtiyoriy): **@userinfobot** ga yozing. Shaxsiy chatga xabar kelishi uchun
   avval botingizga `/start` bosgan bo'lishingiz kerak.

## 2. `.env`

```bash
cp server/.env.example server/.env
```
```
BOT_TOKEN=...
GROUP_ID=-100...
USER_ID=...
```

## 3. Ishga tushirish

```bash
npm run install:all
npm run build      # Vue build → client/dist
npm start          # http://localhost:3000
```

Dasturlash paytida (ikki terminal): `npm run dev:server` va `npm run dev:client` → http://localhost:5173

## 4. Joylash (deploy)

**Variant A — bitta server (eng oson): Render / Railway / VPS**
- Build command: `npm run install:all && npm run build`
- Start command: `npm start`
- Environment: `BOT_TOKEN`, `GROUP_ID`, `USER_ID`

**Variant B — frontend Vercel'da, backend Render'da**
- Vercel: Root = `client`, `VITE_API_URL=https://sizning-backend.onrender.com`
- Render: Root = `server`, start `npm start`, `.env` qiymatlari + `ALLOWED_ORIGIN=https://sizning-sayt.vercel.app`

## Target uchun

`client/.env` ga `VITE_FB_PIXEL_ID=...` yozsangiz, Facebook Pixel yuklanadi va har bir arizada **Lead** hodisasi yuboriladi — Ads Manager'da "Leads" optimizatsiyasi uchun.

## Himoya

- Yosh faqat ro'yxatdagi qiymatlardan (18-24 … 55+) qabul qilinadi
- Telefon faqat `+998 XX XXX XX XX` formatda
- Bitta IP'dan 1 daqiqada 3 tadan ortiq ariza yo'q + bot-tuzoq (honeypot)
- Bot token faqat serverda turadi, brauzerga chiqmaydi
