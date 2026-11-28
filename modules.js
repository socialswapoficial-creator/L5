const modules = document.querySelector('#modules');
modules.innerHTML = `
<div id="gestao" data-page hidden>
<header><div><h1>Gestão de Matrículas</h1><p>Cadastre alunos e acompanhe a situação de cada matrícula.</p></div></header>
<section aria-labelledby="receipts-heading">
<h2 id="receipts-heading">Mensalidades recebidas</h2>
<div class="metrics"><div><label>Mês de recebimento <input id="finance-month" type="month" required></label></div><div>Total recebido<strong id="received-total">—</strong></div><div>Mensalidades pagas<strong id="received-count">—</strong></div></div>
<p id="received-status" role="status"></p>
<details><summary>Registrar pagamento</summary>
<form id="monthly-payment" class="editor">
<label>Aluno<select name="enrollment" required><option value="">Selecione</option></select></label>
<label>Mensalidade de referência<input name="reference" type="month" required></label>
<label>Data do pagamento<input name="paid" type="date" required></label>
<label>Valor recebido (R$)<input name="amount" type="number" min="0.01" max="9999999.99" step="0.01" required></label>
<button>Confirmar pagamento</button><p role="status"></p>
</form></details></section>
<form class="editor" id="enrollment">
<h2 id="enrollment-heading">Nova matrícula</h2>
<label>Aluno<input name="student" required maxlength="100"></label>
<label>Responsável<input name="guardian" required maxlength="100"></label>
<label>WhatsApp<input name="phone" type="tel" required maxlength="20"></label>
<label>Categoria<input name="category" placeholder="Ex.: Sub-15" required maxlength="30"></label>
<label>Situação<select name="status"><option value="active">Ativa</option><option value="paused">Pausada</option><option value="closed">Encerrada</option></select></label>
<label>Último pagamento<input name="paid" type="date"></label><label>Próximo vencimento<input name="due" type="date" required></label><button>Salvar matrícula</button><button type="button" id="cancel-edit" hidden>Cancelar edição</button><p role="status"></p>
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
let enrollments = [];
const enrollmentStatuses = { active: 'Ativa', paused: 'Pausada', closed: 'Encerrada' };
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
    const row = listItem(enrollmentList, [entry.student, entry.category, enrollmentStatuses[entry.status], entry.guardian, entry.phone, entry.paid && 'Pago em ' + formatDate(entry.paid), entry.due && 'Vence em ' + formatDate(entry.due)].filter(Boolean).join(' · '));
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

function formatDate(value) {
  return value.split('-').reverse().join('/');
}

async function refreshEnrollments() {
  const { data, error } = await db.from('l5_enrollments').select('*').order('created_at', { ascending: false });
  if (error) {
    enrollment.querySelector('[role=status]').textContent = 'Não foi possível carregar as matrículas.';
    return;
  }
  enrollments = data.map(item => ({
    id: item.id, student: item.student_name, guardian: item.guardian_name,
    phone: item.guardian_phone, category: item.category, status: item.status,
    paid: item.last_paid_on || '', due: item.next_due_on || '',
  }));
  renderEnrollments();
  fillPaymentStudents();
}
window.addEventListener('l5-admin-ready', refreshEnrollments);
cancelEdit.addEventListener('click', finishEditing);
enrollment.addEventListener('submit', async event => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(enrollment));
  const number = phoneNumber(values.phone);
  const status = enrollment.querySelector('[role=status]');
  if (!number || !values.student.trim() || !values.guardian.trim() || !values.category.trim()) {
    status.textContent = 'Confira os nomes, a categoria e o telefone com DDD.';
    return;
  }
  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Fortaleza' });
  if (values.paid && (values.paid > today || values.due < values.paid)) {
    status.textContent = 'Confira a data do pagamento e do próximo vencimento.';
    return;
  }
  const data = {
    student_name: values.student.trim(), guardian_name: values.guardian.trim(), guardian_phone: number,
    category: values.category.trim(), status: values.status, last_paid_on: values.paid || null,
    next_due_on: values.due, due_day: Number(values.due.slice(-2)),
  };
  const button = enrollment.querySelector('button[type="submit"], button:not([type])');
  button.disabled = true;
  try {
    const request = db.from('l5_enrollments');
    const { error } = await (editing ? request.update(data).eq('id', editing) : request.insert(data));
    status.textContent = error ? 'Não foi possível salvar a matrícula.' : 'Matrícula salva.';
    if (!error) {
      finishEditing();
      await refreshEnrollments();
    }
  } finally { button.disabled = false; }
});
renderEnrollments();

const paymentForm = document.querySelector('#monthly-payment');
const receiptMonth = document.querySelector('#finance-month');
const receiptStatus = document.querySelector('#received-status');
const totalReceived = document.querySelector('#received-total');
const countReceived = document.querySelector('#received-count');
const paymentStatus = paymentForm.querySelector('[role=status]');
const paymentStudent = paymentForm.elements.enrollment;
const currencyBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function localDate() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Fortaleza' }).format(new Date());
}
receiptMonth.value = localDate().slice(0, 7);
paymentForm.elements.reference.value = receiptMonth.value;
paymentForm.elements.paid.value = localDate();
paymentForm.elements.paid.max = localDate();

function fillPaymentStudents() {
  const selected = paymentStudent.value;
  paymentStudent.replaceChildren(new Option('Selecione', ''));
  enrollments.forEach(item => {
    paymentStudent.add(new Option(item.student + ' · ' + item.category, item.id));
  });
  if (enrollments.some(item => item.id === selected)) paymentStudent.value = selected;
}

let summaryVersion = 0;
async function refreshReceipts() {
  const version = ++summaryVersion;
  totalReceived.textContent = '—';
  countReceived.textContent = '—';
  receiptStatus.textContent = '';
  if (!receiptMonth.value) return;
  const { data, error } = await db.rpc('l5_monthly_receipts', { p_month: receiptMonth.value + '-01' });
  if (version !== summaryVersion) return;
  if (error || !data?.[0]) {
    receiptStatus.textContent = 'Não foi possível consultar o total recebido.';
    return;
  }
  totalReceived.textContent = currencyBRL.format(Number(data[0].total_cents) / 100);
  countReceived.textContent = data[0].payment_count;
}
window.addEventListener('l5-admin-ready', refreshReceipts);
receiptMonth.addEventListener('change', refreshReceipts);
paymentForm.addEventListener('submit', async event => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(paymentForm));
  const cents = Math.round(Number(values.amount) * 100);
  if (!Number.isSafeInteger(cents) || cents < 1) {
    paymentStatus.textContent = 'Informe um valor válido.';
    return;
  }
  const button = paymentForm.querySelector('button');
  button.disabled = true;
  try {
    const { error } = await db.rpc('l5_record_monthly_payment', {
      p_enrollment: values.enrollment, p_month: values.reference + '-01',
      p_paid_on: values.paid, p_cents: cents,
    });
    if (error) {
      paymentStatus.textContent = error.message.includes('já registrada')
        ? 'Esta mensalidade já foi registrada com outros dados ou está cancelada.'
        : 'Não foi possível confirmar o pagamento. Confira os dados.';
      return;
    }
    paymentStatus.textContent = 'Pagamento confirmado.';
    paymentForm.elements.amount.value = '';
    receiptMonth.value = values.paid.slice(0, 7);
    await Promise.all([refreshReceipts(), refreshEnrollments()]);
  } finally {
    button.disabled = false;
  }
});
setInterval(() => {
  if (!document.hidden && !shell.hidden && location.hash === '#gestao') refreshReceipts();
}, 15000);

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
