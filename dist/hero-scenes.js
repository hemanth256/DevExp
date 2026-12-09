(() => {
  const hero = document.querySelector('.signal-hero');
  const picker = hero.querySelector('.scene-picker');
  const motion = hero.querySelector('.scene-motion');
  const project = hero.querySelector('.scene-project');
  const preferences = matchMedia('(prefers-reduced-motion: reduce)');
  const destinations = {
    space: ['SentinelCore','sentinelcore'],
    robotics: ['Niti Vahan','niti-vahan'],
    medtech: ['Respiratory Monitor','respiratory-monitor']
  };
  picker.hidden = false;
  picker.addEventListener('click', event => {
    const selected = event.target.closest('[data-select]')?.dataset.select;
    if (!destinations[selected]) return;
    hero.dataset.scene = selected;
    for (const button of picker.children) button.setAttribute('aria-pressed', String(button.dataset.select === selected));
    for (const image of hero.querySelectorAll('.scene-image')) image.classList.toggle('active', image.dataset.image === selected);
    const [name, slug] = destinations[selected];
    project.querySelector('strong').textContent = name;
    project.href = 'projects/' + slug + '.html';
  });
  function setPaused(paused) {
    hero.dataset.paused = String(paused);
    motion.textContent = paused ? 'Resume motion' : 'Pause motion';
    if (paused) {hero.style.removeProperty('--scene-x');hero.style.removeProperty('--scene-y');}
  }
  function applyPreference() {
    motion.hidden = preferences.matches;
    setPaused(preferences.matches);
  }
  applyPreference();
  preferences.addEventListener('change',applyPreference);
  motion.addEventListener('click',() => setPaused(hero.dataset.paused !== 'true'));
  hero.addEventListener('pointermove',event => {
    if (event.pointerType !== 'mouse' || hero.dataset.paused === 'true') return;
    const box = hero.getBoundingClientRect();
    hero.style.setProperty('--scene-x', ((event.clientX-box.left)/box.width*9-4.5)+'px');
    hero.style.setProperty('--scene-y', ((event.clientY-box.top)/box.height*7-3.5)+'px');
  });
  hero.addEventListener('pointerleave',() => {hero.style.removeProperty('--scene-x');hero.style.removeProperty('--scene-y');});
})();
