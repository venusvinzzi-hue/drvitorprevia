function finishPreloader() {
  const screen = document.getElementById('preloader');
  const progress = screen.querySelector('progress');
  const percent = screen.querySelector('span');
  const setProgress = value => {
    progress.value = value;
    percent.textContent = value + '%';
  };
  const hero = document.querySelector('.molar');
  const resources = [Promise.resolve(), document.fonts.ready, hero.decode()];
  let complete = 0;
  const tasks = resources.map(resource => Promise.resolve(resource).catch(() => {}).then(() => {
    complete++;
    if (complete < resources.length) setProgress(Math.round(100 * complete / resources.length));
  }));
  const minimum = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 520;
  Promise.all([...tasks, new Promise(resolve => setTimeout(resolve, minimum))]).then(() => {
    setProgress(100);
    screen.classList.add('ready');
    setTimeout(() => { screen.hidden = true; }, 250);
  });
}
finishPreloader();
// Preencha apenas com dados e imagens autorizados. As imagens ficam na pasta assets.
// casos: { titulo, descricao, antes, depois }; ambientes: { src, legenda };
// depoimentos: { texto, nome, avaliacao } (avaliacao é opcional).
const conteudo = {
  profissional: { nome: '', cro: '', formacao: '', foto: '' },
  casos: [],
  ambientes: [],
  depoimentos: []
};
const $ = selector => document.querySelector(selector);
const menu = $('.menu');
function closeMenu() {
  $('#nav').classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', String($('#nav').classList.toggle('open')));
});
$('#nav').addEventListener('click', closeMenu);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('#nav').classList.contains('open')) {
    closeMenu();
    menu.focus();
  }
});
const form = $('form');
const phone = form.elements.telefone;
function validatePhone() {
  const digits = phone.value.replace(/\D/g, '');
  const valid = /^[+\d\s().-]+$/.test(phone.value) && /^(?:55)?[1-9]\d{9,10}$/.test(digits);
  phone.setCustomValidity(valid ? '' : 'Informe o WhatsApp com DDD, por exemplo (32) 99999-9999.');
}
phone.addEventListener('input', validatePhone);
document.querySelectorAll('[data-area]').forEach(link => {
  link.addEventListener('click', () => {
    form.elements.area.selectedIndex = Number(link.dataset.area) + 1;
  });
});
form.addEventListener('submit', event => {
  event.preventDefault();
  validatePhone();
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const message = [
    'Olá! Meu nome é ' + values.get('nome').trim() + '.',
    'Gostaria de obter informações sobre ' + values.get('area') + '.',
    'Meu WhatsApp é ' + values.get('telefone').trim() + '.',
    values.get('mensagem').trim(),
    'Gostaria de saber mais sobre o agendamento de uma avaliação.'
  ].filter(Boolean).join('\n\n');
  location.assign(form.action + '?text=' + encodeURIComponent(message));
});
document.querySelectorAll('.compare').forEach(compare => {
  compare.querySelector('input').addEventListener('input', event => {
    compare.style.setProperty('--split', event.target.value + '%');
  });
});
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function photo(src, alt) {
  const img = new Image();
  img.src = src;
  img.alt = alt;
  img.loading = 'lazy';
  return img;
}
if (conteudo.ambientes.length) {
  $('#gallery').replaceChildren(...conteudo.ambientes.map(item => photo(item.src, item.legenda)));
}
let current = 0;
function showReview(step) {
  const items = conteudo.depoimentos;
  current = (current + step + items.length) % items.length;
  const item = items[current];
  $('#review').replaceChildren(element('blockquote', item.texto), element('p', [item.nome, item.avaliacao].filter(Boolean).join(' · ')));
}
if (conteudo.depoimentos.length) {
  showReview(0);
  $('#reviewNav').hidden = conteudo.depoimentos.length < 2;
  $('#prev').onclick = () => showReview(-1);
  $('#next').onclick = () => showReview(1);
}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => {
      entry.target.classList.add('arrive');
      observer.unobserve(entry.target);
    });
  });
  document.querySelectorAll('.service,.section h2').forEach(node => observer.observe(node));
}
