import { setTimeout as sleep } from 'node:timers/promises';

const { L5_WORKER_TOKEN: token, WAHA_API_KEY: wahaKey, WAHA_SESSION: session = 'default', L5_PIX_KEY: pix } = process.env;
const server = 'https://ayfgfqdtqyrdhnafqgkh.supabase.co/functions/v1/l5-worker';
const waha = 'http://127.0.0.1:3000';
const dryRun = !process.argv.includes('--live');
if (!token || token.length < 32 || (!dryRun && (!wahaKey || !pix))) {
  console.error('Configure L5_WORKER_TOKEN e, para envio real, WAHA_API_KEY e L5_PIX_KEY.');
  process.exit(1);
}

async function post(url, headers, body) {
  return fetch(url, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10000),
  });
}
async function call(route, body = {}) {
  const result = await post(server + '/' + route, { Authorization: 'Bearer ' + token }, body);
  if (!result.ok) throw new Error('API L5: HTTP ' + result.status);
  return result.json();
}
if (dryRun) {
  const result = await post(server + '/check', { Authorization: 'Bearer ' + token }, {});
  if (result.status !== 404) throw new Error('API L5: HTTP ' + result.status);
  console.log('Conexão e autenticação verificadas. Nenhum lembrete foi retirado da fila.');
  process.exit(0);
}

async function send(job) {
  const date = job.due_date.split('-').reverse().join('/');
  const value = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(job.amount_cents / 100);
  const text = 'Olá, ' + job.guardian_name + '! A mensalidade de ' + job.student_name + ' da Escola de Futebol L5 ' +
    (job.kind === 'due_today' ? 'vence hoje' : 'vence em ' + date) + ' (' + value + '). Chave Pix: ' + pix +
    '. Se já pagou, desconsidere ou envie o comprovante neste chat.';
  const result = await post(waha + '/api/sendText', { 'X-Api-Key': wahaKey }, {
    session, chatId: job.guardian_phone.replace(/^\+/, '') + '@c.us', text,
  });
  return result.ok ? 'sent' : 'failed';
}

while (true) {
  let job;
  try {
    ({ job } = await call('claim'));
    if (job) {
      const status = await send(job);
      await call('finish', { id: job.id, claim_id: job.claim_id, status });
      console.log('Lembrete registrado como ' + status + '.');
    }
  } catch (error) {
    console.error(job ? 'Envio ou confirmação ambígua. O item ficou reservado para conferência.' : error.message);
  }
  await sleep(job ? 3500 : 30000);
}
