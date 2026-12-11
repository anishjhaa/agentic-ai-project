import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bot,
  CalendarDays,
  Check,
  CheckSquare,
  Eye,
  FolderOpen,
  Globe,
  Mail,
  MailPlus,
  Plus,
  Sparkles,
  Users,
  Webhook,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createAgentApi } from "@/features/agents/agentApi";
import { BrandLogo } from "@/components/BrandLogo";
import { AmbientBackground } from "@/components/AmbientBackground";

const darkPanel =
  "border border-white/10 bg-white/[0.04] shadow-[0_20px_60px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl";

const fieldCls =
  "rounded-xl border-white/10 bg-white/[0.04] text-sm text-white backdrop-blur-xl placeholder:text-zinc-500 focus-visible:border-violet-400/50 focus-visible:ring-0";

const availableTools = [
  {
    id: "web.search",
    name: "Web Search",
    description: "Search for real-time information on the web",
    icon: Globe,
  },
  {
    id: "gmail.read",
    name: "Read Emails",
    description: "Read and summarize incoming emails",
    icon: Mail,
  },
  {
    id: "gmail.send",
    name: "Send Emails",
    description: "Draft and send emails with approval",
    icon: MailPlus,
  },
  {
    id: "event.schedule",
    name: "Schedule Events",
    description: "Schedule events on Google Calendar",
    icon: CalendarDays,
  },
  {
    id: "image.analyze",
    name: "Analyze Image",
    description: "Inspect and describe uploaded images",
    icon: Eye,
  },
  {
    id: "drive.read",
    name: "Google Drive Search",
    description: "Search and list files in Google Drive",
    icon: FolderOpen,
  },
  {
    id: "tasks.manage",
    name: "Google Tasks",
    description: "List and create tasks in Google Tasks",
    icon: CheckSquare,
  },
  {
    id: "contacts.search",
    name: "Google Contacts",
    description: "Look up contact emails and phone numbers",
    icon: Users,
  },
  {
    id: "webhook.notify",
    name: "Webhook Notifications",
    description: "Send alerts to Slack, Discord, or custom webhooks",
    icon: Webhook,
  },
  // Instagram tool commented out for future use
  // {
  //   id: "post.instagram",
  //   name: "Post on Instagram",
  //   description: "publish Post on Instagram",
  // },
];

