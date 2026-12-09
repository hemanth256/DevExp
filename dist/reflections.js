async function showReflections() {
const deck = document.querySelector(".quotes");
if (!deck) return;
try {
  const result = await fetch('https://hemanth-orbital-lab.hazymast33.chatgpt.site/api/testimonials',{signal:AbortSignal.timeout(5000)});
  if (result.ok) {
    const records = await result.json();
    const picker = document.querySelector('.people-picker');
    function element(tag, text, cls) {
      const node = document.createElement(tag);
      node.textContent = text;
      if (cls) node.className = cls;
      return node;
    }
    for (const {name,role,quote} of records) {
      deck.querySelector('.invitation')?.remove();
      const index = deck.querySelectorAll('blockquote').length;
      const avatar = element('span',name.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase(),'author-monogram');
      const card = element('blockquote','','reflection');
      const by = element('cite','');
      by.append(avatar,element('strong',name),element('small',role));
      card.append(element('p','“'+quote+'”'),by);
      card.hidden = index > 0;
      deck.append(card);
      const button = element('button','');
      button.type = 'button';
      button.dataset.quote = index;
      button.setAttribute('aria-label','Read testimonial from '+name);
      button.append(avatar.cloneNode(true));
      picker.append(button);
    }
  }
} catch { /* The editorial quotes remain available offline. */ }
const quotes = [...document.querySelectorAll('.quotes blockquote')];
if (quotes.length > 1) {
  const controls = document.querySelector('.quote-controls');
  const picker = document.querySelector('.people-picker');
  picker.hidden = false;
  picker.addEventListener('click', event => {
    const button = event.target.closest('[data-quote]');
    if (button) displayQuote(Number(button.dataset.quote));
  });
  let active = 0;
  function displayQuote(index) {
    active = (index + quotes.length) % quotes.length;
    quotes.forEach((quote, position) => quote.hidden = position !== active);
    for (const button of picker.children) button.setAttribute('aria-pressed', String(Number(button.dataset.quote) === active));
    controls.querySelector('span').textContent = (active + 1) + ' / ' + quotes.length;
  }
  controls.firstElementChild.onclick = () => displayQuote(active - 1);
  controls.lastElementChild.onclick = () => displayQuote(active + 1);
  const deck = controls.previousElementSibling;
  let start;
  deck.addEventListener('touchstart', e => { start = e.changedTouches[0]; }, {passive:true});
  deck.addEventListener('touchend', e => {
    if (!start) return;
    const end = e.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(end.clientY-start.clientY)) displayQuote(active + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive:true});
  controls.hidden = false;
  displayQuote(0);
}

}
showReflections();
