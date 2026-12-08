// Sahifa — umumiy skript: savat, mobil menyu, katalog filtri
(function () {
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
      bosh.style.display = kor ? 'none' : 'block';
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

  // Rasmlar: rasmlar/ papkasiga shu nomdagi rasm qo'yilsa, avtomatik chiqadi
  const TURLAR = ['jpg', 'jpeg', 'png', 'webp'];
  document.querySelectorAll('.rasm-joy[data-rasm]').forEach(joy => {
    let i = 0;
    const sina = () => {
      if (i >= TURLAR.length) return;
      const yol = 'rasmlar/' + joy.dataset.rasm + '.' + TURLAR[i++];
      const img = new Image();
      img.onload = () => { joy.style.backgroundImage = 'url("' + yol + '")'; joy.classList.add('bor'); };
      img.onerror = sina;
      img.src = yol;
    };
    sina();
  });

  savatniYangila();
})();
