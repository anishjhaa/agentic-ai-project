import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Mail,
  CalendarDays,
  FolderOpen,
  CheckSquare,
  Users,
  Webhook,
  Check,
  ArrowLeft,
  ArrowUpRight,
  Sparkles,
  Unplug,
  X,
} from "lucide-react";
// Instagram icon commented out for future use
// import { FaInstagram } from "react-icons/fa";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import api from "@/api";
import { BrandLogo } from "@/components/BrandLogo";
import { AmbientBackground } from "@/components/AmbientBackground";

const integrationList = [
  {
    id: "gmail",
    name: "Gmail",
    category: "Google Workspace",
    description: "Read, summarize, and send emails through your AI agent.",
    icon: Mail,
    accent: "from-rose-500/25 to-orange-500/15 text-rose-300 border-rose-400/25",
    provider: "google",
  },
  {
    id: "googleCalendar",
    name: "Google Calendar",
    category: "Google Workspace",
    description: "Schedule meetings and inspect upcoming calendar events.",
    icon: CalendarDays,
    accent: "from-sky-500/25 to-indigo-500/15 text-sky-300 border-sky-400/25",
    provider: "google",
  },
  {
    id: "googleDrive",
    name: "Google Drive",
    category: "Google Workspace",
    description: "Search and list documents, PDFs, and files in your Drive.",
    icon: FolderOpen,
    accent:
      "from-emerald-500/25 to-teal-500/15 text-emerald-300 border-emerald-400/25",
    provider: "google",
  },
  {
    id: "googleTasks",
    name: "Google Tasks",
    category: "Google Workspace",
    description: "Create to-do items, reminders, and manage your task list.",
    icon: CheckSquare,
    accent:
      "from-amber-500/25 to-yellow-500/15 text-amber-300 border-amber-400/25",
    provider: "google",
  },
  {
    id: "googleContacts",
    name: "Google Contacts",
    category: "Google Workspace",
    description: "Look up contact emails and phone numbers automatically.",
    icon: Users,
    accent:
      "from-indigo-500/25 to-violet-500/15 text-indigo-300 border-indigo-400/25",
    provider: "google",
  },
  {
    id: "webhook",
    name: "Slack / Discord / Webhook",
    category: "Automation & Alerts",
    description:
      "Send instant AI alerts and summaries to Slack, Discord, Zapier, or n8n.",
    icon: Webhook,
    accent:
      "from-violet-500/25 to-cyan-500/15 text-cyan-300 border-cyan-400/25",
    provider: "webhook",
  },
  // Instagram integration commented out for future use
  // {
  //   id: "instagram",
  //   name: "Instagram",
  //   description: "Publish images with AI-generated captions and hashtags.",
  //   icon: FaInstagram,
  //   provider: "instagram",
  // },
];

const categories = ["All", "Google Workspace", "Automation & Alerts"];

