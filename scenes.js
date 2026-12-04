// Page d'accueil : scènes animées (téléphones, tablette) et témoignages venus de l'application.
(function () {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Chaque scène passe par ses étapes (data-step = 1, 2, 3…) et recommence ; sans animation, on montre la fin.
  const timers = new Map();
  function play(scene) {
    const n = Number(scene.dataset.steps) || 3;
    clearInterval(timers.get(scene));
    let step = still ? n : 1;
    scene.dataset.step = step;
    if (still) return;
    timers.set(scene, setInterval(() => {
      step = step >= n ? 1 : step + 1;
      scene.dataset.step = step;
    }, 3200));
  }
  document.querySelectorAll('.scene').forEach((s) => { if (!s.hidden) play(s); });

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

  // Témoignages réels (prénom, ville, texte, photo) : ils remplacent les exemples dès qu'il y en a.
  const cfg = window.CITADEL;
  if (!cfg || !cfg.url) return;
  fetch(cfg.url + '/rest/v1/rpc/public_testimonies', {
    method: 'POST',
    headers: { apikey: cfg.key, Authorization: 'Bearer ' + cfg.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ n: 9 }),
  }).then((r) => (r.ok ? r.json() : [])).then((list) => {
    if (!Array.isArray(list) || !list.length) return;
    const grid = document.getElementById('tem-grid');
    const examples = [...grid.querySelectorAll('.example')];
    // Les vrais d'abord ; les exemples complètent jusqu'à six, puis disparaissent.
    examples.slice(0, Math.min(examples.length, list.length)).reverse().forEach((e) => e.remove());
    if (list.length >= examples.length) document.getElementById('tem-intro').hidden = true;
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
      grid.insertBefore(a, grid.querySelector('.example'));
    });
  }).catch(() => {});
})();
