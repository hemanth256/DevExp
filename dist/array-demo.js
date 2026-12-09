const demo = document.querySelector('.array-demo');
if (demo) {
  const grid = demo.querySelector('.pe-grid');
  const options = demo.querySelector('.region-options');
  const count = demo.querySelector('#pe-count');
  for (let i = 0; i < 256; i++) grid.append(document.createElement('span'));
  function selectRegion(size) {
    Array.from(grid.children).forEach((cell, i) => {
      cell.classList.toggle('selected', Math.floor(i / 16) < size && i % 16 < size);
    });
    Array.from(options.children).forEach(button => {
      button.setAttribute('aria-pressed', Number(button.value) === size);
    });
    count.textContent = (size * size) + ' of 256';
  }
  for (const size of [2, 4, 8, 16]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.value = size;
    button.textContent = size + ' × ' + size;
    button.onclick = () => selectRegion(size);
    options.append(button);
  }
  selectRegion(2);
}
