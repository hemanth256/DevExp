(() => {
  const form = document.querySelector('#enquiry');
  const kind = form.elements.Category;
  const stage = form.elements.Stage;
  const status = document.querySelector('#delivery');
  const address = 'hemanthmannattil@gmail.com';
  const topics = {
    general: ['Topic','Your message',[]],
    project: ['What are you building?','Where do you need help?',['Idea','Design','Prototype','Testing']],
    startup: ['What problem are you solving?','How could Hemanth contribute?',['Exploration','Validation','Building an MVP','Operating']],
    testimonial: ['How did we work together?','Your reflection',[]]
  };
  const initial = new URLSearchParams(location.search).get('topic');
  if (initial === "testimonial") location.replace("testimonials.html#write");
  if (Object.hasOwn(topics, initial)) kind.value = initial;
  function configure() {
    const [topic, message, choices] = topics[kind.value];
    form.querySelector('label[for=subj]').textContent = topic;
    form.querySelector('label[for=msg]').textContent = message;
    stage.replaceChildren(...choices.map(value => new Option(value,value)));
    stage.disabled = !choices.length;
    document.querySelector('#stage-field').hidden = !choices.length;
    status.textContent = '';

  }
  kind.addEventListener('change',configure);
  configure();
})();
