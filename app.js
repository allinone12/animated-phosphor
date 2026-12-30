const icons = [
  { id: 'bell', name: 'Bell', motion: 'bell' },
  { id: 'heart', name: 'Heart', motion: 'heart' },
  { id: 'magnifying-glass', name: 'Magnifying glass', motion: 'search' },
  { id: 'arrow-right', name: 'Arrow right', motion: 'arrow' },
  { id: 'star', name: 'Star', motion: 'star' },
  { id: 'paper-plane-tilt', name: 'Paper plane', motion: 'plane' },
  { id: 'lightning', name: 'Lightning', motion: 'lightning' }
];
const motions = {
  bell: '0%,100%{transform:rotate(0)}20%{transform:rotate(18deg)}40%{transform:rotate(-15deg)}60%{transform:rotate(10deg)}80%{transform:rotate(-5deg)}',
  heart: '0%,100%{transform:scale(1)}30%{transform:scale(1.2)}55%{transform:scale(.94)}75%{transform:scale(1.1)}',
  search: '0%,100%{transform:rotate(0) translate(0)}50%{transform:rotate(-12deg) translate(-3px,-3px)}',
  arrow: '0%,100%{transform:translateX(0)}50%{transform:translateX(9px)}',
  star: '0%,100%{transform:rotate(0) scale(1)}50%{transform:rotate(35deg) scale(1.16)}',
  plane: '0%,100%{transform:translate(0,0)}50%{transform:translate(8px,-8px)}',
  lightning: '0%,100%{transform:scale(1)}25%{transform:scale(1.15) rotate(8deg)}50%{transform:scale(.94) rotate(-5deg)}'
};
const grid = document.querySelector('#grid');
const dialog = document.querySelector('#modal');
const search = document.querySelector('#search');
const weight = document.querySelector('#weight');
let artwork = {};
let selected;
function makeIcon(item) { return artwork[item.id][weight.value].replace('<svg ', `<svg class="icon" style="--motion:${item.motion}" aria-hidden="true" `); }
function render() {
  const query = search.value.trim().toLowerCase();
  const matching = icons.filter(i => i.name.toLowerCase().includes(query));
  grid.innerHTML = matching.map(i => `<button class="card" data-id="${i.id}" aria-label="View ${i.name}"><div class="card-art">${makeIcon(i)}</div><div class="card-label">${i.name}<span>↗</span></div></button>`).join('');
  document.querySelector('#empty').hidden = matching.length > 0;
}
function show(item) {
  selected = item;
  document.querySelector('#detail-name').textContent = item.name;
  document.querySelector('#detail-index').textContent = String(icons.indexOf(item) + 1).padStart(2, '0');
  document.querySelector('#detail-preview').innerHTML = makeIcon(item);
  updateColor();
  dialog.showModal();
}
function updateColor() { document.querySelector('#detail-preview').style.color = document.querySelector('#color').value; }
function svgExport() {
  const color = document.querySelector('#color').value;
  const size = document.querySelector('#size').value;
  const content = artwork[selected.id][weight.value].match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="${size}" height="${size}" fill="${color}">\n<style>@keyframes motion{${motions[selected.motion]}} .animated{transform-origin:128px 128px;animation:motion .8s ease-in-out infinite}@media(prefers-reduced-motion:reduce){.animated{animation:none}}</style>\n<g class="animated">${content}</g>\n</svg>`;
}
function toast(message) { const el = document.querySelector('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2200); }
search.addEventListener('input', render);
weight.addEventListener('change', () => { render(); if (selected && dialog.open) { document.querySelector('#detail-preview').innerHTML = makeIcon(selected); updateColor(); } });
document.addEventListener('keydown', e => { if(e.key === '/' && !dialog.open && document.activeElement !== search) { e.preventDefault(); search.focus(); } });
grid.addEventListener('click', e => { const card = e.target.closest('[data-id]'); if(card) show(icons.find(i => i.id === card.dataset.id)); });
document.querySelector('#close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => { if(e.target === dialog) dialog.close(); });
document.querySelector('#color').addEventListener('input', updateColor);
document.querySelector('#download').addEventListener('click', () => { const url = URL.createObjectURL(new Blob([svgExport()], {type:'image/svg+xml'})); const a = document.createElement('a'); a.href = url; a.download = `${selected.id}-${weight.value}-animated.svg`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); });
document.querySelector('#copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(svgExport()); toast('SVG copied to clipboard'); } catch { toast('Copy unavailable — try downloading instead'); } });
fetch('icons.json').then(response => { if (!response.ok) throw new Error('Could not load icons'); return response.json(); }).then(data => { artwork = data; render(); }).catch(() => { grid.textContent = 'Could not load icons. Please refresh the page.'; });
