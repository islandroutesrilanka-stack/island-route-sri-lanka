"use client";

import { useMemo, useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import { triage } from "@/lib/whatsapp-triage";

/**
 * Admin → WhatsApp reply helper.
 *
 * Paste a guest's WhatsApp message, see what it already tells us, and get a
 * draft reply that asks only for what is missing. Nothing here sends anything
 * or touches the database: "Open in WhatsApp" opens the chat with the draft
 * typed in, and the planner reads it and presses send. The draft never
 * contains a price or confirms a booking (see lib/whatsapp-triage.ts).
 */
const EXAMPLE =
  "Hi! We are 2 adults and 2 kids arriving 12 Jan. Looking for a driver for about 10 days: Sigiriya, Kandy, Ella then the beach. Thanks, Sarah";

export default function WhatsAppHelperPage() {
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [edited, setEdited] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { draft } = useMemo(() => triage(message, { name }), [message, name]);
  const text = edited ?? draft.text;
  const digits = phone.replace(/[^\d]/g, "");

  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const input =
    "w-full border border-ink/15 bg-white px-3 py-2.5 text-sm text-ink focus:border-copper focus:outline-none";

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl text-ink">WhatsApp reply helper</h1>
      <p className="mt-1 text-sm text-ink/55">
        Paste a guest&rsquo;s message. The helper picks out the dates, guests and
        places they mention and drafts a polite reply asking only for what&rsquo;s
        missing. It never includes a price or confirms a booking, and nothing is
        sent until you press send in WhatsApp.
      </p>

      <div className="mt-7 space-y-4">
        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor="wa-msg" className="eyebrow text-ink/70">
              Guest&rsquo;s message
            </label>
            {!message && (
              <button
                type="button"
                onClick={() => setMessage(EXAMPLE)}
                className="text-[12px] text-ink/45 underline-offset-2 hover:text-copper-deep hover:underline"
              >
                Try an example
              </button>
            )}
          </div>
          <textarea
            id="wa-msg"
            rows={5}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setEdited(null);
            }}
            placeholder="Paste the WhatsApp message here"
            className={`${input} mt-2`}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="wa-name" className="eyebrow text-ink/70">
              Name (optional)
            </label>
            <input
              id="wa-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setEdited(null);
              }}
              placeholder="As shown in WhatsApp"
              className={`${input} mt-2`}
            />
          </div>
          <div>
            <label htmlFor="wa-phone" className="eyebrow text-ink/70">
              Their number (optional)
            </label>
            <input
              id="wa-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+44 7700 900123"
              inputMode="tel"
              className={`${input} mt-2`}
            />
          </div>
        </div>
      </div>

      {message.trim() && (
        <div className="mt-9 border border-ink/10 bg-white/70 p-6 md:p-8">
          <h2 className="font-display text-2xl text-ink">What they told us</h2>
          {draft.known.length ? (
            <dl className="mt-4 flex flex-wrap gap-2">
              {draft.known.map((k) => (
                <div key={k.label} className="bg-dune px-3 py-1.5 text-[13px]">
                  <dt className="inline text-ink/50">{k.label}: </dt>
                  <dd className="inline text-ink">{k.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-3 text-sm text-ink/55">
              Nothing specific yet, so the draft asks for the basics.
            </p>
          )}
          <p className="mt-4 text-[13px] text-ink/50">
            Check these against the message: the helper reads common phrasings,
            and anything it isn&rsquo;t sure of (such as 03/04 dates) it leaves
            out and asks about instead.
          </p>

          <div className="mt-8 flex items-baseline justify-between">
            <h2 className="font-display text-2xl text-ink">Draft reply</h2>
            {edited !== null && (
              <button
                type="button"
                onClick={() => setEdited(null)}
                className="text-[12px] text-ink/45 hover:text-copper-deep"
              >
                Undo my edits
              </button>
            )}
          </div>
          <textarea
            aria-label="Draft reply"
            rows={Math.min(18, text.split("\n").length + 2)}
            value={text}
            onChange={(e) => setEdited(e.target.value)}
            className={`${input} mt-3 font-[inherit] leading-relaxed`}
          />

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={copy}
              className="inline-flex items-center gap-2 border border-ink/20 px-4 py-2.5 text-[12px] uppercase tracking-[0.12em] text-ink/70 transition-colors hover:border-copper hover:text-copper"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied" : "Copy reply"}
            </button>
            {digits.length >= 8 && (
              <a
                href={`https://wa.me/${digits}?text=${encodeURIComponent(text)}`}
                target="_blank"
                rel="noopener noreferrer"
                data-wa-source="admin:reply-helper"
                className="inline-flex items-center gap-2 bg-wa px-4 py-2.5 text-[12px] uppercase tracking-[0.12em] text-white transition-colors hover:bg-wa-dark"
              >
                <MessageCircle size={14} /> Open in WhatsApp
              </a>
            )}
            <span className="text-[12px] text-ink/45">
              Add the fixed price from your rate sheet when you send the quote.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
