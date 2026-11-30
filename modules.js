const modules = document.querySelector('#modules');
modules.innerHTML = `
<div id="gestao" data-page hidden>
<header class="finance-heading"><span class="finance-mark" aria-hidden="true">L5</span><h1>Gestão</h1><label class="month-picker"><span class="field-label">Mês</span><input id="finance-month" type="month" required></label></header>
<section aria-labelledby="receipts-heading">
<div class="finance-hero">
<h2 id="receipts-heading">Mensalidades recebidas</h2><strong id="received-total">—</strong>
<p><span id="received-count">—</span> pagamentos no mês</p>
</div>
<div class="finance-actions" role="group" aria-label="Ações do financeiro">
<button type="button" id="start-payment" aria-haspopup="dialog"><span aria-hidden="true">+</span>Receber</button>
<button type="button" id="start-expense" aria-haspopup="dialog"><span aria-hidden="true">↗</span>Novo gasto</button>
<button type="button" id="start-enrollment"><span aria-hidden="true">☷</span>Matrículas</button>
</div>
<div class="finance-metrics"><div>Gastos do mês<strong id="expenses-total">—</strong></div><div>Saldo do mês<strong id="finance-balance">—</strong></div></div>
<p id="received-status" role="status"></p>
<p id="finance-feedback" role="status"></p>
<dialog id="payment-details" class="finance-dialog" aria-labelledby="payment-details-title">
<div class="finance-dialog-title"><h2 id="payment-details-title">Registrar pagamento</h2><form method="dialog"><button type="submit" class="close" aria-label="Fechar formulário">×</button></form></div>
<form id="monthly-payment" class="editor">
<label>Aluno<select name="enrollment" required><option value="">Selecione</option></select></label>
<label>Mensalidade de referência<input name="reference" type="month" required></label>
<label>Data do pagamento<input name="paid" type="date" required></label>
<label>Valor recebido (R$)<input name="amount" type="number" min="0.01" max="9999999.99" step="0.01" required></label>
<button>Confirmar pagamento</button><p role="status"></p>
</form></dialog>
<div class="finance-list"><h2>Pagamentos dos alunos ativos</h2><p class="section-note">A situação de cada aluno segue o mês de referência selecionado.</p>
<ul id="finance-students" class="records"></ul></div>
</section>
<section class="expenses-section"><h2>Gastos da escolinha</h2>
<dialog id="expense-details" class="finance-dialog" aria-labelledby="expense-details-title">
<div class="finance-dialog-title"><h2 id="expense-details-title">Cadastrar gasto</h2><form method="dialog"><button type="submit" class="close" aria-label="Fechar formulário">×</button></form></div>
<form id="expense-form" class="editor">
<label>Descrição<input name="description" required maxlength="120"></label>
<label>Data<input name="date" type="date" required></label>
<label>Valor (R$)<input name="amount" type="number" min="0.01" max="9999999.99" step="0.01" required></label>
<button>Salvar gasto</button><p role="status"></p></form></dialog>
<ul id="expense-list" class="records"></ul></section>
<details id="enrollment-details"><summary>Gerenciar matrículas</summary>
<form class="editor" id="enrollment">
<h2 id="enrollment-heading">Nova matrícula</h2>
<label>Aluno<input name="student" required maxlength="100"></label>
<label>Responsável<input name="guardian" required maxlength="100"></label>
<label>WhatsApp<input name="phone" type="tel" required maxlength="20"></label>
<label>Categoria<input name="category" placeholder="Ex.: Sub-15" required maxlength="30"></label>
<label>Situação<select name="status"><option value="active">Ativa</option><option value="paused">Pausada</option><option value="closed">Encerrada</option></select></label>
<label>Último pagamento<input name="paid" type="date"></label><label>Próximo vencimento<input name="due" type="date" required></label><button>Salvar matrícula</button><button type="button" id="cancel-edit" hidden>Cancelar edição</button><p role="status"></p>
</form>
<ul id="enrollment-list" class="records"></ul></details>
</div>
<div id="automacao" data-page hidden>
<header><div><h1>Automação do WhatsApp</h1><p>Prepare os avisos da escolinha.</p></div><span class="preview">Envios automáticos desativados</span></header>
<section class="editor" aria-labelledby="meta-test-heading">
<h2 id="meta-test-heading">Teste da Meta</h2>
<p>Envia o modelo hello_world apenas ao destinatário configurado para teste.</p>
<button type="button" id="meta-test">Enviar teste da Meta</button>
<p id="meta-test-status" role="status"></p>
</section>
<form class="editor" id="messages">
<label>Modelo<select name="template"><option value="tomorrow">Mensalidade vence amanhã</option><option value="today">Mensalidade vence hoje</option><option value="game">Jogo amanhã</option><option value="notice">Comunicado</option></select></label>
<label>Texto da mensagem<textarea name="message" rows="5" required maxlength="1024"></textarea></label>
<label>Imagem opcional (JPG, PNG ou WebP, até 1 MB)<input name="attachment" type="file" accept="image/jpeg,image/png,image/webp"></label>
<div class="message-preview"><img id="message-image" alt="Imagem do comunicado" hidden><p id="message-text"></p></div>
<button>Salvar rascunho</button><p role="status"></p>
</form>
</div>
<div id="site" data-page hidden>
<header><div><h1>Conteúdo do site</h1><p>Gerencie o que aparece no site público da L5.</p></div></header>
<div class="filters" id="content-tabs" role="group" aria-label="Seção do site">
<button type="button" data-kind="player" aria-pressed="true">Jogadores</button>
<button type="button" data-kind="training" aria-pressed="false">Treinos</button>
<button type="button" data-kind="match" aria-pressed="false">Tabela de jogos</button>
</div>
<p id="content-status" role="status"></p>
<div id="content-controls" hidden>
<form class="editor" id="content-category"><label>Nova categoria<input name="category" placeholder="Ex.: Sub-20" maxlength="20" required></label><button>Adicionar categoria</button></form>
<div class="filters" id="content-groups" role="group" aria-label="Categorias"></div>
<button type="button" class="details-button" id="remove-category">Remover categoria</button>
<button type="button" id="create-match" class="details-button" hidden>Criar</button>
<form class="editor" id="content">
<h2 id="content-title">Adicionar foto</h2>
<div id="match-fields">
<label>Categoria<select name="matchCategory"></select></label>
<label id="new-match-category" hidden>Novo Sub<input name="matchNewCategory" placeholder="Ex.: Sub-20" maxlength="20"></label>
<label>Adversário<input name="opponent" maxlength="80"></label>
<label>Data do jogo<input name="matchDay" type="date"></label>
<label>Horário<input name="matchTime" type="time"></label>
<label>Endereço<input name="matchAddress" maxlength="160" placeholder="Local da partida"></label>
<label>Placar (opcional)<input name="score" maxlength="20"></label>
</div>
<label><span id="content-file-label">Foto (até 1 MB)</span><input name="file" type="file"></label>
<button id="content-save">Publicar no site</button>
<button type="button" id="content-cancel" hidden>Cancelar edição</button>
</form>
<ul id="content-list" class="records"></ul>
</div>
</div>`;

