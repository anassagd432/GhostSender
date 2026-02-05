import { useState } from "react";
import { api } from "../lib/api";
import { GlowButton } from "../components/ui/GlowButton";

export function Campaign() {
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("{Hi|Hello|Hey} — quick question");
  const [body, setBody] = useState(
    "{Hi|Hello|Hey} there,\n\nI saw your website and I think I can help you get more leads.\n\nWant a 10-min call?"
  );
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xl font-semibold text-white">Campaign (MVP)</div>
        <div className="text-sm text-slate-300">Send a single test email through the SMTP Rotator (Spintax supported).</div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}
      {result && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          {result}
        </div>
      )}

      <div className="grid gap-4">
        <label className="space-y-2">
          <div className="text-xs text-slate-400">To</div>
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500/40"
            placeholder="lead@email.com"
          />
        </label>

        <label className="space-y-2">
          <div className="text-xs text-slate-400">Subject</div>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500/40"
          />
        </label>

        <label className="space-y-2">
          <div className="text-xs text-slate-400">Body</div>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="min-h-[180px] w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500/40"
          />
          <div className="text-xs text-slate-500">
            Spintax example: <span className="font-mono">{`{Hi|Hello|Hey}`}</span>
          </div>
        </label>

        <GlowButton
          onClick={async () => {
            setError(null);
            setResult(null);
            try {
              const r = await api.sendEmail({ to, subject, body });
              setResult(`Sent! Provider: ${r.provider ?? "(unknown)"} — messageId: ${r.messageId ?? "(n/a)"}`);
            } catch (e: any) {
              setError(e.message);
            }
          }}
        >
          Send test email
        </GlowButton>
      </div>

      <div className="rounded-3xl border border-white/10 bg-black/20 p-6 text-sm text-slate-300">
        <div className="font-semibold text-white">Note</div>
        <p className="mt-2">
          For sending to work, you must add at least 1 SMTP account via the backend endpoint:
          <span className="ml-1 font-mono text-slate-200">POST /api/smtp</span>.
        </p>
      </div>
    </div>
  );
}
