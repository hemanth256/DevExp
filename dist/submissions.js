(() => {
  const form = document.querySelector('#enquiry, .note-form');
  if (!form) return;
  if (location.hash === '#write') form.closest('details')?.setAttribute('open','');
  const isNote = form.classList.contains('note-form');
  const button = form.querySelector('button');
  const status = form.querySelector('[role=status]');
  const mail = form.querySelector('a[href^="mailto:"]');
  const token = form.elements.receipt;
  function draft() {
    const pairs = [...form.elements].filter(el => el.labels?.length && !el.disabled).map(el => {
      const label = el.labels[0].textContent.trim();
      const answer = el.type === 'checkbox' ? (el.checked ? 'Yes' : 'No') : el.selectedOptions?.[0]?.text || el.value;
      return label + ': ' + answer;
    });
    const subject = (isNote ? 'Testimonial for review' : form.elements.Category.selectedOptions[0].text) + ' — ' + form.elements.name.value;
    mail.href = 'mailto:hemanthmannattil@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(pairs.join('\n\n'));
  }
  function refresh() { token.value = crypto.randomUUID(); draft(); }
  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);
  refresh();
  form.addEventListener('submit', async event => {
    if (new URL(form.action).origin !== location.origin) return; // Native POST also works on GitHub Pages.
    event.preventDefault();
    if (button.disabled) return;
    const values = new URLSearchParams(new FormData(form));
    button.disabled = true;
    status.textContent = 'Saving your submission…';
    try {
      const res = await fetch(form.action,{method:'POST',body:values,headers:{Accept:'application/json'},signal:AbortSignal.timeout(20000)});
      const receipt = await res.json();
      if (!res.ok || !receipt.id) throw new Error(receipt.error || 'Please try again.');
      form.reset();
      form.elements.Category?.dispatchEvent(new Event('change'));
      refresh();
      status.textContent = (isNote ? 'Received for review. ' : 'Enquiry received. ') + 'Reference ' + receipt.id.slice(0,8);
    } catch (err) {
      status.textContent = 'Receipt unavailable. Your draft is here. ' + (err.name === 'TimeoutError' ? 'Please retry.' : err.message);
    } finally { button.disabled = false; }
  });
})();
