# Sahifa — kitob do'koni sayti

Jamoa: **Islombek, Xushnutbek, Muhammadamin**

Sahifalar: `index.html` (Bosh sahifa), `katalog.html` (Katalog), `haqimizda.html` (Biz haqimizda).
Umumiy uslub — `style.css`, skript — `app.js`, kitoblar ro'yxati — `kitoblar.js`.

Rasm qo'yish: [rasmlar/QANDAY-QOYILADI.md](rasmlar/QANDAY-QOYILADI.md)

## Kitob qo'shish va tahrirlash (admin panel)

`admin.html` sahifasini oching (sayt footer'ida **Boshqaruv** havolasi bor yoki to'g'ridan-to'g'ri `.../admin.html`).

- **+ Yangi kitob** — nom, muallif, narx, kategoriya va rasm (fayl yoki URL) kiritiladi.
- **Tahrirlash / O'chirish** — ro'yxatdagi har bir kitob yonida.
- Rasm avtomatik 800px gacha siqiladi.
- O'zgarishlar avval **shu brauzerda** (`localStorage`) saqlanadi — darhol ko'rish uchun saytni yangilang.
- Saytda **hammaga** ko'rinishi uchun **GitHub'ga yuborish** tugmasidan foydalaning. Buning uchun GitHub'da *fine-grained token* kerak: repository access — faqat shu repo, permissions → **Contents: Read and write**. Token faqat brauzerda saqlanadi.
- `kitoblar.json` — GitHub'ga yuborilgan ro'yxat. Sayt avval shu faylni, bo'lmasa `kitoblar.js` dagi standart ro'yxatni ishlatadi.
