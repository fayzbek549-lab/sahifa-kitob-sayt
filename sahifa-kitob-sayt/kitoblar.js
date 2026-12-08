/* Sahifa — standart kitoblar ro'yxati va umumiy yordamchilar.
   Yangi kitob qo'shish yoki tahrirlash uchun admin.html sahifasidan foydalaning. */
(function () {
  'use strict';

  const KALIT = 'sahifa-kitoblar';
  const TURLAR = ['jpg', 'jpeg', 'png', 'webp'];
  const JANRLAR = { badiiy: 'Badiiy', bolalar: 'Bolalar', biznes: 'Biznes', ilmiy: 'Ilmiy' };

  const STANDART = [
    { id: 'otkan-kunlar', nom: 'O‘tkan kunlar', muallif: 'Abdulla Qodiriy', narx: 65000, janr: 'badiiy', rasm: 'kitoblar/otkan-kunlar', tavsif: '' },
    { id: 'kecha-va-kunduz', nom: 'Kecha va kunduz', muallif: 'Cho‘lpon', narx: 55000, janr: 'badiiy', rasm: 'kitoblar/kecha-va-kunduz', tavsif: '' },
    { id: 'shum-bola', nom: 'Shum bola', muallif: 'G‘afur G‘ulom', narx: 45000, janr: 'bolalar', rasm: 'kitoblar/shum-bola', tavsif: '' },
    { id: 'sariq-devni-minib', nom: 'Sariq devni minib', muallif: 'Xudoyberdi To‘xtaboyev', narx: 50000, janr: 'bolalar', rasm: 'kitoblar/sariq-devni-minib', tavsif: '' },
    { id: 'kichkina-shahzoda', nom: 'Kichkina shahzoda', muallif: 'Antuan de Sent-Ekzyuperi', narx: 40000, janr: 'bolalar', rasm: 'kitoblar/kichkina-shahzoda', tavsif: '' },
    { id: 'boy-ota-kambagal-ota', nom: 'Boy ota, kambag‘al ota', muallif: 'Robert Kiyosaki', narx: 70000, janr: 'biznes', rasm: 'kitoblar/boy-ota-kambagal-ota', tavsif: '' },
    { id: 'mehrobdan-chayon', nom: 'Mehrobdan chayon', muallif: 'Abdulla Qodiriy', narx: 60000, janr: 'badiiy', rasm: 'kitoblar/mehrobdan-chayon', tavsif: '' },
    { id: 'ufq', nom: 'Ufq', muallif: 'Said Ahmad', narx: 58000, janr: 'badiiy', rasm: 'kitoblar/ufq', tavsif: '' },
    { id: 'dunyoning-ishlari', nom: 'Dunyoning ishlari', muallif: 'O‘tkir Hoshimov', narx: 42000, janr: 'badiiy', rasm: 'kitoblar/dunyoning-ishlari', tavsif: '' },
    { id: 'bolalik', nom: 'Bolalik', muallif: 'Oybek', narx: 40000, janr: 'bolalar', rasm: 'kitoblar/bolalik', tavsif: '' },
    { id: 'alkimyogar', nom: 'Alkimyogar', muallif: 'Paulo Koelo', narx: 52000, janr: 'badiiy', rasm: 'kitoblar/alkimyogar', tavsif: '' },
    { id: 'sapiens', nom: 'Sapiens', muallif: 'Yuval Noy Harari', narx: 89000, janr: 'ilmiy', rasm: 'kitoblar/sapiens', tavsif: '' },
    { id: 'atom-odatlar', nom: 'Atom odatlar', muallif: 'Jeyms Klir', narx: 75000, janr: 'ilmiy', rasm: 'kitoblar/atom-odatlar', tavsif: '' },
    { id: 'vaqtning-qisqacha-tarixi', nom: 'Vaqtning qisqacha tarixi', muallif: 'Stiven Xoking', narx: 80000, janr: 'ilmiy', rasm: 'kitoblar/vaqtning-qisqacha-tarixi', tavsif: '' }
  ];

  function nusxa(qiymat) {
    return JSON.parse(JSON.stringify(qiymat));
  }

  function narx(n) {
    return String(Math.max(0, Math.round(Number(n) || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  // Rasmni joyga qo'yish: to'liq URL, data-URL yoki rasmlar/ ichidagi yo'l
  function rasmQoy(joy, rasm) {
    if (!joy) return;
    joy.style.backgroundImage = '';
    joy.classList.remove('bor');
    if (!rasm) return;

    if (/^(https?:\/\/|data:)/i.test(rasm)) {
      joy.style.backgroundImage = 'url("' + String(rasm).replace(/["\\\n\r]/g, '') + '")';
      joy.classList.add('bor');
      return;
    }

    const asos = 'rasmlar/' + String(rasm).replace(/^rasmlar\//, '').replace(/\.(jpe?g|png|webp)$/i, '');
    let i = 0;
    const sina = () => {
      if (i >= TURLAR.length) return;
      const yol = asos + '.' + TURLAR[i++];
      const img = new Image();
      img.onload = () => {
        joy.style.backgroundImage = 'url("' + yol + '")';
        joy.classList.add('bor');
      };
      img.onerror = sina;
      img.src = yol;
    };
    sina();
  }

  // Bitta kitob kartochkasi
  function karta(k) {
    const a = document.createElement('article');
    a.className = 'kitob';
    if (k.janr) a.dataset.janr = k.janr;
    if (k.id) a.dataset.id = k.id;
    if (k.tavsif) a.title = k.tavsif;

    const rasm = document.createElement('div');
    rasm.className = 'rasm-joy';
    const belgi = document.createElement('b');
    belgi.textContent = 'Rasm';
    rasm.appendChild(belgi);
    rasmQoy(rasm, k.rasm);
    a.appendChild(rasm);

    const ichi = document.createElement('div');
    ichi.className = 'kitob-ichi';

    const nom = document.createElement('h3');
    nom.textContent = k.nom || 'Nomsiz kitob';
    ichi.appendChild(nom);

    const muallif = document.createElement('div');
    muallif.className = 'muallif';
    muallif.textContent = k.muallif || '';
    ichi.appendChild(muallif);

    const past = document.createElement('div');
    past.className = 'kitob-past';

    const narxEl = document.createElement('span');
    narxEl.className = 'narx';
    narxEl.textContent = narx(k.narx) + ' so‘m';
    past.appendChild(narxEl);

    const tugma = document.createElement('button');
    tugma.type = 'button';
    tugma.className = 'tugma tugma-ikkinchi tugma-kichik';
    tugma.textContent = 'Savatga';
    tugma.dataset.savatga = k.nom || '';
    past.appendChild(tugma);

    ichi.appendChild(past);
    a.appendChild(ichi);
    return a;
  }

  function brauzerdagi() {
    try {
      const data = JSON.parse(localStorage.getItem(KALIT) || 'null');
      return Array.isArray(data) ? data : null;
    } catch (e) {
      return null;
    }
  }

  // Manba tartibi: brauzer -> kitoblar.json (GitHub) -> standart ro'yxat
  async function olish() {
    const lokal = brauzerdagi();
    if (lokal) return { manba: 'brauzer', kitoblar: lokal };

    try {
      const javob = await fetch('kitoblar.json', { cache: 'no-store' });
      if (javob.ok) {
        const data = await javob.json();
        if (Array.isArray(data)) return { manba: 'github', kitoblar: data };
      }
    } catch (e) {
      /* file:// yoki fayl hali yo'q — standart ro'yxat ishlatiladi */
    }

    return { manba: 'standart', kitoblar: nusxa(STANDART) };
  }

  function saqlash(royxat) {
    localStorage.setItem(KALIT, JSON.stringify(royxat));
  }

  function tozalash() {
    localStorage.removeItem(KALIT);
  }

  function yangiId() {
    return 'k-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  }

  window.KITOBLAR = STANDART;
  window.Sahifa = {
    KALIT: KALIT,
    JANRLAR: JANRLAR,
    standart: function () { return nusxa(STANDART); },
    olish: olish,
    saqlash: saqlash,
    tozalash: tozalash,
    narx: narx,
    rasmQoy: rasmQoy,
    karta: karta,
    yangiId: yangiId
  };
})();
