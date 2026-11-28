const modules = document.querySelector('#modules');
modules.innerHTML = `
<div id="gestao" data-page hidden>
<header><div><h1>Gestão de Matrículas</h1><p>Cadastre alunos e acompanhe a situação de cada matrícula.</p></div></header>
<form class="editor" id="enrollment">
<h2 id="enrollment-heading">Nova matrícula</h2>
<label>Aluno<input name="student" required maxlength="100"></label>
<label>Responsável<input name="guardian" required maxlength="100"></label>
<label>WhatsApp<input name="phone" type="tel" required maxlength="20"></label>
<label>Categoria<input name="category" placeholder="Ex.: Sub-15" required maxlength="30"></label>
<label>Situação<select name="status"><option>Ativa</option><option>Pausada</option><option>Encerrada</option></select></label>
<button>Salvar matrícula</button><button type="button" id="cancel-edit" hidden>Cancelar edição</button><p role="status"></p>
</form>
<ul id="enrollment-list" class="records"></ul>
</div>
<div id="automacao" data-page hidden>
<header><div><h1>Automação do WhatsApp</h1><p>Prepare os avisos da escolinha.</p></div><span class="preview">API desconectada</span></header>
<form class="editor" id="messages">
<label>Modelo<select name="template"><option value="tomorrow">Mensalidade vence amanhã</option><option value="today">Mensalidade vence hoje</option><option value="game">Jogo amanhã</option><option value="notice">Comunicado</option></select></label>
<label>Texto da mensagem<textarea name="message" rows="5" required maxlength="1024"></textarea></label>
<label>Imagem opcional (JPG, PNG ou WebP, até 1 MB)<input name="attachment" type="file" accept="image/jpeg,image/png,image/webp"></label>
<div class="message-preview"><img id="message-image" alt="Imagem do comunicado" hidden><p id="message-text"></p></div>
<button>Salvar rascunho</button><p role="status"></p>
</form>
</div>
<div id="site" data-page hidden>
<header><div><h1>Conteúdo do site</h1><p>Prepare atualizações de jogadores, treinos e jogos.</p></div></header>
<form class="editor" id="content">
<label>Seção<select name="kind"><option value="player">Jogadores</option><option value="training">Treinos</option><option value="match">Tabela de jogos</option></select></label>
<label>Categoria<select name="category"><option>Sub-5</option><option>Sub-15</option></select></label>
<label id="content-title">Nome do jogador<input name="title" required maxlength="120"></label>
<label id="content-photo">Foto (até 1 MB)<input name="photo" type="file" accept="image/jpeg,image/png,image/webp"></label>
<label id="content-video" hidden>Link do vídeo<input name="video" type="url"></label>
<label id="content-match" hidden>Data e horário<input name="match" type="datetime-local"></label>
<button>Salvar rascunho</button><p role="status"></p>
</form>
<ul id="content-list" class="records"></ul>
</div>`;

function route() {
  const pages = [...document.querySelectorAll('[data-page]')];
  const active = pages.find(page => '#' + page.id === location.hash) ?? pages[0];
  pages.forEach(page => { page.hidden = page !== active; });
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', route);
route();

function read(key, fallback) {
  return JSON.parse(localStorage.getItem('l5:' + key) ?? JSON.stringify(fallback));
}
function save(key, data, form) {
  try {
    localStorage.setItem('l5:' + key, JSON.stringify(data));
    form.querySelector('[role=status]').textContent = 'Salvo neste navegador.';
    return true;
  } catch {
    form.querySelector('[role=status]').textContent = 'Não foi possível salvar. Confira o espaço disponível no navegador.';
    return false;
  }
}
function imageData(file) {
  if (!file?.size) return Promise.resolve('');
  if (file.size > 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return Promise.reject(new Error('Use uma imagem JPG, PNG ou WebP de até 1 MB.'));
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.readAsDataURL(file);
  });
}
function listItem(list, text, image) {
  const item = document.createElement('li');
  if (image) {
    const thumbnail = document.createElement('img');
    thumbnail.src = image;
    thumbnail.alt = '';
    item.append(thumbnail);
  }
  item.append(text);
  list.append(item);
  return item;
}

const enrollment = document.querySelector('#enrollment');
const enrollmentList = document.querySelector('#enrollment-list');
const enrollmentHeading = document.querySelector('#enrollment-heading');
const cancelEdit = document.querySelector('#cancel-edit');
let enrollments = read('enrollments', []);
let editing = null;

function finishEditing() {
  editing = null;
  enrollment.reset();
  enrollmentHeading.textContent = 'Nova matrícula';
  cancelEdit.hidden = true;
}