export default function Integrations() {
  const [integrations, setIntegrations] = useState({});
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(null);
  const [disconnecting, setDisconnecting] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [showWebhookForm, setShowWebhookForm] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState("");
  const [webhookLabel, setWebhookLabel] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchIntegrations = useCallback(async () => {
    try {
      setError("");

      const { data } = await api.get("/api/integrations");

      setIntegrations(data.integrations || {});
    } catch (err) {
      console.error("Failed to fetch integrations:", err);

      setError(
        err.response?.data?.message ||
          "Failed to load integrations. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    const googleStatus = params.get("google");
    // const instagramStatus = params.get("instagram");
    const oauthError = params.get("error");

    if (googleStatus === "connected") {
      setSuccess("Google Workspace account connected successfully.");
    // } else if (instagramStatus === "connected") {
    //   setSuccess("Instagram account connected successfully.");
    } else if (oauthError) {
      setError("Account connection failed. Please try again.");
    }

    if (googleStatus || oauthError) {
      window.history.replaceState({}, "", window.location.pathname);
    }

    fetchIntegrations();
  }, [fetchIntegrations]);

  const handleConnect = async (id) => {
    try {
      setError("");
      setSuccess("");

      if (id === "webhook") {
        setShowWebhookForm(true);
        return;
      }

      setConnecting(id);

      if (
        [
          "gmail",
          "googleCalendar",
          "googleDrive",
          "googleTasks",
          "googleContacts",
        ].includes(id)
      ) {
        const { data } = await api.get("/api/integrations/google/connect");

        if (!data.success || !data.url) {
          throw new Error("Google authorization URL not received.");
        }

        window.location.assign(data.url);
        return;
      }

      /* Instagram connect commented out for future use
      if (id === "instagram") { ... }
      */
    } catch (err) {
      console.error("Integration connection failed:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to connect integration."
      );

      setConnecting(null);
    }
  };

  const handleWebhookSubmit = async (event) => {
    event.preventDefault();
    if (!webhookUrl.trim()) {
      setError("Please enter a valid webhook URL.");
      return;
    }

    try {
      setConnecting("webhook");
      setError("");
      setSuccess("");

      await api.post("/api/integrations/webhook/connect", {
        webhookUrl: webhookUrl.trim(),
        label: webhookLabel.trim(),
      });

      setSuccess("Webhook connected successfully.");
      setShowWebhookForm(false);
      setWebhookUrl("");
      setWebhookLabel("");
      await fetchIntegrations();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to connect webhook URL."
      );
    } finally {
      setConnecting(null);
    }
  };

  const handleDisconnect = async (id) => {
    const integration = integrationList.find((item) => item.id === id);

    if (!integration) return;

    const confirmed = window.confirm(
      `Are you sure you want to disconnect ${integration.name}?`
    );

    if (!confirmed) return;

    try {
      setDisconnecting(id);
      setError("");
      setSuccess("");

      if (integration.provider === "google") {
        await api.post("/api/integrations/google/disconnect");
      } else if (integration.provider === "webhook") {
        await api.post("/api/integrations/webhook/disconnect");
      }
      // Instagram disconnect commented out for future use
      // else if (integration.provider === "instagram") {
      //   await api.post("/api/integrations/instagram/disconnect");
      // }

      setSuccess(`${integration.name} disconnected successfully.`);

      await fetchIntegrations();
    } catch (err) {
      console.error("Integration disconnection failed:", err);

      setError(
        err.response?.data?.message ||
          `Failed to disconnect ${integration.name}.`
      );
    } finally {
      setDisconnecting(null);
    }
  };

  const visibleIntegrations =
    activeCategory === "All"
      ? integrationList
      : integrationList.filter((item) => item.category === activeCategory);

  const connectedCount = integrationList.filter((item) =>
    Boolean(integrations[item.id]?.connected)
  ).length;

  return (
    <div className="relative min-h-screen text-white">
      <AmbientBackground />

      <div className="relative z-10">
        {/* Top Navbar */}
        <header className="border-b border-white/[0.06] bg-[#07080e]/70 backdrop-blur-2xl">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-8">
            <Link to="/" className="transition hover:opacity-90">
              <BrandLogo size="sm" />
            </Link>

            <Link
              to="/"
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs text-zinc-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft size={14} />
              <span>Back to chat</span>
            </Link>
          </div>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mx-auto max-w-4xl space-y-7 px-4 py-10 sm:px-8 sm:py-12"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/25 bg-gradient-to-r from-fuchsia-500/15 to-cyan-500/15 px-3.5 py-1 text-xs font-medium text-fuchsia-100">
                <Sparkles size={13} className="text-cyan-300" />
                Connected Apps & Tools
              </div>

              <h1 className="font-display bg-gradient-to-r from-white via-fuchsia-200 to-cyan-200 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
                Integrations
              </h1>

              <p className="text-sm text-zinc-400">
                Connect your workspace apps and let AutomateAI automate tasks
                end-to-end.
              </p>
            </div>

            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs text-zinc-300">
              <span className="size-2 rounded-full bg-emerald-400" />
              <span>
                {connectedCount} / {integrationList.length} connected
              </span>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  activeCategory === cat
                    ? "bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 text-white shadow-[0_4px_16px_rgba(124,58,237,0.35)]"
                    : "border border-white/10 bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <Separator className="bg-white/10" />

          {error && (
            <div className="rounded-xl border border-red-500/25 bg-red-500/[0.08] p-4">
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          {success && (
            <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.08] p-4">
              <p className="text-sm text-emerald-300">{success}</p>
            </div>
          )}

          {/* Inline Webhook Connect Form */}
          {showWebhookForm && (
            <motion.form
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleWebhookSubmit}
              className="rounded-2xl border border-cyan-400/30 bg-white/[0.05] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    Connect Slack / Discord / Custom Webhook
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Paste your incoming webhook URL so AutomateAI can post
                    updates directly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowWebhookForm(false)}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  value={webhookLabel}
                  onChange={(e) => setWebhookLabel(e.target.value)}
                  placeholder="Label (e.g. Team Slack #alerts)"
                  className="h-10 rounded-xl border-white/10 bg-black/30 text-sm text-white placeholder:text-zinc-500"
                />
                <Input
                  type="url"
                  required
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="https://hooks.slack.com/services/..."
                  className="h-10 rounded-xl border-white/10 bg-black/30 text-sm text-white placeholder:text-zinc-500"
                />
              </div>

              <div className="mt-4 flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setShowWebhookForm(false)}
                  className="rounded-xl text-xs text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={connecting === "webhook"}
                  className="rounded-xl border-0 bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 px-4 text-xs text-white"
                >
                  {connecting === "webhook" ? "Saving..." : "Save Webhook"}
                </Button>
              </div>
            </motion.form>
          )}

          {/* Integration Grid */}
          <div className="grid gap-4 md:grid-cols-2">
            {visibleIntegrations.map((item, index) => {
              const integration = integrations[item.id];
              const connected = Boolean(integration?.connected);
              const Icon = item.icon;

              const isConnecting = connecting === item.id;
              const isDisconnecting =
                disconnecting === item.id ||
                (item.provider === "google" &&
                  disconnecting !== null &&
                  integrationList.find((entry) => entry.id === disconnecting)
                    ?.provider === "google");

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: index * 0.04 }}
                >
                  <Card className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.04] text-white shadow-[0_20px_60px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl transition hover:-translate-y-0.5 hover:border-violet-400/35 hover:bg-white/[0.06]">
                    <CardContent className="flex h-full flex-col justify-between gap-5 p-5">
                      <div className="flex items-start gap-4">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${item.accent}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-semibold text-white">
                              {item.name}
                            </h2>

                            {!loading && connected && (
                              <Badge
                                variant="secondary"
                                className="gap-1 border border-emerald-400/25 bg-emerald-400/10 font-normal text-emerald-300"
                              >
                                <Check className="h-3 w-3" />
                                Connected
                              </Badge>
                            )}
                          </div>

                          <CardTitle className="sr-only">
                            {item.name}
                          </CardTitle>

                          <CardDescription className="text-xs leading-relaxed text-zinc-400">
                            {item.description}
                          </CardDescription>

                          {connected && (
                            <p className="truncate pt-1 text-[11px] text-zinc-400">
                              {integration.email ||
                                integration.username ||
                                integration.displayName ||
                                ""}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-white/[0.07] pt-3.5">
                        <span className="text-[11px] text-zinc-500">
                          {item.category}
                        </span>

                        {connected ? (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={loading || isDisconnecting}
                            onClick={() => handleDisconnect(item.id)}
                            className="h-8 rounded-xl border-red-400/25 bg-red-400/[0.06] px-3 text-xs text-red-300 hover:bg-red-400/15 hover:text-red-200"
                          >
                            <Unplug className="mr-1.5 h-3.5 w-3.5" />
                            {isDisconnecting
                              ? "Disconnecting..."
                              : "Disconnect"}
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            disabled={loading || isConnecting}
                            onClick={() => handleConnect(item.id)}
                            className="h-8 rounded-xl border-0 bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 px-3.5 text-xs text-white shadow-[0_6px_18px_rgba(124,58,237,0.3)] hover:opacity-95"
                          >
                            {loading
                              ? "Loading..."
                              : isConnecting
                                ? "Connecting..."
                                : "Connect"}

                            {!loading && !isConnecting && (
                              <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
                            )}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
