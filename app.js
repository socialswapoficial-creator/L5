const login = document.querySelector('#login');
const shell = document.querySelector('.shell');
const loginStatus = login.querySelector('[role=status]');
const db = window.supabase?.createClient(
  'https://ayfgfqdtqyrdhnafqgkh.supabase.co',
  'sb_publishable_hvJL2DD4lxGGEJp20Myr0g_cHBGm-_m',
  { auth: { persistSession: false } }
);
const filters = [...document.querySelectorAll('[data-filter]')];
const search = document.querySelector('input[type=search]');
const tbody = document.querySelector('tbody');
const dialog = document.querySelector('dialog');
const approval = document.querySelector('#approval');
const leadButton = document.querySelector('#make-lead');
const detailStatus = document.querySelector('#detail-status');
const statuses = { new: 'Nova', lead: 'Lead', approved: 'Não ativo' };
const arrival = document.querySelector('#arrival');
let knownApplications;
function isActive(entry) {
  return entry.l5_enrollments?.status === 'active';
}
function statusLabel(entry) {
  return isActive(entry) ? 'Ativo' : statuses[entry.status];
}
let entries = [];
let activeEntry;
let accessVersion = 0;

function phoneNumber(value) {
  const digits = value.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '');
  return /^\d{10,11}$/.test(digits) ? '+55' + digits : null;
}

function whatsappLink(phone) {
  return 'https://wa.me/' + phone.replace(/\D/g, '');
}

function showDetails(entry) {
  activeEntry = entry;
  document.querySelector('#detail-name').textContent = entry.student_name;
  const details = document.querySelector('#details');
  details.replaceChildren();
  for (const [label, value] of [['Nome da criança', entry.student_name], ['Responsável', entry.guardian_name || 'Não informado'],
    ['Telefone', entry.guardian_phone], ['Categoria', entry.category], ['Recebida em', new Date(entry.created_at).toLocaleDateString('pt-BR')], ['Situação', statusLabel(entry)]]) {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value;
    details.append(dt, dd);
  }
  document.querySelector('#whatsapp').href = whatsappLink(entry.guardian_phone);
  leadButton.hidden = entry.status !== 'new';
  approval.reset();
  approval.elements.active.value = isActive(entry) ? 'yes' : 'no';
  approval.elements.paid.value = entry.l5_enrollments?.last_paid_on || '';
  approval.elements.due.value = entry.l5_enrollments?.next_due_on || '';
  detailStatus.textContent = '';
  render();
  dialog.showModal();
}

function render() {
  const filter = filters.find(button => button.getAttribute('aria-pressed') === 'true').dataset.filter;
  const query = search.value.trim().toLocaleLowerCase('pt-BR');
  const matches = entries.filter(entry => (filter === 'Todos' || entry.status === filter ||
    (filter === 'active' && isActive(entry)) || (filter === 'inactive' && !isActive(entry))) &&
    [entry.student_name, entry.guardian_name, entry.guardian_phone, entry.category]
      .some(value => value?.toLocaleLowerCase('pt-BR').includes(query)));
  tbody.replaceChildren();
  for (const entry of matches) {
    const row = tbody.insertRow();
    row.classList.toggle('selected', entry.id === activeEntry?.id);
    const values = [entry.student_name, entry.category, entry.guardian_name || '—',
      new Date(entry.created_at).toLocaleDateString('pt-BR'), statusLabel(entry)];
    const labels = ['Jogador', 'Categoria', 'Responsável', 'Recebida em', 'Situação'];
    values.forEach((value, index) => {
      const cell = row.insertCell();
      cell.dataset.label = labels[index];
      cell.textContent = value;
    });
    const cell = row.insertCell();
    const contact = document.createElement('a');
    contact.href = whatsappLink(entry.guardian_phone);
    contact.target = '_blank';
    contact.rel = 'noopener noreferrer';
    contact.textContent = entry.guardian_phone;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'details-button';
    button.textContent = 'Ver';
    button.addEventListener('click', () => showDetails(entry));
    cell.append(contact, ' ', button);
  }
  document.querySelector('#count').textContent = matches.length + ' registro(s)';
  document.querySelector('.empty').hidden = matches.length > 0;
}