function route() {
  const pages = [...document.querySelectorAll('[data-page]')];
  const section = location.hash.slice(1);
  const contentKind = { treinos: 'training', jogos: 'match', jogadores: 'player' }[section];
  const active = pages.find(page => page.id === (contentKind ? 'site' : section)) ?? pages[0];
  pages.forEach(page => { page.hidden = page !== active; });
  document.querySelectorAll('nav a').forEach(link => {
    if (link.hash === (contentKind ? location.hash : '#' + active.id)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (contentKind && kind !== contentKind) selectContentKind(contentKind);
}
window.addEventListener('hashchange', route);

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
      document.querySelector('#enrollment-details').open = true;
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
  renderFinanceStudents();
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
  enrollments.filter(item => item.status === 'active').forEach(item => {
    paymentStudent.add(new Option(item.student + ' · ' + item.category, item.id));
  });
  if (selected) paymentStudent.value = selected;
}

const paymentDetails = document.querySelector('#payment-details');
const expenseDetails = document.querySelector('#expense-details');
const financeFeedback = document.querySelector('#finance-feedback');
const financeStudents = document.querySelector('#finance-students');
const expenseForm = document.querySelector('#expense-form');
const expenseList = document.querySelector('#expense-list');
const expenseTotal = document.querySelector('#expenses-total');
const financeBalance = document.querySelector('#finance-balance');
let paidStudents = null;

function openPayment(id = '') {
  paymentStatus.textContent = '';
  financeFeedback.textContent = '';
  paymentForm.elements.reference.value = receiptMonth.value;
  paymentStudent.value = id;
  paymentDetails.showModal();
  (id ? paymentForm.elements.amount : paymentStudent).focus();
}
document.querySelector('#start-payment').addEventListener('click', () => openPayment());
document.querySelector('#start-expense').addEventListener('click', () => {
  financeFeedback.textContent = '';
  expenseForm.querySelector('[role=status]').textContent = '';
  expenseDetails.showModal();
  expenseForm.elements.description.focus();
});
document.querySelector('#start-enrollment').addEventListener('click', () => {
  document.querySelector('#enrollment-details').open = true;
  enrollment.elements.student.focus();
});

function renderFinanceStudents() {
  financeStudents.replaceChildren();
  const active = enrollments.filter(item => item.status === 'active');
  if (!active.length) listItem(financeStudents, 'Nenhuma matrícula ativa.');
  for (const item of active) {
    const row = document.createElement('li');
    const name = document.createElement('strong');
    name.textContent = item.student + ' · ' + item.category;
    const amount = paidStudents?.[item.id];
    row.append(name);
    if (amount != null || !paidStudents) {
      const status = document.createElement('span');
      status.textContent = amount == null ? '—' : 'Pago · ' + currencyBRL.format(amount / 100);
      status.className = 'paid-state';
      row.append(status);
    } else {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Marcar pago';
      button.setAttribute('aria-haspopup', 'dialog');
      button.addEventListener('click', () => openPayment(item.id));
      row.append(button);
    }
    financeStudents.append(row);
  }
}

expenseForm.elements.date.value = localDate();
expenseForm.elements.date.max = localDate();
expenseForm.addEventListener('submit', async event => {
  event.preventDefault();
  const fields = expenseForm.elements;
  const status = expenseForm.querySelector('[role=status]');
  const button = expenseForm.querySelector('button');
  const description = fields.description.value.trim();
  const amountCents = Math.round(Number(fields.amount.value) * 100);
  if (!description || !Number.isSafeInteger(amountCents) || amountCents <= 0) {
    status.textContent = 'Confira a descrição e o valor.';
    return;
  }
  const date = fields.date.value;
  button.disabled = true;
  try {
    const { error } = await db.from('l5_expenses').insert({
      description, spent_on: date, amount_cents: amountCents,
    });
    if (error) {
      status.textContent = 'Não foi possível salvar o gasto.';
      return;
    }
    expenseForm.reset();
    fields.date.value = localDate();
    receiptMonth.value = date.slice(0, 7);
    expenseDetails.close();
    financeFeedback.textContent = 'Gasto registrado.';
    await refreshReceipts();
  } finally {
    button.disabled = false;
  }
});

let summaryVersion = 0;
async function refreshReceipts() {
  const version = ++summaryVersion;
  if (!receiptMonth.value) return;
  receiptStatus.textContent = '';
  const month = receiptMonth.value + '-01';
  const [{ data, error }, finance] = await Promise.all([
    db.rpc('l5_monthly_receipts', { p_month: month }),
    db.rpc('l5_finance_month', { p_month: month }),
  ]);
  if (version !== summaryVersion) return;
  if (error || !data?.[0]) {
    receiptStatus.textContent = 'Não foi possível consultar o total recebido.';
    return;
  }
  totalReceived.textContent = currencyBRL.format(Number(data[0].total_cents) / 100);
  countReceived.textContent = data[0].payment_count;
  paidStudents = finance.error ? null : finance.data?.paid ?? null;
  renderFinanceStudents();
  expenseList.replaceChildren();
  if (finance.error || !finance.data) {
    expenseTotal.textContent = financeBalance.textContent = '—';
    receiptStatus.textContent = 'Não foi possível carregar os gastos e a situação das mensalidades.';
    return;
  }
  const expenses = finance.data.expenses;
  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount_cents), 0);
  expenseTotal.textContent = currencyBRL.format(total / 100);
  financeBalance.textContent = currencyBRL.format((Number(data[0].total_cents) - total) / 100);
  expenses.forEach(expense => listItem(expenseList,
    expense.description + ' · ' + formatDate(expense.spent_on) + ' · ' + currencyBRL.format(expense.amount_cents / 100)));
  if (!expenses.length) listItem(expenseList, 'Nenhum gasto neste mês.');
}
window.addEventListener('l5-admin-ready', refreshReceipts);
receiptMonth.addEventListener('change', () => {
  paidStudents = null;
  totalReceived.textContent = countReceived.textContent = '—';
  expenseList.replaceChildren();
  expenseTotal.textContent = financeBalance.textContent = '—';
  paymentForm.elements.reference.value = receiptMonth.value;
  renderFinanceStudents();
  refreshReceipts();
});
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
    paymentDetails.close();
    financeFeedback.textContent = 'Pagamento confirmado.';
    paymentForm.elements.amount.value = '';
    receiptMonth.value = values.paid.slice(0, 7);
    await Promise.all([refreshReceipts(), refreshEnrollments()]);
  } finally {
    button.disabled = false;
  }
});
setInterval(() => {
  if (!document.hidden && !shell.hidden && location.hash === '#gestao' && receiptMonth.value) refreshReceipts();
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
const contentStatus = document.querySelector('#content-status');
const controls = document.querySelector('#content-controls');
const groupButtons = document.querySelector('#content-groups');
const categoryForm = document.querySelector('#content-category');
const removeCategory = document.querySelector('#remove-category');
const createMatch = document.querySelector('#create-match');
const cancelContentEdit = document.querySelector('#content-cancel');
const contentTabs = [...document.querySelectorAll('#content-tabs button')];
const areaLabels = { player: 'foto', training: 'vídeo', match: 'jogo' };
let snapshot;
let kind = 'player';
let groupName;
let editingMatch;
let matchFormOpen = false;
let contentBusy = false;
let contentRequest = 0;

function activeGroup() {
  return snapshot?.content[kind].find(group => group.name === groupName);
}
function setContentEditing(item, creating = false) {
  editingMatch = item?.id;
  matchFormOpen = Boolean(item || creating);
  content.reset();
  content.elements.opponent.value = item?.title || '';
  const [day = '', time = ''] = (item?.date || '').split('T');
  content.elements.matchDay.value = day;
  content.elements.matchTime.value = time.slice(0, 5);
  content.elements.score.value = item?.score || '';
  content.elements.matchAddress.value = item?.address || '';
  if (kind === 'match') fillMatchCategories(item ? groupName : '');
  cancelContentEdit.hidden = !matchFormOpen;
  if (kind === 'match') content.hidden = !matchFormOpen;
  document.querySelector('#content-title').textContent =
    (item ? 'Editar ' : 'Adicionar ') + areaLabels[kind];
}
function syncMatchCategory() {
  const newCategory = kind === 'match' && content.elements.matchCategory.value === '__new__';
  document.querySelector('#new-match-category').hidden = !newCategory;
  content.elements.matchNewCategory.disabled = !newCategory;
  content.elements.matchNewCategory.required = newCategory;
}

function fillMatchCategories(value) {
  const select = content.elements.matchCategory;
  select.replaceChildren(new Option('Escolha uma categoria', ''));
  const names = new Set(Object.values(snapshot?.content || {}).flatMap(groups => groups.map(group => group.name)));
  names.forEach(name => select.add(new Option(name, name)));
  select.add(new Option('Adicionar novo Sub…', '__new__'));
  select.value = value;
  syncMatchCategory();
}

function renderSiteEditor() {
  if (!snapshot) return;
  const groups = snapshot.content[kind];
  if (!activeGroup()) groupName = groups[0]?.name;
  groupButtons.replaceChildren();
  groups.forEach(group => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = group.name;
    button.setAttribute('aria-pressed', String(group.name === groupName));
    button.addEventListener('click', () => {
      groupName = group.name;
      setContentEditing();
      renderSiteEditor();
    });
    groupButtons.append(button);
  });
  const group = activeGroup();
  const list = document.querySelector('#content-list');
  list.replaceChildren();
  const match = kind === 'match';
  categoryForm.hidden = match;
  groupButtons.hidden = match;
  removeCategory.hidden = match || !group;
  list.classList.toggle('match-previews', match);
  createMatch.hidden = !match;
  content.hidden = match ? !matchFormOpen : !group;
  if (!group && !match) {
    listItem(list, 'Adicione uma categoria para começar.');
    return;
  }
  const video = kind === 'training';
  document.querySelector('#match-fields').hidden = !match;
  content.elements.opponent.required = match;
  for (const name of ['matchDay', 'matchTime', 'matchAddress', 'matchCategory']) content.elements[name].disabled = !match;
  content.elements.matchCategory.required = match;
  syncMatchCategory();
  content.elements.file.required = !match;
  content.elements.file.accept = video ? 'video/mp4,video/webm' : 'image/jpeg,image/png,image/webp';
  document.querySelector('#content-file-label').textContent = video ? 'Vídeo MP4 ou WebM (até 50 MB, sem limite de duração)' :
    match ? 'Escudo do adversário (opcional, até 1 MB)' : 'Foto (até 1 MB)';
  document.querySelector('#content-save').textContent = match ? 'Salvar e publicar jogo' : 'Publicar no site';
  groups.forEach(itemGroup => itemGroup.items.forEach(item => {
    const row = match ? renderMatchCard(list, itemGroup, item) :
      listItem(list, [itemGroup.name, item.title].join(' · '), video ? item.poster : item.url);
    if (video) {
      const player = document.createElement('video');
      player.src = item.url;
      if (item.poster) player.poster = item.poster;
      player.controls = true;
      player.playsInline = true;
      player.preload = 'none';
      player.width = 140;
      player.setAttribute('aria-label', item.title);
      row.prepend(player);
    }
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remover';
    remove.setAttribute('aria-label', 'Remover ' + item.title);
    remove.addEventListener('click', () => {
      if (!confirm('Remover este item do site público?')) return;
      changeContent(data => {
        const group = data[kind].find(entry => entry.name === itemGroup.name);
        group.items = group.items.filter(entry => entry.id !== item.id);
      });
    });
    row.append(remove);
  }));
  if (!list.children.length) listItem(list, 'Nenhum item cadastrado.');
}
function renderMatchCard(list, group, item) {
  const row = document.createElement('li');
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'match-preview';
  card.setAttribute('aria-label', 'Editar jogo: ' + item.title);
  const badges = document.createElement('span');
  badges.className = 'match-preview-badges';
  const home = new Image(62, 62);
  home.src = 'https://l5combr.vercel.app/img/escudo-4k.webp';
  home.alt = 'L5';
  const score = document.createElement('strong');
  score.textContent = item.score || '×';
  const away = item.url ? new Image(62, 62) : document.createElement('span');
  if (item.url) {
    away.src = item.url;
    away.alt = item.title;
  } else {
    away.className = 'match-preview-opponent';
    away.textContent = item.id === 'm1' ? '?' : item.title.slice(0, 3).toUpperCase();
  }
  badges.append(home, score, away);
  const body = document.createElement('span');
  body.className = 'match-preview-body';
  const title = document.createElement('strong');
  title.textContent = item.id === 'm1' ? item.title : 'L5 × ' + item.title;
  const note = document.createElement('span');
  note.textContent = [group.name === 'Geral' ? '' : group.name, item.note].filter(Boolean).join(' · ');
  const state = document.createElement('b');
  state.textContent = item.state || '';
  body.append(title, note, state);
  card.append(badges, body);
  card.addEventListener('click', () => {
    groupName = group.name;
    setContentEditing(item);
    renderSiteEditor();
    content.elements.opponent.focus();
  });
  row.append(card);
  list.append(row);
  return row;
}

function gameDate(day, time) {
  if (!day) {
    if (time) throw new Error('Escolha a data do jogo para informar o horário.');
    return { date: '', note: 'Data e horário a confirmar' };
  }
  const [year, month, number] = day.split('-');
  return { date: day + (time ? 'T' + time : ''), note: [number + '/' + month + '/' + year, time].filter(Boolean).join(' às ') };
}

async function loadSiteContent() {
  const request = ++contentRequest;
  const { data, error } = await db.from('l5_site_content').select('revision,content').eq('id', 1).single();
  if (request !== contentRequest) return;
  if (error) {
    contentStatus.textContent = 'Não foi possível carregar o conteúdo do site.';
    return;
  }
  snapshot = data;
  controls.hidden = false;
  renderSiteEditor();
}
async function changeContent(mutate) {
  if (contentBusy || !snapshot) return;
  contentBusy = true;
  controls.inert = true;
  contentTabs.forEach(button => { button.disabled = true; });
  contentStatus.textContent = 'Salvando…';
  let uploaded;
  try {
    const data = structuredClone(snapshot.content);
    await mutate(data, file => { uploaded = file; });
    ++contentRequest;
    const { data: saved, error } = await db.from('l5_site_content')
      .update({ content: data, revision: snapshot.revision + 1 }).eq('id', 1)
      .eq('revision', snapshot.revision).select('revision,content').maybeSingle();
    if (error) throw new Error('Não foi possível publicar a alteração.');
    if (!saved) {
      await loadSiteContent();
      throw new Error('O conteúdo mudou em outro acesso. Confira a lista e tente de novo.');
    }
    snapshot = saved;
    uploaded = null;
    setContentEditing();
    renderSiteEditor();
    contentStatus.textContent = 'Publicado no site.';
  } catch (error) {
    if (uploaded) await db.storage.from(uploaded.bucket).remove([uploaded.path]);
    contentStatus.textContent = error.message;
  } finally {
    controls.inert = false;
    contentTabs.forEach(button => { button.disabled = false; });
    contentBusy = false;
  }
}

async function uploadSiteFile(file, remember) {
  const video = kind === 'training';
  const extensions = video ? { 'video/mp4': 'mp4', 'video/webm': 'webm' } :
    { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  const extension = extensions[file.type];
  if (!extension || file.size > (video ? 50 : 1) * 1024 * 1024) {
    throw new Error(video ? 'Use um vídeo MP4 ou WebM de até 50 MB.' : 'Use uma imagem JPG, PNG ou WebP de até 1 MB.');
  }
  const bucket = video ? 'l5-site-videos' : 'l5-site-photos';
  const path = crypto.randomUUID() + '.' + extension;
  const storage = db.storage.from(bucket);
  const { error } = await storage.upload(path, file, { contentType: file.type });
  if (error) throw new Error('Falha no upload. Confira a conexão e o espaço disponível.');
  remember({ bucket, path });
  return storage.getPublicUrl(path).data.publicUrl;
}

function selectContentKind(nextKind) {
  kind = nextKind;
  groupName = undefined;
  contentTabs.forEach(tab => tab.setAttribute('aria-pressed', String(tab.dataset.kind === kind)));
  setContentEditing();
  renderSiteEditor();
}
const contentRoutes = { player: '#jogadores', training: '#treinos', match: '#jogos' };
contentTabs.forEach(button => button.addEventListener('click', () => {
  location.hash = contentRoutes[button.dataset.kind];
}));
categoryForm.addEventListener('submit', event => {
  event.preventDefault();
  const input = categoryForm.elements.category;
  const value = input.value.trim();
  const sub = value.match(/^sub[\s-]*(\d{1,2})$/i);
  const name = sub ? 'Sub-' + Number(sub[1]) : value;
  if (!name) return;
  changeContent(data => {
    if (data[kind].some(group => group.name.toLowerCase() === name.toLowerCase())) {
      throw new Error('Esta categoria já existe.');
    }
    data[kind].push({ name, items: [] });
    groupName = name;
    input.value = '';
  });
});
removeCategory.addEventListener('click', () => {
  if (!activeGroup() || !confirm('Remover esta categoria e seus itens do site público?')) return;
  changeContent(data => { data[kind] = data[kind].filter(group => group.name !== groupName); });
});
createMatch.addEventListener('click', () => {
  setContentEditing(undefined, true);
  content.elements.matchCategory.focus();
});
content.elements.matchCategory.addEventListener('change', syncMatchCategory);
cancelContentEdit.addEventListener('click', () => setContentEditing());
content.addEventListener('submit', event => {
  event.preventDefault();
  if (kind !== 'match' && !activeGroup()) return;
  const file = content.elements.file.files[0];
  const fields = Object.fromEntries(new FormData(content));
  changeContent(async (data, remember) => {
    const sourceGroup = data[kind].find(entry => entry.name === groupName);
    const old = sourceGroup?.items.find(item => item.id === editingMatch);
    let group = sourceGroup;
    if (kind === 'match') {
      let name = fields.matchCategory;
      if (name === '__new__') {
        const sub = fields.matchNewCategory.trim().match(/^(?:sub[\s-]*)?(\d{1,2})$/i);
        if (!sub || Number(sub[1]) < 1) throw new Error('Informe um Sub válido, como Sub-20.');
        name = 'Sub-' + Number(sub[1]);
      }
      if (!name) throw new Error('Escolha ou adicione uma categoria.');
      group = data.match.find(entry => entry.name.toLowerCase() === name.toLowerCase());
      if (!group) {
        group = { name, items: [] };
        data.match.push(group);
      }
    }
    const url = file ? await uploadSiteFile(file, remember) : old?.url;
    const item = { id: old?.id || crypto.randomUUID(), url };
    if (kind === 'match') {
      item.title = fields.opponent.trim();
      if (!item.title) throw new Error('Informe o adversário.');
      Object.assign(item, old && !old.date && !fields.matchDay && !fields.matchTime ?
        { date: '', note: old.dateNote ?? old.note } : gameDate(fields.matchDay, fields.matchTime));
      item.address = fields.matchAddress.trim();
      item.dateNote = item.note;
      item.note = [item.dateNote, item.address].filter(Boolean).join(' · ');
      item.score = fields.score.trim();
      item.state = item.score ? 'Já realizado' : item.date ? 'Agendado' : 'A confirmar';
    } else {
      item.title = kind === 'player' ? 'Foto ' + (group.items.length + 1) : 'Treino ' + group.name;
    }
    if (old && sourceGroup === group) {
      group.items[group.items.indexOf(old)] = item;
    } else {
      if (old) sourceGroup.items = sourceGroup.items.filter(entry => entry.id !== old.id);
      group.items.push(item);
    }
  });
});
window.addEventListener('l5-admin-ready', () => {
  if (!contentBusy) loadSiteContent();
});

const metaTestButton = document.querySelector('#meta-test');
const metaTestStatus = document.querySelector('#meta-test-status');

metaTestButton.addEventListener('click', async () => {
  metaTestButton.disabled = true;
  metaTestStatus.textContent = 'Enviando teste…';

  try {
    const { error } = await db.functions.invoke('l5-meta-test', { body: {} });
    if (error) {
      const response = error.context;
      if (response?.status === 503) {
        const details = await response.json().catch(() => null);
        if (details?.invalid?.length) {
          throw new Error('Corrija ou adicione no Supabase: ' + details.invalid.join(', '));
        }
        throw new Error('Serviço temporariamente indisponível. Tente novamente.');
      }
      throw new Error('O teste falhou. Confira a sessão do painel, o token e o destinatário cadastrado na Meta.');
    }
    metaTestStatus.textContent = 'A Meta aceitou o envio. Confira a entrega no WhatsApp de teste.';
  } catch (error) {
    metaTestStatus.textContent = error.message;
  } finally {
    metaTestButton.disabled = false;
  }
});

route();
