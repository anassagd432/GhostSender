import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { GlowButton } from "../components/ui/GlowButton";

export function WhatsAppConnect() {
  const [qr, setQr] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const poll = async () => {
    try {
      const res = await api.whatsappQr();
      setQr(res.qr);
      setIsConnected(res.isConnected);
    } catch (e: any) {
      setError(e.message);
    }
  };

  useEffect(() => {
    poll();
    const t = setInterval(poll, 1500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="text-xl font-semibold text-white">WhatsApp Connect</div>
          <div className="text-sm text-slate-300">Scan QR to link your WhatsApp. Firewall will only respond to verified leads.</div>
        </div>
        <GlowButton
          onClick={async () => {
            setError(null);
            try {
              await api.whatsappInit();
              await poll();
            } catch (e: any) {
              setError(e.message);
            }
          }}
        >
          Generate QR
        </GlowButton>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-black/20 p-6">
          <div className="text-sm font-semibold text-white">Status</div>
          <div className="mt-2 text-sm text-slate-300">
            {isConnected ? (
              <span className="text-emerald-300">Connected</span>
            ) : (
              <span className="text-amber-300">Not connected</span>
            )}
          </div>
          <div className="mt-4 text-xs text-slate-500">
            Security: incoming messages are ignored unless the sender is in the Leads database.
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 p-6">
          <div className="text-sm font-semibold text-white">QR Code</div>
          <div className="mt-4 flex items-center justify-center">
            {qr ? (
              <img
                src={qr}
                alt="WhatsApp QR"
                className="h-[260px] w-[260px] rounded-2xl border border-white/10 bg-white p-3"
              />
            ) : (
              <div className="text-sm text-slate-400">Click “Generate QR”.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
