const byId = (id) => document.getElementById(id);
const put = (id, value) => { byId(id).textContent = value; };
const data = JSON.parse(byId('atlas-data').textContent);
const form = byId('atlas-form');
const input = byId('dob');
const result = byId('result');
const nodes = Array.from(document.querySelectorAll('.orbit-node'));
const seasons = ['hiver','hiver','printemps','printemps','printemps','ete','ete','ete','automne','automne','automne','hiver'];
const seasonNames = { hiver: 'Hiver', printemps: 'Printemps', ete: 'Été', automne: 'Automne' };
const angles = ['Personnel', 'Relationnel', 'Professionnel'];
let months = [];
let selected = 0;
let angle = 0;

function reduce22(value) {
  while (value > 22) value = [...String(value)].reduce((sum, digit) => sum + Number(digit), 0);
  return value;
}

function cardAt(id, number) {
  // La planche est la même pour tous : le profil ne change aucune URL d’image.
  const svg = byId(id);
  const i = number - 1;
  svg.setAttribute('aria-label', data.arch[number].name);
  svg.setAttribute('viewBox', `${(i % 6) * 140} ${Math.floor(i / 6) * 236} 140 236`);
}

function paintMonth(index, announce = true) {
  selected = (index + months.length) % months.length;
  const { name, n, number, ciel } = months[selected];
  const arc = data.arch[number];
  const season = seasons[selected];
  const chapter = byId('month-panel');
  chapter.classList.remove(...Object.keys(seasonNames));
  chapter.classList.add(season);
  nodes.forEach((node, i) => node.setAttribute('aria-pressed', String(i === selected)));
  put('month-index', `CHAPITRE ${String(n).padStart(2, '0')} / 12`);
  put('season', `${seasonNames[season]} · 2027`);
  put('month-title', name);
  put('month-arc', `${number} · ${arc.name}`);
  put('month-theme', data.readings[number - 1][0]);
  put('month-reading', data.readings[number - 1][angle + 1]);
  put('month-strength', `Atout : ${arc.force}.`);
  put('month-shadow', `Vigilance : ${arc.shadow}.`);
  put('orbit-month', name);
  put('orbit-value', number);
  cardAt('month-card', number);
  put('month-sky-theme', ciel.titre);
  byId('month-sky-link').href = `#ciel-mois-${n}`;
  if (announce) put('atlas-status', `${name}, ${number} — ${arc.name}. ${angles[angle]} : ${data.readings[number - 1][angle + 1]}`);
}

function renderPrint() {
  const blocks = months.map(({name, number, ciel}) => {
    const article = document.createElement('article');
    const h3 = document.createElement('h3');
    h3.textContent = `${name} · ${number} — ${data.arch[number].name}`;
    const text = document.createElement('p');
    text.textContent = `${angles[angle]} : ${data.readings[number - 1][angle + 1]}`;
    const sky = document.createElement('p');
    sky.textContent = `Lecture du ciel · ${ciel.titre} — ${ciel.geste}`;
    article.append(h3, text, sky);
    return article;
  });
  byId('print-months').replaceChildren(...blocks);
}

function openAtlas(iso, demo = false) {
  const [year, month, day] = iso.split('-').map(Number);
  const path = reduce22(reduce22(day) + reduce22(month) + reduce22(year));
  const annual = reduce22(reduce22(day) + reduce22(month) + data.yearNumber);
  months = data.months.map(m => ({ ...m, number: reduce22(path * m.n) }));
  nodes.forEach((node, i) => {
    const { name, number } = months[i];
    node.querySelector('strong').textContent = number;
    node.setAttribute('aria-label', `${name} : ${number}, ${data.arch[number].name}`);
  });
  byId('orbit-shape').setAttribute('points', months.map(({number}, i) => {
    const r = 52 + (number / 22) * 72;
    const theta = i * Math.PI / 6;
    return `${(200 + r * Math.sin(theta)).toFixed(1)},${(200 - r * Math.cos(theta)).toFixed(1)}`;
  }).join(' '));
  put('mode', demo ? 'Exemple · ANNÉE PERSONNELLE' : 'VOTRE ANNÉE PERSONNELLE');
  put('year-title', `${annual} · ${data.arch[annual].name}`);
  put('life', path);
  put('life-line', data.arch[path].name);
  cardAt('year-card', annual);
  result.hidden = false;
  const headingAccent = document.createElement('em');
  headingAccent.textContent = demo ? 'd’atlas' : '2027';
  byId('result-title').replaceChildren(demo ? 'Un exemple ' : 'Votre atlas ', headingAccent);
  updateAnnual(annual);
  result.dataset.annual = String(annual);
  paintMonth(0, false);
  renderPrint();
  byId('result-title').focus({ preventScroll: true });
  result.scrollIntoView({ block: 'start' });
}

function updateAnnual(annual) {
  put('year-line', data.readings[annual - 1][angle + 1]);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (form.reportValidity()) openAtlas(input.value);
});
byId('demo').addEventListener('click', () => openAtlas('1990-06-25', true));
form.querySelector('button[type="submit"]').disabled = false;
byId('demo').disabled = false;
const today = new Date();
input.max = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
nodes.forEach(node => node.addEventListener('click', () => {
  paintMonth(Number(node.dataset.month));
  if (window.matchMedia('(max-width: 730px)').matches) {
    byId('month-title').focus({ preventScroll: true });
    byId('month-panel').scrollIntoView({ block: 'start' });
  }
}));
byId('previous').addEventListener('click', () => paintMonth(selected - 1));
byId('next').addEventListener('click', () => paintMonth(selected + 1));
document.querySelectorAll('input[name="angle"]').forEach(radio => radio.addEventListener('change', () => {
  angle = Number(radio.value);
  updateAnnual(Number(result.dataset.annual));
  paintMonth(selected);
  renderPrint();
}));
byId('print').addEventListener('click', () => window.print());

function openSkyMonth(hash) {
  if (!/^#ciel-mois-(?:[1-9]|1[0-2])$/.test(hash)) return;
  const panel = byId(hash.slice(1));
  if (panel instanceof HTMLDetailsElement) panel.open = true;
}
byId('month-sky-link').addEventListener('click', event => openSkyMonth(event.currentTarget.hash));
window.addEventListener('hashchange', () => openSkyMonth(location.hash));
openSkyMonth(location.hash);