async function refreshApplications() {
  const version = accessVersion;
  const { data, error } = await db.from('l5_applications')
    .select('*, l5_enrollments(status,last_paid_on,next_due_on)').order('created_at', { ascending: false });
  if (version !== accessVersion) return;
  if (error) {
    document.querySelector('#count').textContent = 'Não foi possível carregar as pré-inscrições.';
    return;
  }
  const newCount = knownApplications ? data.filter(entry =>
    entry.status === 'new' && !knownApplications.has(entry.id)).length : 0;
  if (newCount) {
    arrival.textContent = newCount === 1 ? 'Chegou uma nova pré-inscrição.' : 'Chegaram ' + newCount + ' novas pré-inscrições.';
    arrival.hidden = false;
  }
  knownApplications = new Set(data.map(entry => entry.id));
  entries = data;
  render();
}

window.refreshL5Applications = refreshApplications;

async function setSession(session) {
  const version = ++accessVersion;
  shell.hidden = true;
  login.hidden = false;
  if (dialog.open) dialog.close();
  entries = [];
  activeEntry = null;
  render();
  if (!session) { knownApplications = null; arrival.hidden = true; return; }
  const { data, error } = await db.rpc('l5_is_admin');
  if (version !== accessVersion) return;
  if (error || !data) {
    loginStatus.textContent = 'Este acesso não está liberado para o painel.';
    await db.auth.signOut();
    return;
  }
  login.hidden = true;
  shell.hidden = false;
  window.dispatchEvent(new Event('l5-admin-ready'));
  await refreshApplications();
}

login.addEventListener('submit', async event => {
  event.preventDefault();
  if (!db) { loginStatus.textContent = 'Serviço indisponível. Recarregue a página.'; return; }
  loginStatus.textContent = 'Entrando…';
  const { error } = await db.auth.signInWithPassword({
    email: login.elements.email.value.trim(), password: login.elements.password.value,
  });
  if (error) loginStatus.textContent = 'Confira o e-mail, a senha e a confirmação do cadastro.';
});
document.querySelector('#register').addEventListener('click', async () => {
  if (!db || !login.reportValidity()) return;
  const { error } = await db.auth.signUp({
    email: login.elements.email.value.trim(), password: login.elements.password.value,
    options: { emailRedirectTo: location.origin },
  });
  loginStatus.textContent = error ? 'Não foi possível criar o acesso agora.' :
    'Confira o link de confirmação no seu e-mail. Depois volte e entre no painel.';
});
document.querySelector('#logout').addEventListener('click', () => db.auth.signOut());

for (const button of filters) button.addEventListener('click', () => {
  filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  render();
});
search.addEventListener('input', render);

leadButton.addEventListener('click', async () => {
  const entry = activeEntry;
  leadButton.disabled = true;
  try {
    const { error } = await db.from('l5_applications').update({ status: 'lead' })
      .eq('id', entry.id).eq('status', 'new');
    if (error) { detailStatus.textContent = 'Não foi possível marcar como lead.'; return; }
    dialog.close();
    await refreshApplications();
  } finally { leadButton.disabled = false; }
});
approval.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = approval.querySelector('button');
  submit.disabled = true;
  try {
    const { error } = await db.rpc('l5_set_application_active', {
      application: activeEntry.id, active: approval.elements.active.value === 'yes', paid_on: approval.elements.paid.value || null,
      due_on: approval.elements.due.value || null,
    });
    if (error) { detailStatus.textContent = 'Não foi possível salvar a situação. Confira as datas.'; return; }
    dialog.close();
    await refreshApplications();
    window.dispatchEvent(new Event('l5-admin-ready'));
  } finally { submit.disabled = false; }
});
const manual = document.querySelector('#manual-lead');
manual.addEventListener('submit', async event => {
  event.preventDefault();
  const status = manual.querySelector('[role=status]');
  const number = phoneNumber(manual.elements.phone.value);
  if (!number) { status.textContent = 'Informe o telefone com DDD.'; return; }
  const button = manual.querySelector('button');
  button.disabled = true;
  try {
    const { error } = await db.from('l5_applications').insert({
      student_name: manual.elements.student.value.trim(), guardian_phone: number,
      category: manual.elements.category.value.trim(), status: 'lead',
    });
    status.textContent = error ? 'Não foi possível salvar o lead.' : 'Lead cadastrado.';
    if (!error) { manual.reset(); await refreshApplications(); }
  } finally { button.disabled = false; }
});

if (db) db.auth.onAuthStateChange((_event, session) => setTimeout(() => setSession(session), 0));

if (db) setInterval(() => {
  if (!shell.hidden && !document.hidden) refreshApplications();
}, 15000);

window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});
