import { motion } from "framer-motion";
import { Sparkles, Mail, CalendarDays, FolderOpen, Webhook } from "lucide-react";
import { LoginForm } from "../components/login-form";
import { BrandLogo } from "../components/BrandLogo";
import { AmbientBackground } from "../components/AmbientBackground";

const highlights = [
  { icon: Mail, label: "Gmail", cls: "border-rose-400/25 bg-rose-500/10 text-rose-200" },
  { icon: CalendarDays, label: "Calendar", cls: "border-sky-400/25 bg-sky-500/10 text-sky-200" },
  { icon: FolderOpen, label: "Drive", cls: "border-emerald-400/25 bg-emerald-500/10 text-emerald-200" },
  { icon: Webhook, label: "Webhooks", cls: "border-fuchsia-400/25 bg-fuchsia-500/10 text-fuchsia-200" },
];

function Login() {
  return (
    <main className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-4 py-12 text-white">
      <AmbientBackground />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Brand */}
        <div className="mb-7 flex flex-col items-center text-center">
          <BrandLogo size="lg" />
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-gradient-to-r from-fuchsia-500/15 via-violet-500/15 to-cyan-500/15 px-3.5 py-1 text-[11px] font-medium text-fuchsia-100">
            <Sparkles className="size-3 text-cyan-300" />
            <span>Next-Gen AI Agent Automation</span>
          </div>
        </div>

        {/* Gradient-Bordered Login Card */}
        <div className="rounded-[26px] bg-gradient-to-br from-fuchsia-500/40 via-violet-500/30 to-cyan-400/35 p-[1.5px] shadow-[0_24px_80px_rgba(139,92,246,0.28)]">
          <div className="rounded-3xl bg-[#0a0d1f]/95 p-6 backdrop-blur-2xl sm:p-8">
            <LoginForm />
          </div>
        </div>

        {/* Colorful Capability Pills */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {highlights.map(({ icon: Icon, label, cls }) => (
            <span
              key={label}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${cls}`}
            >
              <Icon className="size-3" />
              {label}
            </span>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-zinc-500">
          Powered by AutomateAI intelligent workflows
        </p>
      </motion.div>
    </main>
  );
}

export default Login;
