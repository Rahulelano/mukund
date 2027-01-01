const menu = document.getElementById('menu'), nav = document.getElementById('nav');
menu?.addEventListener('click', () => menu.setAttribute('aria-expanded', nav.classList.toggle('open')));

// Enquiry form: opens WhatsApp with the trip details filled in. Nothing is stored on the site.
document.querySelectorAll('form[data-wa]').forEach(form => {
  const date = form.elements.date, d = new Date();
  date.min = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const lines = [...form.querySelectorAll('[data-label]')].filter(f => f.value.trim()).map(f => f.dataset.label + ': ' + f.value.trim());
    window.open('https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent('Hello Mukund Tours & Travels, I would like a quote.\n' + lines.join('\n')), '_blank', 'noopener');
  });
});

// Region filter on the destinations page
const filters = document.querySelectorAll('[data-filter]');
filters.forEach(b => b.addEventListener('click', () => {
  filters.forEach(x => x.setAttribute('aria-pressed', x === b));
  document.querySelectorAll('[data-region]').forEach(c => { c.hidden = b.dataset.filter !== 'all' && c.dataset.region !== b.dataset.filter; });
}));
