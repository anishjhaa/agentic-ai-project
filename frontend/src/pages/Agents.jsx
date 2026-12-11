import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Bot,
  Plus,
  Search,
  Trash2,
  RefreshCw,
  AlertCircle,
  Sparkles,
  Wrench,
} from "lucide-react";

import { fetchAgentsApi, deleteAgentApi } from "@/features/agents/agentApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BrandLogo } from "@/components/BrandLogo";
import { AmbientBackground } from "@/components/AmbientBackground";

const darkPanel =
  "border border-white/12 bg-[#0d1024]/75 shadow-[0_20px_60px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl";

const primaryBtn =
  "rounded-xl border-0 bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 text-white shadow-[0_6px_22px_rgba(168,85,247,0.4)] hover:brightness-110";

function Agents() {
  const [agents, setAgents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const loadAgents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetchAgentsApi();

      const agentList = Array.isArray(response)
        ? response
        : response?.agents ?? response?.data?.agents ?? response?.data ?? [];

      setAgents(Array.isArray(agentList) ? agentList : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load agents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgents();
  }, []);

  const handleDelete = async (agent) => {
    const agentId = agent._id ?? agent.id;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${agent.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(agentId);
      setError("");

      await deleteAgentApi(agentId);

      setAgents((previous) =>
        previous.filter((item) => (item._id ?? item.id) !== agentId)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete agent.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredAgents = agents.filter((agent) => {
    const query = search.toLowerCase();

    return (
      agent.name?.toLowerCase().includes(query) ||
      agent.description?.toLowerCase().includes(query)
    );
  });

  return (
    <div className="relative min-h-dvh text-white">
      <AmbientBackground />

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-white/[0.06] bg-[#08090f]/60 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-sm text-zinc-300 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft size={16} />
              Back to chat
            </Link>

            <Link to="/" className="transition hover:opacity-90">
              <BrandLogo size="sm" />
            </Link>
          </div>
        </header>

        {/* Main */}
        <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          {/* Page heading */}
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-fuchsia-400/25 bg-gradient-to-r from-fuchsia-500/15 to-cyan-500/15 px-3.5 py-1 text-xs font-medium text-fuchsia-100">
                <Sparkles size={13} className="text-cyan-300" />
                Agent workspace
              </div>

              <h1 className="font-display bg-gradient-to-r from-white via-fuchsia-200 to-cyan-200 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
                My Agents
              </h1>

              <p className="mt-2 text-sm text-zinc-400">
                Manage your custom AI agents and launch one in chat.
              </p>
            </div>

            <Button asChild className={`h-10 items-center gap-2 px-4 ${primaryBtn}`}>
              <Link to="/agents/new" className="inline-flex items-center gap-2">
                <Plus size={17} className="shrink-0" />
                <span>Create agent</span>
              </Link>
            </Button>
          </div>

          {/* Search and count */}
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />

              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search agents..."
                className="h-10 rounded-xl border-white/10 bg-white/[0.04] pl-9 text-white backdrop-blur-xl placeholder:text-zinc-500 focus-visible:border-violet-400/50 focus-visible:ring-0"
              />
            </div>

            <span className="inline-flex w-fit items-center rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-zinc-400">
              {agents.length} {agents.length === 1 ? "agent" : "agents"}
            </span>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-6 flex items-center gap-2 rounded-xl border border-red-500/25 bg-red-500/[0.08] p-4 text-sm text-red-300">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-zinc-500">
              <RefreshCw size={22} className="animate-spin text-violet-300" />
              <p className="text-sm">Loading your agents...</p>
            </div>
          ) : filteredAgents.length > 0 ? (
            /* Agent grid */
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAgents.map((agent, index) => {
                const agentId = agent._id ?? agent.id;
                const toolCount = Array.isArray(agent.tools)
                  ? agent.tools.length
                  : 0;

                return (
                  <motion.article
                    key={agentId}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: index * 0.04 }}
                    className={`group flex min-h-56 flex-col rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-violet-400/35 hover:bg-white/[0.06] ${darkPanel}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="grid size-11 place-items-center rounded-xl border border-violet-400/25 bg-gradient-to-br from-violet-500/25 to-cyan-500/15 text-violet-200 shadow-[0_8px_24px_rgba(124,58,237,0.2)]">
                        <Bot size={22} />
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDelete(agent)}
                        disabled={deletingId === agentId}
                        aria-label={`Delete ${agent.name}`}
                        className="rounded-lg p-2 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                      >
                        {deletingId === agentId ? (
                          <RefreshCw size={16} className="animate-spin" />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>

                    <h2 className="mt-5 truncate text-base font-semibold text-white">
                      {agent.name || "Untitled Agent"}
                    </h2>

                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-zinc-400">
                      {agent.description || "No description provided."}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4">
                      <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
                        <Wrench size={12} className="text-cyan-300" />
                        {toolCount} {toolCount === 1 ? "tool" : "tools"}
                      </span>

                      <Button
                        asChild
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1.5 rounded-lg text-violet-200 hover:bg-violet-500/15 hover:text-white"
                      >
                        <Link
                          to="/"
                          state={{ selectedAgentId: agentId }}
                          className="inline-flex items-center gap-1.5"
                        >
                          <span>Use agent</span>
                          <ArrowLeft size={15} className="shrink-0 rotate-180" />
                        </Link>
                      </Button>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            /* Empty state */
            <div className="mt-6 flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-5 text-center">
              <div className="grid size-12 place-items-center rounded-xl border border-violet-400/25 bg-violet-500/15 text-violet-200">
                <Bot size={23} />
              </div>

              <h2 className="mt-4 text-base font-medium text-white">
                {search ? "No agents found" : "No agents yet"}
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-400">
                {search
                  ? "Try searching with another name or keyword."
                  : "Create your first AI agent to get started."}
              </p>

              {search ? (
                <Button
                  variant="outline"
                  onClick={() => setSearch("")}
                  className="mt-5 rounded-xl border-white/10 bg-white/[0.04] text-zinc-200 hover:bg-white/10 hover:text-white"
                >
                  Clear search
                </Button>
              ) : (
                <Button
                  asChild
                  className={`mt-5 inline-flex h-10 items-center gap-2 px-4 ${primaryBtn}`}
                >
                  <Link to="/agents/new">
                    <Plus size={17} className="shrink-0" />
                    <span>Create agent</span>
                  </Link>
                </Button>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Agents;
