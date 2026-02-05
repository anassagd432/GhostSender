import { NavLink, Outlet } from "react-router-dom";
import { cn } from "../../lib/utils";
import { LayoutGrid, Users, Mail, MessageSquare, Sparkles } from "lucide-react";

const nav = [
  { to: "/", label: "Overview", icon: LayoutGrid },
  { to: "/leads", label: "Leads", icon: Users },
  { to: "/campaign", label: "Campaign", icon: Mail },
  { to: "/whatsapp", label: "WhatsApp", icon: MessageSquare },
];

export function Shell() {
  return (
    <div className="min-h-screen">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-[260px_1fr]">
        <aside className="rounded-3xl border border-white/10 bg-white/5 shadow-glow">
          <div className="flex items-center gap-3 border-b border-white/10 p-5">
            <div className="h-10 w-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-cyan-300" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">GhostSender</div>
              <div className="text-xs text-slate-400">MVP Mission Control</div>
            </div>
          </div>

          <nav className="p-3">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition",
                      isActive
                        ? "bg-cyan-500/10 text-white border border-cyan-500/20"
                        : "text-slate-300 hover:bg-white/5"
                    )
                  }
                >
                  <Icon className="h-4 w-4 text-slate-400" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </aside>

        <main className="rounded-3xl border border-white/10 bg-white/5 shadow-glow overflow-hidden">
          <div className="border-b border-white/10 px-6 py-4">
            <div className="text-sm font-semibold text-white">Dashboard</div>
            <div className="text-xs text-slate-400">Connected via /api proxy → localhost:3000</div>
          </div>
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
