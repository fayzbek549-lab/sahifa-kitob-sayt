// Sahifa — boshqaruv paneli: kitob qo'shish, tahrirlash, rasm va GitHub'ga yuborish
(async function () {
  'use strict';
  const S = window.Sahifa;
  const $ = id => document.getElementById(id);
  const GH_KALIT = 'sahifa-gh';

  const holatEl = $('holat');
  let kitoblar = [];
  let boshlangich = [];
  let manba = 'standart';
  let tahrir = null;
  let yangiRasm = null;
  let rasmTozalandi = false;

  const nusxa = qiymat => JSON.parse(JSON.stringify(qiymat));

  function holat(matn, xato) {
    holatEl.textContent = matn || '';
    holatEl.classList.toggle('xato', !!xato);
    clearTimeout(holatEl._t);
    if (matn) holatEl._t = setTimeout(() => { holatEl.textContent = ''; }, 4500);
  }

  function manbaMatni() {
    if (manba === 'brauzer') return 'brauzerda saqlangan';
    if (manba === 'github') return 'GitHub’dan yuklangan';
    return 'standart ro‘yxat';
  }

  function saqla() {
    S.saqlash(kitoblar);
    manba = 'brauzer';
  }

  // ---------- Kitoblar ro'yxati ----------
  function royxatChiz() {
    const joy = $('admin-royxat');
    joy.textContent = '';
    $('kitob-soni').textContent = kitoblar.length + ' ta kitob · ' + manbaMatni();

    if (!kitoblar.length) {
      const p = document.createElement('p');
      p.className = 'izoh';
      p.textContent = 'Hozircha kitob yo‘q. Chapdagi forma orqali qo‘shing.';
      joy.appendChild(p);
      return;
    }

    kitoblar.forEach(k => {
      const qator = document.createElement('div');
      qator.className = 'admin-qator-kitob';
      if (tahrir === k.id) qator.classList.add('tanlangan');

      const rasm = document.createElement('div');
      rasm.className = 'admin-rasm-kichik rasm-joy';
      const belgi = document.createElement('b');
      belgi.textContent = 'Rasm';
      rasm.appendChild(belgi);
      S.rasmQoy(rasm, k.rasm);
      qator.appendChild(rasm);

      const info = document.createElement('div');
      info.className = 'admin-info';
      const nom = document.createElement('b');
      nom.textContent = k.nom || 'Nomsiz kitob';
      const izoh = document.createElement('span');
      izoh.className = 'izoh';
      izoh.textContent = [k.muallif, S.JANRLAR[k.janr] || k.janr, S.narx(k.narx) + ' so‘m']
        .filter(Boolean).join(' · ');
      info.append(nom, izoh);
      qator.appendChild(info);

      const amallar = document.createElement('div');
      amallar.className = 'admin-amallar';

      const tahrirTugma = document.createElement('button');
      tahrirTugma.type = 'button';
      tahrirTugma.className = 'tugma tugma-ikkinchi tugma-kichik';
      tahrirTugma.textContent = 'Tahrirlash';
      tahrirTugma.addEventListener('click', () => tahrirlashniBoshla(k.id));

      const ochirTugma = document.createElement('button');
      ochirTugma.type = 'button';
      ochirTugma.className = 'tugma tugma-kichik tugma-xavf';
      ochirTugma.textContent = 'O‘chirish';
      ochirTugma.addEventListener('click', () => kitobniOchir(k.id, k.nom));

      amallar.append(tahrirTugma, ochirTugma);
      qator.appendChild(amallar);
      joy.appendChild(qator);
    });
  }

  // ---------- Forma ----------
  function formaTozala() {
    tahrir = null;
    yangiRasm = null;
    rasmTozalandi = false;
    $('kitob-forma').reset();
    $('f-rasm').value = '';
    $('f-url').value = '';
    $('rasm-old').style.backgroundImage = '';
    $('rasm-old').classList.remove('bor');
    $('forma-sarlavha').textContent = 'Yangi kitob';
    $('saqlash').textContent = 'Qo‘shish';
    $('bekor').hidden = true;
  }

  function tahrirlashniBoshla(id) {
    const k = kitoblar.find(x => x.id === id);
    if (!k) return;

    tahrir = id;
    yangiRasm = null;
    rasmTozalandi = false;

    $('f-nom').value = k.nom || '';
    $('f-muallif').value = k.muallif || '';
    $('f-narx').value = k.narx != null ? k.narx : '';
    $('f-janr').value = S.JANRLAR[k.janr] ? k.janr : 'badiiy';
    $('f-tavsif').value = k.tavsif || '';
    $('f-rasm').value = '';
    $('f-url').value = /^https?:\/\//i.test(k.rasm || '') ? k.rasm : '';

    $('rasm-old').style.backgroundImage = '';
    $('rasm-old').classList.remove('bor');
    if (k.rasm) S.rasmQoy($('rasm-old'), k.rasm);

    $('forma-sarlavha').textContent = 'Kitobni tahrirlash';
    $('saqlash').textContent = 'Saqlash';
    $('bekor').hidden = false;

    royxatChiz();
    $('kitob-forma').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Rasmni o'qish va siqish (800px, JPEG)
  function faylniOqi(fayl) {
    return new Promise((hal, rad) => {
      const oq = new FileReader();
      oq.onload = () => hal(oq.result);
      oq.onerror = rad;
      oq.readAsDataURL(fayl);
    });
  }

  function rasmniYukla(manzil) {
    return new Promise((hal, rad) => {
      const img = new Image();
      img.onload = () => hal(img);
      img.onerror = rad;
      img.src = manzil;
    });
  }

  async function rasmniSiq(fayl) {
    const dataUrl = await faylniOqi(fayl);
    const img = await rasmniYukla(dataUrl);
    const chegara = 800;
    const olcham = Math.min(1, chegara / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * olcham));
    const h = Math.max(1, Math.round(img.height * olcham));

    const kanvas = document.createElement('canvas');
    kanvas.width = w;
    kanvas.height = h;
    const ctx = kanvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return kanvas.toDataURL('image/jpeg', 0.82);
  }

  $('f-rasm').addEventListener('change', async e => {
    const fayl = e.target.files && e.target.files[0];
    if (!fayl) return;
    if (!fayl.type.startsWith('image/')) {
      holat('Faqat rasm fayli tanlang', true);
      e.target.value = '';
      return;
    }
    if (fayl.size > 10 * 1024 * 1024) {
      holat('Rasm juda katta (10 MB dan oshmasin)', true);
      e.target.value = '';
      return;
    }
    try {
      yangiRasm = await rasmniSiq(fayl);
      rasmTozalandi = false;
      $('f-url').value = '';
      $('rasm-old').style.backgroundImage = '';
      $('rasm-old').classList.remove('bor');
      S.rasmQoy($('rasm-old'), yangiRasm);
      holat('Rasm tayyor');
    } catch (xato) {
      holat('Rasmni o‘qib bo‘lmadi', true);
    }
  });

  $('f-url').addEventListener('input', e => {
    const manzil = e.target.value.trim();
    if (!/^https?:\/\//i.test(manzil)) return;
    yangiRasm = null;
    rasmTozalandi = false;
    $('f-rasm').value = '';
    $('rasm-old').style.backgroundImage = '';
    $('rasm-old').classList.remove('bor');
    S.rasmQoy($('rasm-old'), manzil);
  });

  $('rasm-tozalash').addEventListener('click', () => {
    yangiRasm = null;
    rasmTozalandi = true;
    $('f-rasm').value = '';
    $('f-url').value = '';
    $('rasm-old').style.backgroundImage = '';
    $('rasm-old').classList.remove('bor');
    holat('Rasm olib tashlandi — saqlaganda tasdiqlanadi');
  });

  $('kitob-forma').addEventListener('submit', e => {
    e.preventDefault();

    const nom = $('f-nom').value.trim();
    const muallif = $('f-muallif').value.trim();
    const narx = Number($('f-narx').value);
    const janr = $('f-janr').value;
    const url = $('f-url').value.trim();
    const tavsif = $('f-tavsif').value.trim();

    if (!nom || !muallif) return holat('Kitob nomi va muallifni kiriting', true);
    if (!(narx >= 0) || !Number.isFinite(narx)) return holat('Narxni to‘g‘ri kiriting', true);

    if (tahrir) {
      const k = kitoblar.find(x => x.id === tahrir);
      if (!k) return;
      k.nom = nom;
      k.muallif = muallif;
      k.narx = narx;
      k.janr = janr;
      k.tavsif = tavsif;
      if (yangiRasm) k.rasm = yangiRasm;
      else if (url) k.rasm = url;
      else if (rasmTozalandi) k.rasm = '';
      holat('«' + nom + '» yangilandi');
    } else {
      kitoblar.push({
        id: S.yangiId(),
        nom: nom,
        muallif: muallif,
        narx: narx,
        janr: janr,
        rasm: yangiRasm || url || '',
        tavsif: tavsif
      });
      holat('«' + nom + '» qo‘shildi');
    }

    saqla();
    formaTozala();
    royxatChiz();
  });

  function kitobniOchir(id, nom) {
    if (!confirm('«' + (nom || 'Kitob') + '» o‘chirilsinmi?')) return;
    kitoblar = kitoblar.filter(k => k.id !== id);
    if (tahrir === id) formaTozala();
    saqla();
    royxatChiz();
    holat('Kitob o‘chirildi');
  }

  $('yangi-tugma').addEventListener('click', () => {
    formaTozala();
    royxatChiz();
    $('f-nom').focus();
    $('kitob-forma').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('bekor').addEventListener('click', () => formaTozala());

  // ---------- Eksport / import ----------
  $('eksport').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(kitoblar, null, 2) + '\n'], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kitoblar.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    holat('kitoblar.json yuklab olindi');
  });

  $('import-fayl').addEventListener('change', async e => {
    const fayl = e.target.files && e.target.files[0];
    if (!fayl) return;
    try {
      const data = JSON.parse(await fayl.text());
      if (!Array.isArray(data)) throw new Error('massiv emas');
      kitoblar = data.map(k => Object.assign({}, k, { id: k.id || S.yangiId() }));
      saqla();
      formaTozala();
      royxatChiz();
      holat('Import qilindi: ' + data.length + ' kitob');
    } catch (xato) {
      holat('Fayl noto‘g‘ri JSON', true);
    }
    e.target.value = '';
  });

  $('standart').addEventListener('click', () => {
    if (!confirm('Brauzerdagi barcha o‘zgarishlar bekor qilinadi. Davom etasizmi?')) return;
    S.tozalash();
    kitoblar = nusxa(boshlangich);
    manba = 'standart';
    formaTozala();
    royxatChiz();
    holat('O‘zgarishlar bekor qilindi');
  });

  // ---------- GitHub ----------
  const ghJurnal = $('gh-jurnal');

  function ghLog(matn, xato) {
    ghJurnal.hidden = false;
    const qator = document.createElement('div');
    qator.textContent = matn;
    if (xato) qator.className = 'xato';
    ghJurnal.appendChild(qator);
    ghJurnal.scrollTop = ghJurnal.scrollHeight;
  }

  function ghSozlamaOqi() {
    return {
      token: $('gh-token').value.trim(),
      owner: $('gh-owner').value.trim(),
      repo: $('gh-repo').value.trim(),
      branch: $('gh-branch').value.trim() || 'main'
    };
  }

  function ghSozlamaSaqlash(sozlama) {
    localStorage.setItem(GH_KALIT, JSON.stringify(sozlama));
  }

  try {
    const saqlangan = JSON.parse(localStorage.getItem(GH_KALIT) || '{}');
    if (saqlangan.token) $('gh-token').value = saqlangan.token;
    if (saqlangan.owner) $('gh-owner').value = saqlangan.owner;
    if (saqlangan.repo) $('gh-repo').value = saqlangan.repo;
    if (saqlangan.branch) $('gh-branch').value = saqlangan.branch;
  } catch (xato) {
    /* sozlamalar buzilgan — e'tiborsiz qoldiramiz */
  }

  function b64utf8(matn) {
    const baytlar = new TextEncoder().encode(matn);
    let bin = '';
    for (let i = 0; i < baytlar.length; i++) bin += String.fromCharCode(baytlar[i]);
    return btoa(bin);
  }

  function ghUrl(sozlama, yol) {
    const manzil = yol.split('/').map(encodeURIComponent).join('/');
    return 'https://api.github.com/repos/' + encodeURIComponent(sozlama.owner) + '/' +
      encodeURIComponent(sozlama.repo) + '/contents/' + manzil;
  }

  async function ghFaylYoz(sozlama, yol, base64, xabar) {
    const sarlavha = {
      Authorization: 'Bearer ' + sozlama.token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
    const url = ghUrl(sozlama, yol);

    let sha;
    const joriy = await fetch(url + '?ref=' + encodeURIComponent(sozlama.branch), {
      headers: sarlavha,
      cache: 'no-store'
    });
    if (joriy.ok) {
      const data = await joriy.json();
      sha = data.sha;
    } else if (joriy.status !== 404) {
      throw new Error('GitHub o‘qish: ' + joriy.status + ' ' + (await joriy.text()).slice(0, 200));
    }

    const javob = await fetch(url, {
      method: 'PUT',
      headers: Object.assign({ 'Content-Type': 'application/json' }, sarlavha),
      body: JSON.stringify(Object.assign(
        { message: xabar, content: base64, branch: sozlama.branch },
        sha ? { sha: sha } : {}
      ))
    });
    if (!javob.ok) {
      throw new Error('GitHub yozish: ' + javob.status + ' ' + (await javob.text()).slice(0, 300));
    }
    return javob.json();
  }

  $('gh-yuborish').addEventListener('click', async () => {
    const sozlama = ghSozlamaOqi();
    if (!sozlama.token) {
      ghJurnal.hidden = false;
      ghJurnal.textContent = '';
      return ghLog('Avval GitHub token kiriting.', true);
    }
    if (!sozlama.owner || !sozlama.repo) {
      ghJurnal.hidden = false;
      ghJurnal.textContent = '';
      return ghLog('Repo egasi va nomini kiriting.', true);
    }

    ghSozlamaSaqlash(sozlama);
    const tugma = $('gh-yuborish');
    tugma.disabled = true;
    ghJurnal.hidden = false;
    ghJurnal.textContent = '';

    try {
      const yuboriladigan = nusxa(kitoblar);
      let rasmSoni = 0;

      for (const k of yuboriladigan) {
        if (k.rasm && k.rasm.indexOf('data:image/') === 0) {
          rasmSoni++;
          const nom = 'rasmlar/kitoblar/' + (k.id || S.yangiId()) + '-' + Date.now() + '.jpg';
          ghLog('Rasm yuklanmoqda: ' + k.nom + ' …');
          await ghFaylYoz(sozlama, nom, k.rasm.split(',')[1], 'Rasm: ' + (k.nom || 'kitob'));
          k.rasm = nom;
          ghLog('✓ ' + nom);
        }
      }

      ghLog('kitoblar.json yozilmoqda …');
      await ghFaylYoz(
        sozlama,
        'kitoblar.json',
        b64utf8(JSON.stringify(yuboriladigan, null, 2) + '\n'),
        'Kitoblar ro‘yxatini yangilash'
      );
      ghLog('✓ kitoblar.json');

      kitoblar = yuboriladigan;
      saqla();
      royxatChiz();
      ghLog('Tayyor! ' + (rasmSoni ? rasmSoni + ' rasm va ' : '') + 'ro‘yxat yuborildi.');
      ghLog('GitHub Pages 1–2 daqiqada yangilanadi.');
      holat('GitHub’ga muvaffaqiyatli yuborildi');
    } catch (xato) {
      ghLog('Xato: ' + xato.message, true);
      holat('Yuborishda xato — jurnalni ko‘ring', true);
    } finally {
      tugma.disabled = false;
    }
  });

  // ---------- Boshlash ----------
  const dastlabki = await S.olish();
  kitoblar = dastlabki.kitoblar;
  boshlangich = nusxa(dastlabki.kitoblar);
  manba = dastlabki.manba;
  formaTozala();
  royxatChiz();
})();
