const tabs = [...document.querySelectorAll('.tool-choice')];
const panels = [...document.querySelectorAll('.panel')];
const search = document.getElementById('tool-search');
const count = document.getElementById('tool-count');
const noResults = document.getElementById('no-results');

function activateTool(id) {
  const target = document.getElementById(id);
  const button = tabs.find(tab => tab.dataset.panel === id);
  if (!target || !button || button.hidden) return;
  tabs.forEach(tab => {
    const active = tab === button;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  panels.forEach(panel => panel.classList.toggle('active', panel === target));
}

tabs.forEach(tab => tab.addEventListener('click', () => activateTool(tab.dataset.panel)));

search.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();
  let visible = 0;
  tabs.forEach(tab => {
    const match = `${tab.textContent} ${tab.dataset.search}`.toLowerCase().includes(query);
    tab.hidden = !match;
    if (match) visible++;
  });
  count.textContent = `${visible} ${visible === 1 ? 'TOOL' : 'TOOLS'} AVAILABLE`;
  noResults.hidden = visible !== 0;
  if (visible && tabs.find(tab => tab.classList.contains('active') && !tab.hidden) === undefined) {
    activateTool(tabs.find(tab => !tab.hidden).dataset.panel);
  }
});
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault(); search.focus();
  }
});

const themeButton = document.getElementById('theme-toggle');
const savedTheme = localStorage.getItem('toolnest-theme');
if (savedTheme === 'light') document.body.classList.add('light');
function updateThemeButton() {
  const light = document.body.classList.contains('light');
  themeButton.textContent = light ? '☾' : '☼';
  themeButton.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
  document.querySelector('meta[name="theme-color"]').content = light ? '#f4f7f1' : '#101b18';
}
updateThemeButton();
themeButton.addEventListener('click', () => {
  document.body.classList.toggle('light');
  localStorage.setItem('toolnest-theme', document.body.classList.contains('light') ? 'light' : 'dark');
  updateThemeButton();
});

const format = number => new Intl.NumberFormat(undefined, { maximumFractionDigits: 8 }).format(number);
document.getElementById('calculate-percent').addEventListener('click', () => {
  const p = document.getElementById('percent-value'), n = document.getElementById('percent-total'), out = document.getElementById('percent-result');
  if (p.value === '' || n.value === '') { out.textContent = 'Please enter both numbers to continue.'; return; }
  out.textContent = `${p.value}% of ${format(Number(n.value))} = ${format(Number(p.value) / 100 * Number(n.value))}`;
});
document.getElementById('calculate-age').addEventListener('click', () => {
  const value = document.getElementById('birth-date').value, out = document.getElementById('age-result');
  if (!value) { out.textContent = 'Choose a date of birth first.'; return; }
  const birth = new Date(`${value}T00:00:00`), today = new Date();
  if (birth > today) { out.textContent = 'The date cannot be in the future.'; return; }
  let years = today.getFullYear() - birth.getFullYear(), months = today.getMonth() - birth.getMonth(), days = today.getDate() - birth.getDate();
  if (days < 0) { months--; days += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); }
  if (months < 0) { years--; months += 12; }
  out.textContent = `${years} years, ${months} months and ${days} days`;
});
const metres = {m:1,km:1000,cm:.01,mm:.001,mi:1609.344,ft:.3048,in:.0254};
const unitNames = {m:'metres',km:'kilometres',cm:'centimetres',mm:'millimetres',mi:'miles',ft:'feet',in:'inches'};
document.getElementById('calculate-unit').addEventListener('click', () => {
  const input = document.getElementById('unit-value'), out = document.getElementById('unit-result');
  if (input.value === '') { out.textContent = 'Enter a value to convert.'; return; }
  const from = document.getElementById('from-unit').value, to = document.getElementById('to-unit').value;
  out.textContent = `${format(Number(input.value))} ${unitNames[from]} = ${format(Number(input.value) * metres[from] / metres[to])} ${unitNames[to]}`;
});
document.getElementById('calculate-discount').addEventListener('click', () => {
  const price = document.getElementById('original-price'), rate = document.getElementById('discount-rate'), out = document.getElementById('discount-result');
  if (price.value === '' || rate.value === '') { out.textContent = 'Enter both the original price and discount.'; return; }
  const p = Number(price.value), d = Number(rate.value);
  if (p < 0 || d < 0 || d > 100) { out.textContent = 'Enter a price of 0 or more and a discount from 0% to 100%.'; return; }
  const saved = p * d / 100;
  out.textContent = `Sale price: ${format(p - saved)} · You save: ${format(saved)}`;
});
document.getElementById('calculate-average').addEventListener('click', () => {
  const raw = document.getElementById('average-values').value.trim(), out = document.getElementById('average-result');
  if (!raw) { out.textContent = 'Enter at least two numbers.'; return; }
  const parts = raw.split(/[\s,;]+/).filter(Boolean), nums = parts.map(Number);
  if (nums.length === 0 || nums.some(n => !Number.isFinite(n))) { out.textContent = 'Please use numbers separated by commas or spaces.'; return; }
  out.textContent = `Average: ${format(nums.reduce((a,b) => a+b, 0) / nums.length)} · ${nums.length} number(s)`;
});
const wordText = document.getElementById('word-text');
function updateWordStats() {
  const value = wordText.value;
  const words = value.trim() ? value.trim().split(/\s+/u).length : 0;
  document.getElementById('word-count').textContent = format(words);
  document.getElementById('char-count').textContent = format(value.length);
  document.getElementById('char-no-space').textContent = format(value.replace(/\s/g, '').length);
}
wordText.addEventListener('input', updateWordStats);
document.getElementById('year').textContent = new Date().getFullYear();
