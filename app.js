const menu = document.querySelector('.menu');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const stage = document.querySelector('.stage');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
stage.addEventListener('pointermove', event => {
  if (motion.matches || event.pointerType !== 'mouse') return;
  const bounds = stage.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  stage.style.setProperty('--x', `${-y * 22}deg`);
  stage.style.setProperty('--y', `${x * 26}deg`);
});
stage.addEventListener('pointerleave', () => {
  stage.style.removeProperty('--x');
  stage.style.removeProperty('--y');
});

const form = document.querySelector('#brief-form');
const result = document.querySelector('#result');
const brief = document.querySelector('#brief');
const feedback = document.querySelector('#feedback');
const serviceField = form.elements.namedItem('service');

function clearBrief() {
  result.hidden = true;
  brief.value = '';
  feedback.textContent = '';
}

for (const link of document.querySelectorAll('[data-service]')) {
  link.addEventListener('click', () => {
    serviceField.value = link.dataset.service;
    clearBrief();
  });
}
form.addEventListener('input', clearBrief);
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  for (const name of ['name', 'details']) {
    if (data.get(name).trim()) continue;
    const field = form.elements.namedItem(name);
    field.setCustomValidity('Please enter a value here.');
    field.reportValidity();
    field.addEventListener('input', () => field.setCustomValidity(''), { once: true });
    return;
  }
  const company = data.get('company').trim();
  brief.value = [
    'B&H Ventures — Project enquiry',
    `Name: ${data.get('name').trim()}`,
    `Email: ${data.get('email').trim()}`,
    ...(company ? [`Organisation: ${company}`] : []),
    `Service: ${data.get('service')}`,
    '',
    'Project details',
    data.get('details').trim()
  ].join('\n');
  result.hidden = false;
  brief.focus();
  feedback.textContent = 'Your brief is ready to copy or download.';
});

document.querySelector('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(brief.value);
    feedback.textContent = 'Brief copied.';
  } catch {
    brief.focus();
    brief.select();
    feedback.textContent = 'Your brief is selected. Use your device’s Copy command.';
  }
});
document.querySelector('#download').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([brief.value], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'BH-Ventures-Project-Brief.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  feedback.textContent = 'Your brief download has started.';
});
