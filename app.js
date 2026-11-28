const entries = [
  ['Lucas A.', 'Sub-5', 'Camila A.', '27/11/2026', 'Nova'],
  ['Miguel R.', 'Sub-15', 'Rafael R.', '26/11/2026', 'Em atendimento'],
  ['Davi M.', 'Sub-5', 'Paula M.', '26/11/2026', 'Nova'],
  ['Arthur C.', 'Sub-15', 'Renata C.', '25/11/2026', 'Concluída'],
  ['Gabriel S.', 'Sub-15', 'Marcos S.', '24/11/2026', 'Em atendimento'],
  ['Pedro L.', 'Sub-5', 'Juliana L.', '23/11/2026', 'Concluída'],
];
const labels = ['Jogador', 'Categoria', 'Responsável', 'Recebida em', 'Situação'];
const body = document.querySelector('tbody');
const filters = document.querySelectorAll('[data-filter]');
const search = document.querySelector('input[type=search]');
const dialog = document.querySelector('dialog');
let selected;
function render() {
  const filter = document.querySelector('[data-filter][aria-pressed=true]').dataset.filter;
  const query = search.value.trim().toLocaleLowerCase('pt-BR');
  const results = entries.filter(entry => (filter === 'Todos' || entry[4] === filter) &&
    [entry[0], entry[2]].some(value => value.toLocaleLowerCase('pt-BR').includes(query)));
  body.replaceChildren();
  results.forEach(entry => {
    const row = body.insertRow();
    row.classList.toggle('selected', entry === selected);
    entry.forEach((value, index) => {
      const cell = row.insertCell();
      if (index !== 4) {
        cell.textContent = value;
        return;
      }
      const badge = document.createElement('span');
      badge.textContent = value;
      badge.className = 'status';
      badge.dataset.status = value;
      cell.append(badge);
    });
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'details-button';
    button.textContent = 'Ver';
    button.setAttribute('aria-label', 'Ver pré-inscrição de ' + entry[0]);
    row.insertCell().append(button);
    row.addEventListener('click', () => {
      selected = entry;
      for (const item of body.rows) item.classList.toggle('selected', item === row);
      document.querySelector('#detail-name').textContent = entry[0];
      const details = document.querySelector('#details');
      details.replaceChildren();
      labels.slice(1).forEach((label, index) => {
        const term = document.createElement('dt');
        const value = document.createElement('dd');
        term.textContent = label;
        value.textContent = entry[index + 1];
        details.append(term, value);
      });
      dialog.showModal();
    });
  });
  document.querySelector('#count').textContent = results.length + (results.length === 1 ? ' pré-inscrição' : ' pré-inscrições');
  document.querySelector('.empty').hidden = results.length > 0;
}
filters.forEach(button => button.addEventListener('click', () => {
  filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  render();
}));
search.addEventListener('input', render);
render();
