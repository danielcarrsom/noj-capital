const RESEND_API = "https://api.resend.com/emails";

export type SendResendEmailInput = {
  to: string;
  subject: string;
  html: string;
  from?: string;
};

export async function sendResendEmail(input: SendResendEmailInput): Promise<{ ok: true; id?: string } | { ok: false; error: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }

  const from = input.from ?? process.env.RESEND_FROM_EMAIL?.trim() ?? "NOJ Capital <packages@noj.capital>";

  const res = await fetch(RESEND_API, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      html: input.html
    })
  });

  const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!res.ok) {
    return { ok: false, error: json.message ?? `Resend error (${res.status})` };
  }
  return { ok: true, id: json.id };
}
