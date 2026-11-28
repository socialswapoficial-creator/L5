const endpoint = Deno.env.get("SUPABASE_URL");
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const workerToken = Deno.env.get("L5_WORKER_TOKEN");
const response = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function equalToken(value: string, expected: string) {
  const digest = async (text: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  const [left, right] = await Promise.all([digest(value), digest(expected)]);
  return left.reduce((diff, byte, index) => diff | (byte ^ right[index]), 0) === 0;
}

async function rpc(name: string, args: Record<string, unknown>) {
  const result = await fetch(endpoint + "/rest/v1/rpc/" + name, {
    method: "POST",
    headers: { apikey: serviceKey!, Authorization: "Bearer " + serviceKey, "Content-Type": "application/json" },
    body: JSON.stringify(args),
    signal: AbortSignal.timeout(8000),
  });
  if (!result.ok) throw new Error("Database operation failed");
  return result.json();
}

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;

Deno.serve(async request => {
  if (request.method !== "POST") return response({ error: "method_not_allowed" }, 405);
  if (!workerToken || workerToken.length < 32 || !endpoint || !serviceKey) {
    return response({ error: "worker_not_configured" }, 503);
  }
  if (!await equalToken(request.headers.get("Authorization") || "", "Bearer " + workerToken)) {
    return response({ error: "unauthorized" }, 401);
  }
  const route = new URL(request.url).pathname.split("/").at(-1);
  try {
    if (route === "claim") {
      const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Fortaleza" }).format(new Date());
      await rpc("l5_schedule_payment_reminders", { p_day: day });
      const jobs = await rpc("l5_claim_payment_reminder", {});
      return response({ job: jobs[0] ?? null });
    }
    if (route === "finish") {
      const job = await request.json().catch(() => null);
      if (!job || !uuid.test(job.id) || !uuid.test(job.claim_id) || !["sent", "failed"].includes(job.status)) {
        return response({ error: "invalid_result" }, 400);
      }
      const updated = await rpc("l5_finish_payment_reminder", { p_id: job.id, p_claim: job.claim_id, p_status: job.status });
      return updated ? response({ ok: true }) : response({ error: "claim_not_active" }, 409);
    }
    return response({ error: "not_found" }, 404);
  } catch {
    return response({ error: "service_unavailable" }, 503);
  }
});