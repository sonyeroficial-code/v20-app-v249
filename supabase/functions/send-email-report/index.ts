const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") || "";
const FROM_EMAIL =
  Deno.env.get("REPORT_FROM_EMAIL") || "Constancias <onboarding@resend.dev>";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function safe(value: unknown, max = 90) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;")
    .trim()
    .slice(0, max);
}

function maskPhone(value: unknown) {
  const digits = String(value || "").replace(/\D/g, "");
  return digits.length >= 3 ? `XXXXXXXX${digits.slice(-3)}` : "No registrado";
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json({ error: "method_not_allowed" }, 405);
  }
  if (!RESEND_API_KEY) {
    return json({ error: "email_not_configured" }, 503);
  }

  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ error: "invalid_email" }, 400);
    }

    const holder = safe(body.holder || "Usuario");
    const beneficiary = safe(body.beneficiary || "Beneficiario");
    const senderPhone = maskPhone(body.sender_phone);
    const beneficiaryPhone = maskPhone(body.beneficiary_phone);
    const date = safe(body.date || new Date().toLocaleString("es-PE"), 70);
    const operation = safe(body.operation || "-", 35);
    const rawAmount = safe(body.amount || "0.00", 25);
    const amount = rawAmount.includes("S/") ? rawAmount : `S/ ${rawAmount}`;

    const html = `<!doctype html>
<html lang="es">
<body style="margin:0;padding:0;background:#17171a;font-family:Arial,Helvetica,sans-serif;color:#f5f1f5">
  <div style="padding:20px 10px;background:#17171a">
    <div style="max-width:560px;margin:0 auto;background:#080808;border:1px solid #302a31;border-radius:18px;overflow:hidden">
      <div style="padding:26px 24px 22px;text-align:center;background:linear-gradient(180deg,#28102d 0%,#080808 100%)">
        <div style="color:#b636c2;font-size:34px;font-weight:900;font-style:italic;line-height:1">Yape</div>
        <p style="margin:28px 0 0;color:#f19af2;font-size:20px">¡Hola, ${holder}!</p>
        <h1 style="margin:18px 0 0;color:#ec76ec;font-size:31px;line-height:1.2">¡Acabas de yapear<br>exitosamente!</h1>
      </div>

      <div style="padding:24px 28px 30px">
        <div style="padding:22px 0 30px;text-align:center;border-top:1px solid #242124;border-bottom:1px solid #242124">
          <div style="color:#8f8990;font-size:17px">Monto de yapeo*</div>
          <div style="margin-top:12px;color:#ea79ed;font-size:52px;font-weight:500;line-height:1">${amount}</div>
        </div>

        <table role="presentation" style="width:100%;margin-top:22px;border-collapse:collapse;color:#ded9de;font-size:15px;line-height:1.35">
          <tr><td style="width:48%;padding:10px 8px;color:#8f8990;text-align:right">Yapero</td><td style="padding:10px 8px 10px 20px;font-weight:700">${holder}</td></tr>
          <tr><td style="padding:10px 8px;color:#8f8990;text-align:right">Tu número de celular</td><td style="padding:10px 8px 10px 20px">${senderPhone}</td></tr>
          <tr><td style="padding:10px 8px;color:#8f8990;text-align:right">Fecha y hora de la operación</td><td style="padding:10px 8px 10px 20px">${date}</td></tr>
          <tr><td style="padding:10px 8px;color:#8f8990;text-align:right">Celular del beneficiario</td><td style="padding:10px 8px 10px 20px">${beneficiaryPhone}</td></tr>
          <tr><td style="padding:10px 8px;color:#8f8990;text-align:right">Nombre del beneficiario</td><td style="padding:10px 8px 10px 20px;font-weight:700">${beneficiary}</td></tr>
          <tr><td style="padding:10px 8px;color:#8f8990;text-align:right">N.º de operación</td><td style="padding:10px 8px 10px 20px;font-weight:700">${operation}</td></tr>
        </table>

        <p style="margin:26px 0 0;color:#777078;text-align:center;font-size:12px">Constancia informativa generada por tu aplicación.</p>
      </div>
    </div>
  </div>
</body>
</html>`;

    const resend = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [email],
        subject: `Constancia de yapeo ${amount}`,
        html,
      }),
    });

    const result = await resend.json();
    if (!resend.ok) {
      return json({ error: "provider_error", detail: result }, 502);
    }
    return json({ ok: true, id: result.id });
  } catch (_) {
    return json({ error: "invalid_request" }, 400);
  }
});