function renderEnrollments() {
  enrollmentList.replaceChildren();
  enrollments.forEach(entry => {
    const row = listItem(enrollmentList, [entry.student, entry.category, entry.status, entry.guardian, entry.phone].join(' · '));
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.textContent = 'Editar';
    edit.setAttribute('aria-label', 'Editar matrícula de ' + entry.student);
    edit.addEventListener('click', () => {
      editing = entry.id;
      Object.keys(entry).forEach(key => {
        if (enrollment.elements.namedItem(key)) enrollment.elements.namedItem(key).value = entry[key];
      });
      enrollmentHeading.textContent = 'Editar matrícula';
      enrollment.querySelector('[role=status]').textContent = '';
      cancelEdit.hidden = false;
      enrollment.elements.student.focus();
    });
    row.append(edit);
  });
  if (!enrollments.length) listItem(enrollmentList, 'Nenhuma matrícula cadastrada.');
}

cancelEdit.addEventListener('click', finishEditing);
enrollment.addEventListener('submit', event => {
  event.preventDefault();
  const values = Object.fromEntries([...new FormData(enrollment)].map(([key, value]) => [key, value.trim()]));
  if (Object.values(values).some(value => !value)) {
    enrollment.querySelector('[role=status]').textContent = 'Preencha todos os campos.';
    return;
  }
  const entry = { ...values, id: editing ?? crypto.randomUUID() };
  const next = editing ? enrollments.map(item => item.id === editing ? entry : item) : [...enrollments, entry];
  if (!save('enrollments', next, enrollment)) return;
  enrollments = next;
  finishEditing();
  renderEnrollments();
});
renderEnrollments();

const messages = document.querySelector('#messages');
const defaults = {
  tomorrow: 'Olá, {responsável}! A mensalidade de {aluno} vence amanhã. Chave Pix: {pix}.',
  today: 'Olá, {responsável}! A mensalidade de {aluno} vence hoje. Chave Pix: {pix}.',
  game: 'Olá, {responsável}! Amanhã tem jogo da categoria {categoria}, às {hora}, em {local}.',
  notice: '',
};
let drafts = read('messages', {});
let attachment = '';
const preview = document.querySelector('#message-image');
function showMessage() {
  document.querySelector('#message-text').textContent = messages.elements.message.value;
  preview.hidden = !attachment;
  if (attachment) preview.src = attachment;
  else preview.removeAttribute('src');
}
function loadMessage() {
  const key = messages.elements.template.value;
  messages.elements.message.value = drafts[key]?.message ?? defaults[key];
  attachment = drafts[key]?.attachment ?? '';
  messages.elements.attachment.value = '';
  messages.querySelector('[role=status]').textContent = '';
  showMessage();
}
messages.elements.template.addEventListener('change', loadMessage);
messages.elements.message.addEventListener('input', showMessage);
messages.elements.attachment.addEventListener('change', async () => {
  const key = messages.elements.template.value;
  const file = messages.elements.attachment.files[0];
  try {
    const image = await imageData(file);
    if (messages.elements.template.value !== key || messages.elements.attachment.files[0] !== file) return;
    attachment = image;
    showMessage();
  } catch (error) {
    messages.querySelector('[role=status]').textContent = error.message;
  }
});
messages.addEventListener('submit', event => {
  event.preventDefault();
  const next = { ...drafts, [messages.elements.template.value]: { message: messages.elements.message.value, attachment } };
  if (save('messages', next, messages)) drafts = next;
});
loadMessage();

const content = document.querySelector('#content');
const kinds = { player: 'Jogadores', training: 'Treinos', match: 'Tabela de jogos' };
let records = read('content', []);
function contentFields() {
  const kind = content.elements.kind.value;
  document.querySelector('#content-title').firstChild.textContent =
    { player: 'Nome do jogador', training: 'Título do treino', match: 'Adversário' }[kind];
  for (const [field, visible] of Object.entries({ photo: kind === 'player', video: kind === 'training', match: kind === 'match' })) {
    content.elements[field].parentElement.hidden = !visible;
    content.elements[field].disabled = !visible;
    content.elements[field].required = visible;
  }
}
function renderContent() {
  const list = document.querySelector('#content-list');
  list.replaceChildren();
  records.forEach(record => listItem(list, [kinds[record.kind], record.category, record.title, record.video || record.match]
    .filter(Boolean).join(' · '), record.photo));
  if (!list.children.length) listItem(list, 'Nenhum rascunho salvo.');
}
content.elements.kind.addEventListener('change', contentFields);
content.addEventListener('submit', async event => {
  event.preventDefault();
  try {
    const values = Object.fromEntries(new FormData(content));
    values.photo = await imageData(values.photo);
    if (values.video && !/^https?:\/\//i.test(values.video)) throw new Error('Informe um link HTTP ou HTTPS.');
    const next = [...records, values];
    if (save('content', next, content)) {
      records = next;
      content.elements.title.value = '';
      content.elements.photo.value = '';
      renderContent();
    }
  } catch (error) {
    content.querySelector('[role=status]').textContent = error.message;
  }
});
contentFields();
renderContent();
