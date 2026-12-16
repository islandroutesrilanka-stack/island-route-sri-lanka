import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { esc, sendTelegramMessage } from "@/lib/telegram";
import { triage } from "@/lib/whatsapp-triage";

/**
 * WhatsApp Cloud API webhook: OPTIONAL, and OFF unless configured.
 *
 * What it does: when a guest messages the business number, Meta POSTs the
 * message here. We parse it, draft a first reply (lib/whatsapp-triage.ts) and
 * send the owner a Telegram alert with the guest's message, what it told us,
 * and a one-tap link that opens WhatsApp with the draft typed in.
 *
 * What it never does: reply to the guest, quote a price, confirm a booking,
 * or store the message. The planner reads the draft and presses send. That
 * keeps every customer message a human decision, and keeps this on Meta's
 * free tier: receiving webhooks costs nothing, and we send nothing through
 * the API.
 *
 * Switched on by two environment variables (Vercel → Settings → Environment
 * Variables), both set when the app is created in Meta for Developers:
 *   WHATSAPP_VERIFY_TOKEN — any long random string, typed into Meta's webhook
 *                           form as the "Verify token"
 *   WHATSAPP_APP_SECRET   — App settings → Basic → App secret; used to check
 *                           that each POST really came from Meta
 * With either missing the route answers 404, exactly as if it did not exist.
 * Alerts reuse TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID (lib/telegram.ts).
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const notFound = () => new NextResponse("Not found", { status: 404 });

const sameSecret = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Meta's one-time subscription check when the webhook URL is saved. */
export async function GET(req: NextRequest) {
  const token = process.env.WHATSAPP_VERIFY_TOKEN;
  if (!token) return notFound();
  const q = req.nextUrl.searchParams;
  if (
    q.get("hub.mode") === "subscribe" &&
    sameSecret(q.get("hub.verify_token") ?? "", token)
  ) {
    return new NextResponse(q.get("hub.challenge") ?? "", { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

type WaPayload = {
  entry?: {
    changes?: {
      value?: {
        contacts?: { wa_id?: string; profile?: { name?: string } }[];
        messages?: { from?: string; type?: string; text?: { body?: string } }[];
      };
    }[];
  }[];
};

export async function POST(req: NextRequest) {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret || !process.env.WHATSAPP_VERIFY_TOKEN) return notFound();

  // The signature covers the raw bytes, so read them before parsing.
  const raw = await req.text();
  const sig = req.headers.get("x-hub-signature-256") ?? "";
  const expected = "sha256=" + createHmac("sha256", secret).update(raw).digest("hex");
  if (!sameSecret(sig, expected)) {
    return new NextResponse("Bad signature", { status: 401 });
  }

  let body: WaPayload;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: true });
  }

  /* Status callbacks (sent / delivered / read) arrive here too and carry no
     `messages`; only a guest's text is triaged. Media and voice notes get a
     plain alert so they are not missed. */
  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const v = change.value;
      for (const m of v?.messages ?? []) {
        const from = (m.from ?? "").replace(/[^\d]/g, "");
        if (!from) continue;
        const name = v?.contacts?.find((c) => c.wa_id === m.from)?.profile?.name ?? "";
        const who = `${esc(name || "A guest")} (+${from})`;

        if (m.type !== "text" || !m.text?.body) {
          await sendTelegramMessage(
            `💬 <b>WhatsApp from ${who}</b>\nA ${esc(m.type ?? "non-text")} message. Open WhatsApp to see it.`,
          );
          continue;
        }

        const text = m.text.body.slice(0, 800);
        const { draft } = triage(text, { name, via: "whatsapp" });
        const link = `https://wa.me/${from}?text=${encodeURIComponent(draft.text)}`;
        const understood = draft.known.length
          ? draft.known.map((k) => `• ${esc(k.label)}: ${esc(k.value)}`).join("\n")
          : "• Nothing specific yet";

        await sendTelegramMessage(
          [
            `💬 <b>New WhatsApp enquiry from ${who}</b>`,
            "",
            `<i>${esc(text)}</i>`,
            "",
            "<b>Understood</b>",
            understood,
            "",
            "<b>Draft reply</b> (no price, nothing confirmed)",
            esc(draft.text),
            "",
            `<a href="${esc(link)}">Open WhatsApp with this draft</a>`,
          ].join("\n"),
        );
      }
    }
  }

  // Always 200 once the signature checks out: Meta retries anything else.
  return NextResponse.json({ ok: true });
}
