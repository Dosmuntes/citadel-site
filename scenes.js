// Page d'accueil : scènes animées (téléphones, tablette) et témoignages venus de l'application.
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Chaque scène passe par ses étapes (data-step = 1, 2, 3…) et recommence ; un clic sur une étape y va.
  // Sans animation, on montre la dernière étape et on avance seulement au clic.
  const DUR = 3800;
  const timers = new Map();
  function play(scene, from) {
    const n = Number(scene.dataset.steps) || 3;
    clearInterval(timers.get(scene));
    let step = from || (still ? n : 1);
    scene.dataset.step = step;
    scene.style.setProperty('--dur', DUR + 'ms');
    if (still) { scene.classList.add('paused'); return; }
    timers.set(scene, setInterval(() => {
      step = step >= n ? 1 : step + 1;
      scene.dataset.step = step;
    }, DUR));
  }
  document.querySelectorAll('.scene').forEach((s) => {
    if (!s.hidden) play(s);
    s.addEventListener('click', (e) => {
      const b = e.target.closest('[data-go]');
      if (b) play(s, Number(b.dataset.go));
    });
  });

  // Onglets des scènes de quartier.
  const tabs = [...document.querySelectorAll('.tabs [data-scene]')];
  tabs.forEach((b) => b.addEventListener('click', () => {
    tabs.forEach((x) => {
      const on = x === b;
      x.setAttribute('aria-selected', on);
      const sc = document.getElementById(x.dataset.scene);
      sc.hidden = !on;
      if (on) play(sc); else clearInterval(timers.get(sc));
    });
  }));

  // Témoignages réels (prénom, ville, texte, photo), écrits dans l'application. Aucun exemple inventé.
  const cfg = window.CITADEL;
  if (!cfg || !cfg.url) return;
  fetch(cfg.url + '/rest/v1/rpc/public_testimonies', {
    method: 'POST',
    headers: { apikey: cfg.key, Authorization: 'Bearer ' + cfg.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ n: 9 }),
  }).then((r) => (r.ok ? r.json() : [])).then((list) => {
    if (!Array.isArray(list) || !list.length) return;
    const grid = document.getElementById('tem-grid');
    document.getElementById('tem-empty').hidden = true;
    list.forEach((t, i) => {
      const a = document.createElement('article');
      a.className = 'tem';
      const p = document.createElement('p');
      p.textContent = t.body;
      const f = document.createElement('footer');
      let pic;
      if (t.avatar_url) {
        pic = document.createElement('img');
        pic.className = 'ini';
        pic.src = t.avatar_url;
        pic.alt = '';
        pic.loading = 'lazy';
      } else {
        pic = document.createElement('span');
        pic.className = 'ini';
        pic.style.setProperty('--h', (i * 67) % 360);
        pic.textContent = (t.first_name || '?').charAt(0).toUpperCase();
      }
      const who = document.createElement('span');
      const b = document.createElement('b');
      b.textContent = t.first_name || '';
      who.append(b, ' ' + (t.city || ''));
      f.append(pic, who);
      if (t.likes) {
        const l = document.createElement('em');
        l.className = 'likes';
        l.textContent = '❤️ ' + t.likes;
        f.append(l);
      }
      a.append(p, f);
      grid.append(a);
    });
  }).catch(() => {});
})();
