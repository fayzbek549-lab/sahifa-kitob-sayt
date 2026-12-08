// Sahifa — umumiy skript: savat, mobil menyu, katalog, rasmlar
(async function () {
  'use strict';
  const S = window.Sahifa;
  const KALIT = 'sahifa-savat';
  const savat = () => JSON.parse(localStorage.getItem(KALIT) || '[]');

  function savatniYangila() {
    const son = savat().length;
    document.querySelectorAll('.savat-son').forEach(el => (el.textContent = son));
  }

  function xabar(matn) {
    let el = document.querySelector('.xabar');
    if (!el) {
      el = document.createElement('div');
      el.className = 'xabar';
      document.body.appendChild(el);
    }
    el.textContent = matn;
    el.classList.add('korin');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('korin'), 2200);
  }

  // Kitoblarni ma'lumotlardan chiqarish (katalog va bosh sahifa)
  async function kitoblarniChiqar() {
    if (!S) return;
    const katalog = document.getElementById('kitoblar');
    const yangi = document.getElementById('yangi-kitoblar');
    if (!katalog && !yangi) return;

    const natija = await S.olish();
    const chiz = (joy, royxat) => {
      joy.textContent = '';
      royxat.forEach(k => joy.appendChild(S.karta(k)));
    };
    if (katalog) chiz(katalog, natija.kitoblar);
    if (yangi) chiz(yangi, natija.kitoblar.slice(0, 4));
  }

  await kitoblarniChiqar();

  // "Savatga" tugmalari
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-savatga]');
    if (!t) return;
    const s = savat();
    s.push(t.dataset.savatga);
    localStorage.setItem(KALIT, JSON.stringify(s));
    savatniYangila();
    xabar('«' + t.dataset.savatga + '» savatga qo‘shildi');
  });

  // Savat tugmasi
  document.querySelectorAll('.savat-tugma').forEach(b =>
    b.addEventListener('click', () => {
      const s = savat();
      if (!s.length) return xabar('Savat hozircha bo‘sh');
      if (confirm('Savatda: ' + s.join(', ') + '\n\nSavatni tozalaysizmi?')) {
        localStorage.removeItem(KALIT);
        savatniYangila();
      }
    })
  );

  // Mobil menyu
  const menyu = document.querySelector('.menyu-tugma');
  if (menyu) menyu.addEventListener('click', () => document.querySelector('.nav').classList.toggle('ochiq'));

  // Katalog filtri
  const qidiruv = document.getElementById('qidiruv');
  if (qidiruv) {
    let janr = 'hammasi';
    const kartalar = [...document.querySelectorAll('.kitoblar .kitob')];
    const bosh = document.querySelector('.bosh-natija');
    const filtrla = () => {
      const q = qidiruv.value.trim().toLowerCase();
      let kor = 0;
      kartalar.forEach(k => {
        const mos = (janr === 'hammasi' || k.dataset.janr === janr) &&
          k.textContent.toLowerCase().includes(q);
        k.style.display = mos ? '' : 'none';
        if (mos) kor++;
      });
      if (bosh) bosh.style.display = kor ? 'none' : 'block';
    };
    qidiruv.addEventListener('input', filtrla);
    document.querySelectorAll('.chip').forEach(c =>
      c.addEventListener('click', () => {
        document.querySelectorAll('.chip').forEach(x => x.classList.remove('faol'));
        c.classList.add('faol');
        janr = c.dataset.janr;
        filtrla();
      })
    );
  }

  // Aloqa formasi
  const forma = document.querySelector('.forma');
  if (forma) forma.addEventListener('submit', e => {
    e.preventDefault();
    forma.reset();
    xabar('Rahmat! Xabaringiz qabul qilindi.');
  });

  // Rasmlar: rasmlar/ papkasidagi birinchi topilgan format avtomatik chiqadi
  if (S) {
    document.querySelectorAll('.rasm-joy[data-rasm]').forEach(joy =>
      S.rasmQoy(joy, joy.dataset.rasm)
    );
  }

  savatniYangila();
})();
