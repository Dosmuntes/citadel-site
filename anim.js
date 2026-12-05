// Petites animations des tableaux de bord : chiffres qui montent, nuage de mots qui suit la souris.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fait monter (ou descendre) le chiffre affiché jusqu'à n. */
export function countTo(el, n) {
  const from = Number(el.dataset.n ?? 0);
  el.dataset.n = n;
  if (calm || from === n || document.hidden) return void (el.textContent = n); // onglet caché : pas d'animation, le bon chiffre tout de suite
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / 600);
    el.textContent = Math.round(from + (n - from) * (1 - (1 - p) ** 3));
    if (p < 1 && Number(el.dataset.n) === n) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Nuage de mots : words = [{ key, label, n }] ; plus n est grand, plus le mot est gros. Un clic appelle onPick(key). */
export function cloud(el, words, onPick) {
  const sig = JSON.stringify(words);
  if (el.dataset.sig === sig) return; // rien n'a changé : on ne relance pas l'animation
  el.dataset.sig = sig;
  const max = Math.max(1, ...words.map((w) => w.n));
  const tones = ['var(--coral)', 'var(--cream)', 'var(--pink)', '#F4B860'];
  el.innerHTML = words.map((w, i) => `<button type="button" data-key="${w.key}" title="${w.label} : ${w.n}" style="font-size:${Math.round(15 + 50 * Math.sqrt(w.n / max))}px;color:${tones[i % tones.length]};--d:${(0.4 + ((i * 37) % 10) / 10).toFixed(1)};animation-delay:-${(i * 0.7).toFixed(1)}s">${w.label}<sup>${w.n}</sup></button>`).join('')
    || '<p class="empty">Aucun incident sur la période.</p>';
  el.onclick = (e) => { const b = e.target.closest('[data-key]'); if (b) onPick(b.dataset.key); };
  el.onpointermove = (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(2));
    el.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(2));
  };
  el.onpointerleave = () => { el.style.setProperty('--mx', 0); el.style.setProperty('--my', 0); };
}