export default function CreateAgent() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    instructions: "",
    model: "openai/gpt-oss-120b",
    tools: [],
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const toggleTool = (toolId) => {
    setForm((previous) => ({
      ...previous,
      tools: previous.tools.includes(toolId)
        ? previous.tools.filter((item) => item !== toolId)
        : [...previous.tools, toolId],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.name.trim() || !form.instructions.trim()) {
      setError("Agent name and instructions are required.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        instructions: form.instructions.trim(),
        model: form.model,
        tools: form.tools,
      };

      await createAgentApi(payload);

      navigate("/agents", {
        replace: true,
        state: {
          successMessage: "Agent created successfully!",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create agent. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-screen text-white">
      <AmbientBackground />

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-white/[0.06] bg-[#08090f]/60 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5 sm:px-8">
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

        {/* Form */}
        <motion.main
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mx-auto w-full max-w-2xl px-5 pb-14 pt-10 sm:px-8 sm:pt-12"
        >
          <div className="mb-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-fuchsia-400/25 bg-gradient-to-r from-fuchsia-500/15 to-cyan-500/15 px-3.5 py-1 text-xs font-medium text-fuchsia-100">
              <Sparkles size={13} className="text-cyan-300" />
              Agent Builder
            </div>

            <div className="flex items-center gap-3.5">
              <div className="grid size-12 shrink-0 place-items-center rounded-2xl border border-fuchsia-400/30 bg-gradient-to-br from-fuchsia-500/25 via-violet-500/20 to-cyan-500/20 text-fuchsia-100 shadow-[0_10px_30px_rgba(168,85,247,0.3)]">
                <Bot size={24} />
              </div>
              <div>
                <h1 className="font-display bg-gradient-to-r from-white via-fuchsia-200 to-cyan-200 bg-clip-text text-2xl font-bold tracking-tight text-transparent sm:text-3xl">
                  Create an agent
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  Configure your AutomateAI agent and select its tools.
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className={`space-y-7 rounded-3xl p-5 sm:p-7 ${darkPanel}`}
          >
            {/* Basic details */}
            <section className="space-y-5">
              <div>
                <label
                  htmlFor="agent-name"
                  className="mb-2 block text-xs font-medium text-zinc-300"
                >
                  Agent name <span className="text-violet-300">*</span>
                </label>

                <Input
                  id="agent-name"
                  value={form.name}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  placeholder="e.g. Research Assistant"
                  maxLength={100}
                  required
                  className={`h-11 ${fieldCls}`}
                />
              </div>

              <div>
                <label
                  htmlFor="agent-description"
                  className="mb-2 block text-xs font-medium text-zinc-300"
                >
                  Description
                </label>

                <Input
                  id="agent-description"
                  value={form.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                  placeholder="What does your agent do?"
                  maxLength={500}
                  className={`h-11 ${fieldCls}`}
                />
              </div>

              <div>
                <label
                  htmlFor="agent-instructions"
                  className="mb-2 block text-xs font-medium text-zinc-300"
                >
                  Instructions <span className="text-violet-300">*</span>
                </label>

                <Textarea
                  id="agent-instructions"
                  value={form.instructions}
                  onChange={(event) =>
                    updateField("instructions", event.target.value)
                  }
                  placeholder="You are a helpful AI assistant. Your job is to..."
                  required
                  className={`min-h-36 resize-y leading-6 ${fieldCls}`}
                />
              </div>
            </section>

            {/* Model */}
            <section>
              <label
                htmlFor="agent-model"
                className="mb-2 block text-xs font-medium text-zinc-300"
              >
                AI model
              </label>

              <select
                id="agent-model"
                value={form.model}
                onChange={(event) =>
                  updateField("model", event.target.value)
                }
                className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-zinc-200 outline-none transition [color-scheme:dark] focus:border-violet-400/50 [&>option]:bg-[#141722] [&>option]:text-zinc-200"
              >
                <option value="openai/gpt-oss-120b">GPT-OSS 120B</option>
                <option value="openai/gpt-oss-20b">GPT-OSS 20B</option>
              </select>
            </section>

            {/* Tools */}
            <section>
              <div className="mb-3">
                <h2 className="text-xs font-medium text-zinc-300">Tools</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Select the capabilities available to your agent.
                </p>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/10">
                {availableTools.map((tool, index) => {
                  const selected = form.tools.includes(tool.id);
                  const ToolIcon = tool.icon;

                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => toggleTool(tool.id)}
                      className={`flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition ${
                        index !== 0 ? "border-t border-white/[0.08]" : ""
                      } ${
                        selected
                          ? "bg-violet-500/[0.12]"
                          : "bg-white/[0.02] hover:bg-white/[0.05]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex size-8 shrink-0 items-center justify-center rounded-lg border ${
                            selected
                              ? "border-violet-400/40 bg-violet-500/20 text-violet-200"
                              : "border-white/10 bg-white/[0.04] text-zinc-400"
                          }`}
                        >
                          <ToolIcon size={15} />
                        </span>
                        <div>
                          <p className="text-xs font-medium text-zinc-100">
                            {tool.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-zinc-500">
                            {tool.description}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`flex size-[18px] shrink-0 items-center justify-center rounded-md border transition ${
                          selected
                            ? "border-violet-400 bg-gradient-to-br from-violet-500 to-cyan-500 text-white"
                            : "border-white/20 text-transparent"
                        }`}
                      >
                        {selected && <Check size={12} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Error */}
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/25 bg-red-500/[0.08] px-4 py-3 text-xs text-red-300"
              >
                {error}
              </p>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate("/")}
                className="rounded-xl text-xs text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={saving}
                className="h-10 rounded-xl border-0 bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 px-5 text-xs font-medium text-white shadow-[0_6px_20px_rgba(124,58,237,0.35)] hover:opacity-95"
              >
                {saving ? "Creating..." : "Create agent"}
                {!saving && <Plus size={15} className="ml-2" />}
              </Button>
            </div>
          </form>
        </motion.main>
      </div>
    </div>
  );
}
