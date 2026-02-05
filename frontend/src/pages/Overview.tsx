import { useEffect, useMemo, useState } from "react";
import { api, type Lead } from "../lib/api";
import { GlowButton } from "../components/ui/GlowButton";

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="text-xs text-slate-400">{label}</div>
      <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
    </div>
  );
}

export function Overview() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [domain, setDomain] = useState("example.com");

  useEffect(() => {
    api
      .leads()
      .then(setLeads)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const counts = useMemo(() => {
    const total = leads.length;
    const withEmail = leads.filter((l) => l.email).length;
    const withPhone = leads.filter((l) => l.phone).length;
    return { total, withEmail, withPhone };
  }, [leads]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="text-xl font-semibold text-white">Overview</div>
          <div className="text-sm text-slate-300">This is the MVP control room. Backend must be running on port 3000.</div>
        </div>

        <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/20 p-4 md:flex-row md:items-center">
          <div className="text-sm text-slate-300">Quick Hunt</div>
          <input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500/40 md:w-[260px]"
            placeholder="domain.com"
          />
          <GlowButton
            onClick={async () => {
              setError(null);
              try {
                await api.hunt(domain);
                const refreshed = await api.leads();
                setLeads(refreshed);
              } catch (e: any) {
                setError(e.message);
              }
            }}
          >
            Hunt
          </GlowButton>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Verified Leads" value={loading ? "…" : String(counts.total)} />
        <Stat label="With Email" value={loading ? "…" : String(counts.withEmail)} />
        <Stat label="With Phone" value={loading ? "…" : String(counts.withPhone)} />
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
        <div className="text-sm font-semibold text-white">MVP checklist</div>
        <ul className="mt-3 space-y-2 text-sm text-slate-300">
          <li>• Add SMTP account → send test email</li>
          <li>• Init WhatsApp → scan QR → add a lead phone → verify firewall</li>
          <li>• Hunt domains → confirm leads appear here</li>
        </ul>
      </div>
    </div>
  );
}
