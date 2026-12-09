const $=s=>document.querySelector(s);
const icons={orbit:'<ellipse cx="12" cy="12" rx="11" ry="4.5" transform="rotate(-35 12 12)"/><circle cx="12" cy="12" r="7"/><circle cx="19" cy="5" r="1.5" fill="currentColor"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',mail:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',file:'<path d="M5 2h9l5 5v15H5zM14 2v6h5M8 12h8M8 16h6"/>',chip:'<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/><rect x="9" y="9" width="6" height="6"/>',robot:'<rect x="3" y="8" width="18" height="13" rx="4"/><path d="M12 8V4m-4 9h1m6 0h1m-7 4h6"/><circle cx="12" cy="3" r="1"/>',wave:'<path d="M1 12h5l3-8 5 16 3-8h6"/>',spark:'<path d="m11 2 2.2 6.8L20 11l-6.8 2.2L11 20l-2.2-6.8L2 11l6.8-2.2zM19 2v4m-2-2h4"/>'};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[k]+'</svg>';
document.querySelectorAll('[data-i]').forEach(n=>n.innerHTML=icon(n.dataset.i));
const menu = $('.menu');
const mainNav = $('#mainnav');
const profileNav = mainNav.querySelector('details');
function setMenu(open) {
  mainNav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  if (!open) profileNav.open = false;
}
menu.onclick = () => setMenu(!mainNav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!event.target.closest('header') || event.target.closest('#mainnav a')) setMenu(false);
  else if (!profileNav.contains(event.target)) profileNav.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (profileNav.open) {
    profileNav.open = false;
    profileNav.querySelector('summary').focus();
  } else if (mainNav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const filters = document.querySelector('.filters');
if (filters) {
  const cards = Array.from(document.querySelectorAll('.collection [data-track]'));
  function filterProjects(track) {
    for (const card of cards) card.hidden = track !== 'All' && card.dataset.track !== track;
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', button.textContent === track);
    }
    filters.querySelector('span').textContent = cards.filter(card => !card.hidden).length + ' projects';
  }
  filters.hidden = false;
  filters.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) filterProjects(button.textContent);
  });
  filterProjects('All');
}
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('arrived');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.career-strip, .journal-feature, .ledger article, .research-list article, .testimonial').forEach(item => observer.observe(item));
}

const contentsLinks = [...document.querySelectorAll('.reading aside a[href^="#"]')];
if (contentsLinks.length) {
  const sections = contentsLinks.map(link => document.getElementById(link.hash.slice(1)));
  let queued = false;
  function updateReadingPosition() {
    let active = 0;
    sections.forEach((section,index) => {
      if (section && section.getBoundingClientRect().top <= innerHeight * .38) active = index;
    });
    contentsLinks.forEach((link,index) => {
      if (index === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    queued = false;
  }
  function queueUpdate() {
    if (!queued) {queued = true; requestAnimationFrame(updateReadingPosition);}
  }
  window.addEventListener('scroll',queueUpdate,{passive:true});
  window.addEventListener('resize',queueUpdate);
  updateReadingPosition();
}
