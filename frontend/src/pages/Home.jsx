import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  Bot,
  CalendarDays,
  Check,
  CheckSquare,
  ChevronDown,
  Clock,
  Coins,
  Copy,
  FolderOpen,
  Globe,
  ImagePlus,
  LogOut,
  Mail,
  Plus,
  Settings,
  Trash2,
  UserRound,
  Webhook,
  Workflow,
  X,
} from "lucide-react";

import { fetchAgentsApi } from "@/features/agents/agentApi";
import { sendMessageApi, agentChat, approveEmailApi } from "@/features/chat";
import { logoutApi } from "@/features/auth.js";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDispatch, useSelector } from "react-redux";
import { clearUser, setUser, updateCredits } from "@/redux/userSlice";
import api from "@/api";
import { BrandLogo, BrandMark } from "@/components/BrandLogo";
import { AmbientBackground } from "@/components/AmbientBackground";

const hideScrollbar =
  "[-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const darkPanel =
  "border border-white/12 bg-[#0d1024]/75 shadow-[0_20px_60px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.09)] backdrop-blur-2xl";
const menuContent =
  "rounded-2xl border border-white/15 bg-[#10142b]/95 p-1.5 text-zinc-100 shadow-2xl shadow-black/70 backdrop-blur-2xl";
const menuItem =
  "rounded-xl text-zinc-200 focus:bg-violet-500/20 focus:text-white cursor-pointer";
const menuSeparator = "bg-white/10";
const iconBtn =
  "size-9 rounded-xl border border-white/12 bg-white/[0.06] p-0 text-zinc-200 transition hover:border-fuchsia-400/40 hover:bg-violet-500/20 hover:text-white";
const primaryBtn =
  "rounded-xl border-0 bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 text-white shadow-[0_6px_24px_rgba(168,85,247,0.45)] transition hover:brightness-110";

const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const starterPrompts = [
  {
    icon: Mail,
    badge: "Gmail",
    label: "Check & summarize unread emails",
    prompt: "Check my latest unread emails and summarize the important ones.",
    cardAccent: "hover:border-rose-400/50 hover:shadow-[0_12px_32px_rgba(244,63,94,0.18)]",
    iconBg: "from-rose-500/30 to-orange-500/20 border-rose-400/30 text-rose-300",
    badgeColor: "text-rose-300",
  },
  {
    icon: CalendarDays,
    badge: "Calendar",
    label: "Schedule a team sync tomorrow",
    prompt: "Schedule a 30-minute team sync tomorrow at 11 AM.",
    cardAccent: "hover:border-sky-400/50 hover:shadow-[0_12px_32px_rgba(56,189,248,0.18)]",
    iconBg: "from-sky-500/30 to-indigo-500/20 border-sky-400/30 text-sky-300",
    badgeColor: "text-sky-300",
  },
  {
    icon: CheckSquare,
    badge: "Tasks",
    label: "Add a task to my Google Tasks",
    prompt: "Create a task in Google Tasks to review Q2 project slides.",
    cardAccent: "hover:border-amber-400/50 hover:shadow-[0_12px_32px_rgba(245,158,11,0.18)]",
    iconBg: "from-amber-500/30 to-orange-500/20 border-amber-400/30 text-amber-300",
    badgeColor: "text-amber-300",
  },
  {
    icon: FolderOpen,
    badge: "Drive",
    label: "Find recent files in Google Drive",
    prompt: "List my 5 most recently modified files in Google Drive.",
    cardAccent: "hover:border-emerald-400/50 hover:shadow-[0_12px_32px_rgba(16,185,129,0.18)]",
    iconBg: "from-emerald-500/30 to-teal-500/20 border-emerald-400/30 text-emerald-300",
    badgeColor: "text-emerald-300",
  },
];

const capabilityBadges = [
  { icon: Mail, label: "Gmail", cls: "border-rose-400/25 bg-rose-500/10 text-rose-200" },
  { icon: CalendarDays, label: "Calendar", cls: "border-sky-400/25 bg-sky-500/10 text-sky-200" },
  { icon: FolderOpen, label: "Drive", cls: "border-emerald-400/25 bg-emerald-500/10 text-emerald-200" },
  { icon: CheckSquare, label: "Tasks", cls: "border-amber-400/25 bg-amber-500/10 text-amber-200" },
  { icon: Webhook, label: "Webhooks", cls: "border-fuchsia-400/25 bg-fuchsia-500/10 text-fuchsia-200" },
  { icon: Globe, label: "Web Search", cls: "border-cyan-400/25 bg-cyan-500/10 text-cyan-200" },
];

function getInterrupt(response) {
  const item = response?.interrupts?.[0];
  return item?.value ?? item;
}

function normalizeAssistantReply(reply) {
  if (typeof reply === "string") return reply;
  if (reply == null) return "";
  try {
    return JSON.stringify(reply, null, 2);
  } catch {
    return String(reply);
  }
}

export default function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const fileInputRef = useRef(null);
  const promptInputRef = useRef(null);
  const messagesEndRef = useRef(null);
  const { user: currentUser } = useSelector((state) => state.auth);

  const [prompt, setPrompt] = useState("");
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [agentsError, setAgentsError] = useState("");
  const [messages, setMessages] = useState([]);
  const [threadId, setThreadId] = useState(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [pendingApproval, setPendingApproval] = useState(null);
  const [approvalLoading, setApprovalLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [creditDelta, setCreditDelta] = useState(null);
  const prevCreditsRef = useRef(null);

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [imageDescription, setImageDescription] = useState("");

  useEffect(() => {
    const currentCredits = currentUser?.credits;
    if (typeof currentCredits !== "number") return;
    if (
      typeof prevCreditsRef.current === "number" &&
      prevCreditsRef.current !== currentCredits
    ) {
      const diff = currentCredits - prevCreditsRef.current;
      setCreditDelta(diff);
      const timer = setTimeout(() => setCreditDelta(null), 2200);
      prevCreditsRef.current = currentCredits;
      return () => clearTimeout(timer);
    }
    prevCreditsRef.current = currentCredits;
  }, [currentUser?.credits]);

  const syncCreditsFromResponse = async (response) => {
    if (typeof response?.remainingCredits === "number") {
      dispatch(updateCredits(response.remainingCredits));
      return;
    }
    try {
      const { data } = await api.get("/api/auth/me");
      if (data?.user) dispatch(setUser(data.user));
    } catch {
      // Ignore silent credit refresh failure
    }
  };

  const focusPromptInput = () => {
    requestAnimationFrame(() => {
      promptInputRef.current?.focus();
    });
  };

  useEffect(() => {
    let active = true;
    const loadAgents = async () => {
      try {
        setLoading(true);
        setAgentsError("");
        const response = await fetchAgentsApi();
        const list = Array.isArray(response)
          ? response
          : response?.agents ?? response?.data?.agents ?? [];
        if (active) setAgents(list);
      } catch (error) {
        if (active) {
          setAgentsError(
            error?.response?.data?.message || "Failed to load agents."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadAgents();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!agents.length) return;
    const requestedAgentId = location.state?.selectedAgentId;
    if (requestedAgentId) {
      const matched = agents.find(
        (a) => String(a._id ?? a.id) === String(requestedAgentId)
      );
      if (matched) {
        setSelectedAgent(matched);
        return;
      }
    }
    if (!selectedAgent) setSelectedAgent(agents[0]);
  }, [agents, selectedAgent, location.state]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  useEffect(() => {
    if (!pendingApproval && !chatLoading && !approvalLoading) {
      focusPromptInput();
    }
  }, [pendingApproval, chatLoading, approvalLoading]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatLoading, pendingApproval]);

  const clearSelectedImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setSelectedImage(null);
    setImagePreview("");
    setUploadedImage(null);
    setImageDescription("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setChatError("");

    if (!file.type.startsWith("image/")) {
      setChatError("Please select a valid image file.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setChatError("Image must be 10 MB or smaller.");
      event.target.value = "";
      return;
    }
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setUploadedImage(null);
    focusPromptInput();
  };

  const uploadImageToCloudinary = async () => {
    if (uploadedImage?.secure_url) return uploadedImage;
    if (!selectedImage) return null;

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      throw new Error(
        "Cloudinary config missing. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in frontend .env."
      );
    }

    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedImage);
      formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
      formData.append("folder", "automate-ai/uploads");

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );
      const data = await response.json();

      if (!response.ok || !data?.secure_url) {
        throw new Error(
          data?.error?.message || "Cloudinary image upload failed."
        );
      }

      const image = {
        secure_url: data.secure_url,
        public_id: data.public_id,
        width: data.width,
        height: data.height,
        format: data.format,
      };
      setUploadedImage(image);
      return image;
    } finally {
      setImageUploading(false);
    }
  };

  const createApprovalFromResponse = (
    response,
    fallbackAgentId,
    fallbackThreadId
  ) => {
    const approvalData = getInterrupt(response);
    if (!approvalData) return false;

    const common = {
      agentId: fallbackAgentId,
      threadId: response?.threadId ?? fallbackThreadId,
    };

    if (approvalData.type === "email_approval" && approvalData.email) {
      setPendingApproval({
        ...common,
        type: "email",
        email: {
          to: approvalData.email.to ?? "",
          subject: approvalData.email.subject ?? "",
          body: approvalData.email.body ?? "",
        },
      });
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "Email bhejne se pehle details review karein aur approval dein.",
        },
      ]);
      return true;
    }

    if (approvalData.type === "calendar_approval" && approvalData.event) {
      setPendingApproval({
        ...common,
        type: "calendar",
        event: {
          summary: approvalData.event.summary ?? "",
          description: approvalData.event.description ?? "",
          startDateTime: approvalData.event.startDateTime ?? "",
          endDateTime: approvalData.event.endDateTime ?? "",
          timeZone: approvalData.event.timeZone ?? "Asia/Kolkata",
        },
      });
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            "Calendar event create karne se pehle details review karein aur approval dein.",
        },
      ]);
      return true;
    }

    /* Instagram approval handling commented out for future use */
    return false;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const userPrompt = prompt.trim();
    if (
      (!userPrompt && !selectedImage) ||
      chatLoading ||
      approvalLoading ||
      logoutLoading ||
      imageUploading ||
      pendingApproval
    ) {
      focusPromptInput();
      return;
    }

    setChatError("");
    setChatLoading(true);
    setPrompt("");
    focusPromptInput();

    try {
      let image = uploadedImage;
      if (selectedImage && !image?.secure_url) {
        image = await uploadImageToCloudinary();
      }

      let message =
        userPrompt || "Analyze this image and describe what you see.";
      if (image?.secure_url) {
        message += `\n\nImage URL: ${image.secure_url}`;
        message += `\nImage public ID: ${image.public_id || ""}`;
        if (imageDescription.trim()) {
          message += `\nImage description: ${imageDescription.trim()}`;
        }
        // Instagram instruction commented out for future use:
        // message += "\nIf I asked to publish this on Instagram, prepare a caption and request approval before publishing.";
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "user",
          content: userPrompt || "Uploaded an image for analysis.",
          imageUrl: image?.secure_url || imagePreview || "",
        },
      ]);

      const agentId = selectedAgent?._id ?? selectedAgent?.id;
      const response = selectedAgent
        ? await agentChat({ message, threadId, agentId })
        : await sendMessageApi({ message, threadId });

      const resolvedThreadId = response?.threadId ?? threadId;
      if (resolvedThreadId) setThreadId(resolvedThreadId);

      await syncCreditsFromResponse(response);

      if (
        (response?.requiresApproval || response?.interrupted) &&
        createApprovalFromResponse(response, agentId, resolvedThreadId)
      ) {
        clearSelectedImage();
        return;
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: normalizeAssistantReply(
            response?.reply ?? response?.message ?? "Done."
          ),
        },
      ]);
      clearSelectedImage();
    } catch (error) {
      setChatError(
        error?.response?.data?.message ||
          error?.message ||
          "Unable to complete the request. Please try again."
      );
    } finally {
      setChatLoading(false);
      focusPromptInput();
    }
  };

  const handleApproval = async (approved) => {
    if (!pendingApproval || approvalLoading) return;
    if (!pendingApproval.agentId || !pendingApproval.threadId) {
      setChatError(
        "Approval details are missing. Please start a new conversation."
      );
      return;
    }

    setApprovalLoading(true);
    setChatError("");
    try {
      const response = await approveEmailApi({
        agentId: pendingApproval.agentId,
        threadId: pendingApproval.threadId,
        approved,
      });

      if (
        (response?.requiresApproval || response?.interrupted) &&
        createApprovalFromResponse(
          response,
          pendingApproval.agentId,
          response?.threadId ?? pendingApproval.threadId
        )
      ) {
        return;
      }

      setPendingApproval(null);
      await syncCreditsFromResponse(response);
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: normalizeAssistantReply(
            response?.reply ||
              (approved
                ? "Approval process complete. Verify the action status."
                : "Action reject kar di gayi hai.")
          ),
        },
      ]);
    } catch (error) {
      setChatError(
        error?.response?.data?.message ||
          error?.message ||
          "Approval process failed. Please try again."
      );
    } finally {
      setApprovalLoading(false);
      focusPromptInput();
    }
  };

  const handleNewChat = () => {
    if (chatLoading || approvalLoading || pendingApproval) return;
    setMessages([]);
    setThreadId(null);
    setPrompt("");
    setChatError("");
    clearSelectedImage();
    focusPromptInput();
  };

  const handleCopy = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleLogout = async () => {
    if (logoutLoading) return;
    try {
      setLogoutLoading(true);
      setChatError("");
      await logoutApi();
      dispatch(clearUser());
      navigate("/login", { replace: true });
    } catch (error) {
      setChatError(
        error?.response?.data?.message || "Logout failed. Please try again."
      );
    } finally {
      setLogoutLoading(false);
    }
  };

  const firstName = currentUser?.name?.split(" ")[0] || "there";
  const isBusy =
    chatLoading || approvalLoading || logoutLoading || imageUploading;

  const renderApprovalDetails = () => {
    if (!pendingApproval) return null;
    if (pendingApproval.type === "email") {
      return (
        <div className="space-y-3 rounded-xl border border-white/10 bg-[#080a18]/80 p-3.5">
          <div>
            <p className="mb-1 text-xs text-zinc-400">To</p>
            <p className="break-all text-sm text-white">
              {pendingApproval.email.to || "Not provided"}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs text-zinc-400">Subject</p>
            <p className="text-sm font-medium text-white">
              {pendingApproval.email.subject || "No subject"}
            </p>
          </div>
          <div>
            <p className="mb-1 text-xs text-zinc-400">Message</p>
            <p className="whitespace-pre-wrap break-words text-sm text-zinc-300">
              {pendingApproval.email.body || "No message provided"}
            </p>
          </div>
        </div>
      );
    }
    if (pendingApproval.type === "calendar") {
      const event = pendingApproval.event;
      return (
        <div className="space-y-3 rounded-xl border border-white/10 bg-[#080a18]/80 p-3.5">
          <div>
            <p className="mb-1 text-xs text-zinc-400">Event title</p>
            <p className="text-sm font-medium text-white">
              {event.summary || "Untitled event"}
            </p>
          </div>
          {event.description && (
            <div>
              <p className="mb-1 text-xs text-zinc-400">Description</p>
              <p className="whitespace-pre-wrap text-sm text-zinc-300">
                {event.description}
              </p>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs text-zinc-400">Start</p>
              <p className="flex items-center gap-2 text-sm text-zinc-200">
                <CalendarDays size={15} className="text-violet-300" />
                {event.startDateTime
                  ? new Date(event.startDateTime).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: event.timeZone,
                    })
                  : "Not provided"}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs text-zinc-400">End</p>
              <p className="flex items-center gap-2 text-sm text-zinc-200">
                <Clock size={15} className="text-cyan-300" />
                {event.endDateTime
                  ? new Date(event.endDateTime).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: event.timeZone,
                    })
                  : "Not provided"}
              </p>
            </div>
          </div>
          <p className="text-xs text-zinc-500">Timezone: {event.timeZone}</p>
        </div>
      );
    }

    /* Instagram approval preview commented out for future use */
    return null;
  };

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden text-white">
      <AmbientBackground />

      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        {/* Top Navbar */}
        <header className="z-30 flex h-16 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#060714]/75 px-4 backdrop-blur-2xl sm:px-6">
          <Link to="/" className="transition hover:opacity-90">
            <BrandLogo size="sm" showBadge />
          </Link>

          {/* Center Nav Links (Desktop) */}
          <nav className="hidden items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] p-1 md:flex">
            <Link
              to="/"
              className="rounded-full bg-gradient-to-r from-fuchsia-500/25 via-violet-500/25 to-cyan-500/25 px-4 py-1.5 text-xs font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.15)]"
            >
              Studio
            </Link>
            <Link
              to="/agents"
              className="rounded-full px-4 py-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
            >
              Agents
            </Link>
            <Link
              to="/integrations"
              className="rounded-full px-4 py-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
            >
              Integrations
            </Link>
            <Link
              to="/pricing"
              className="rounded-full px-4 py-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
            >
              Pricing
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Credits Quick Pill */}
            <Link
              to="/pricing"
              className="relative hidden items-center gap-2 rounded-xl border border-amber-400/25 bg-gradient-to-r from-amber-500/10 to-orange-500/10 px-3 py-1.5 text-xs text-amber-100 transition hover:border-amber-400/50 sm:inline-flex"
            >
              <Coins size={14} className="text-amber-300" />
              <motion.span
                key={currentUser?.credits ?? 0}
                initial={{ scale: 1.2, color: "#fde68a" }}
                animate={{ scale: 1, color: "#fef3c7" }}
                transition={{ duration: 0.35 }}
                className="font-mono font-semibold"
              >
                {Number(currentUser?.credits ?? 0).toLocaleString("en-IN")}
              </motion.span>
              <span className="text-amber-200/70">credits</span>

              <AnimatePresence>
                {creditDelta !== null && (
                  <motion.span
                    key={`delta-${currentUser?.credits}-${creditDelta}`}
                    initial={{ opacity: 0, y: 6, scale: 0.85 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.85 }}
                    transition={{ duration: 0.25 }}
                    className={`ml-1 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                      creditDelta < 0
                        ? "bg-rose-500/25 text-rose-200"
                        : "bg-emerald-500/25 text-emerald-200"
                    }`}
                  >
                    {creditDelta > 0 ? `+${creditDelta}` : creditDelta}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

            {/* Navigation Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  aria-label="Open menu"
                  className={iconBtn}
                >
                  <Workflow size={16} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={`w-56 ${menuContent}`}>
                <DropdownMenuItem asChild className={menuItem}>
                  <Link to="/agents" className="flex items-center gap-2.5 py-2.5">
                    <Bot size={16} className="text-violet-300" />
                    My agents
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className={menuSeparator} />
                <DropdownMenuItem asChild className={menuItem}>
                  <Link
                    to="/agents/new"
                    className="flex items-center gap-2.5 py-2.5"
                  >
                    <Plus size={16} className="text-cyan-300" />
                    Create new agent
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className={menuSeparator} />
                <DropdownMenuItem asChild className={menuItem}>
                  <Link
                    to="/integrations"
                    className="flex items-center gap-2.5 py-2.5"
                  >
                    <Settings size={16} className="text-fuchsia-300" />
                    Integrations
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className={menuSeparator} />
                <DropdownMenuItem asChild className={menuItem}>
                  <Link to="/pricing" className="flex items-center gap-2.5 py-2.5">
                    <Coins size={16} className="text-amber-300" />
                    Pricing
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Open profile menu"
                  className="flex size-9 items-center justify-center overflow-hidden rounded-xl border border-violet-400/30 bg-white/[0.06] transition hover:border-fuchsia-400/60"
                >
                  {currentUser?.profilePicture ? (
                    <img
                      src={currentUser.profilePicture}
                      alt="Profile"
                      referrerPolicy="no-referrer"
                      className="size-full object-cover"
                    />
                  ) : (
                    <UserRound size={17} className="text-zinc-300" />
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={`w-64 ${menuContent}`}>
                <DropdownMenuItem asChild className={menuItem}>
                  <Link
                    to="/pricing"
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="flex items-center gap-2.5">
                      <Coins size={16} className="text-amber-300" />
                      <span className="text-sm">Credits</span>
                    </span>

                    <span className="flex items-center gap-2">
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-xs font-medium text-white">
                        {Number(currentUser?.credits ?? 0).toLocaleString(
                          "en-IN"
                        )}
                      </span>
                      <span className="text-[11px] text-cyan-300">
                        Buy more
                      </span>
                    </span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className={menuSeparator} />
                <div className="flex items-center gap-3 px-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {currentUser?.name || "User"}
                    </p>
                    <p className="truncate text-xs text-zinc-400">
                      {currentUser?.email || ""}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator className={menuSeparator} />
                <DropdownMenuItem
                  onClick={(event) => {
                    event.preventDefault();
                    handleLogout();
                  }}
                  disabled={logoutLoading}
                  className="cursor-pointer gap-2.5 rounded-xl py-2.5 text-rose-400 focus:bg-rose-500/15 focus:text-rose-300"
                >
                  <LogOut size={16} />
                  {logoutLoading ? "Logging out..." : "Logout"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex min-h-0 flex-1 flex-col">
          <section className="flex min-h-0 flex-1 flex-col">
            <div className={`min-h-0 flex-1 overflow-y-auto ${hideScrollbar}`}>
              <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-5 px-4 py-7 sm:px-6">
                {/* Empty State Hero */}
                {messages.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="flex flex-1 flex-col items-center justify-center pb-4 text-center"
                  >
                    <div className="relative mb-6">
                      <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-fuchsia-500/35 via-violet-500/30 to-cyan-400/35 blur-2xl" />
                      <BrandMark className="relative size-16 rounded-2xl" glow />
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-gradient-to-r from-fuchsia-500/15 via-violet-500/15 to-cyan-500/15 px-3.5 py-1 text-xs font-medium text-fuchsia-100 shadow-[0_4px_20px_rgba(168,85,247,0.2)]">
                      <span className="size-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                      <span>
                        Hi, {firstName} ·{" "}
                        {selectedAgent ? selectedAgent.name : "AutomateAI"} ready
                      </span>
                    </div>

                    <h1 className="font-display mt-5 bg-gradient-to-r from-white via-fuchsia-200 to-cyan-200 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-5xl">
                      What shall we automate today?
                    </h1>

                    <p className="mt-3 max-w-lg text-sm leading-6 text-zinc-300/85">
                      Command your AI agents to manage emails, schedule
                      meetings, search Drive, create tasks, and trigger
                      webhooks.
                    </p>

                    {/* Colorful Capability Pills */}
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                      {capabilityBadges.map(({ icon: Icon, label, cls }) => (
                        <span
                          key={label}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${cls}`}
                        >
                          <Icon size={12} />
                          {label}
                        </span>
                      ))}
                    </div>

                    {/* Color-Coded Starter Prompt Cards */}
                    <div className="mt-7 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
                      {starterPrompts.map(
                        ({
                          icon: Icon,
                          badge,
                          label,
                          prompt: p,
                          cardAccent,
                          iconBg,
                          badgeColor,
                        }) => (
                          <button
                            key={label}
                            type="button"
                            onClick={() => {
                              setPrompt(p);
                              focusPromptInput();
                            }}
                            className={`group flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[#0d1024]/70 px-4 py-3.5 text-left transition-all hover:-translate-y-0.5 hover:bg-[#131836]/85 ${cardAccent}`}
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span
                                className={`flex size-9 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${iconBg}`}
                              >
                                <Icon size={16} />
                              </span>
                              <div className="min-w-0">
                                <span
                                  className={`block font-mono text-[10px] font-semibold uppercase tracking-wider ${badgeColor}`}
                                >
                                  {badge}
                                </span>
                                <span className="line-clamp-1 text-xs font-medium text-zinc-100 group-hover:text-white">
                                  {label}
                                </span>
                              </div>
                            </div>
                            <ArrowRight
                              size={14}
                              className="shrink-0 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-white"
                            />
                          </button>
                        )
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Chat Messages */}
                <AnimatePresence initial={false}>
                  {messages.map((message, index) => (
                    <motion.div
                      key={`${message.role}-${index}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.25 }}
                      className={`group flex ${
                        message.role === "user"
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      {message.role === "assistant" && (
                        <BrandMark className="mr-3 mt-1 size-8" />
                      )}
                      <div
                        className={`relative max-w-[90%] break-words px-4 py-3 text-sm leading-7 sm:max-w-[80%] ${
                          message.role === "user"
                            ? "rounded-2xl rounded-br-md border border-fuchsia-400/30 bg-gradient-to-br from-fuchsia-500/25 via-violet-500/20 to-indigo-500/20 text-white shadow-[0_10px_30px_rgba(168,85,247,0.2)] backdrop-blur-xl"
                            : "rounded-2xl rounded-tl-md border border-white/10 bg-[#0e1229]/80 text-zinc-100 shadow-[0_10px_30px_rgba(0,0,0,0.3)] backdrop-blur-xl"
                        }`}
                      >
                        {message.imageUrl && (
                          <img
                            src={message.imageUrl}
                            alt="Attached image"
                            className="mb-3 max-h-64 rounded-xl border border-white/15 object-contain"
                          />
                        )}
                        <p className="whitespace-pre-wrap">{message.content}</p>

                        {message.role === "assistant" && message.content && (
                          <button
                            type="button"
                            onClick={() => handleCopy(message.content, index)}
                            aria-label="Copy response"
                            className="mt-2 inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-zinc-400 opacity-0 transition hover:border-cyan-400/40 hover:text-white group-hover:opacity-100"
                          >
                            {copiedIndex === index ? (
                              <>
                                <Check size={11} className="text-emerald-400" />
                                <span className="text-emerald-300">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy size={11} />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {/* Pending Approval Card */}
                {pendingApproval && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`rounded-2xl border-violet-400/35 p-4 ${darkPanel}`}
                  >
                    <div className="mb-4 flex items-center gap-3">
                      <div
                        className={`flex size-10 items-center justify-center rounded-xl ${
                          pendingApproval.type === "calendar"
                            ? "bg-sky-400/20"
                            : "bg-amber-400/20"
                        }`}
                      >
                        {pendingApproval.type === "calendar" ? (
                          <CalendarDays className="size-5 text-sky-300" />
                        ) : (
                          <Mail className="size-5 text-amber-300" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-display text-sm font-semibold text-white">
                          {pendingApproval.type === "calendar"
                            ? "Calendar Approval Required"
                            : "Email Approval Required"}
                        </h3>
                        <p className="text-xs text-zinc-400">
                          {pendingApproval.type === "calendar"
                            ? "Review the event before creating it."
                            : "Review the email before sending."}
                        </p>
                      </div>
                    </div>
                    {renderApprovalDetails()}
                    <div className="mt-4 flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        disabled={approvalLoading}
                        onClick={() => handleApproval(false)}
                        className="rounded-xl border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
                      >
                        <X className="mr-2 size-4" />
                        {approvalLoading ? "Processing..." : "Reject"}
                      </Button>
                      <Button
                        type="button"
                        disabled={approvalLoading}
                        onClick={() => handleApproval(true)}
                        className={primaryBtn}
                      >
                        <Check className="mr-2 size-4" />
                        {approvalLoading
                          ? "Processing..."
                          : pendingApproval.type === "calendar"
                            ? "Approve & Create"
                            : "Approve & Send"}
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* Thinking Indicator */}
                {chatLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-3"
                  >
                    <BrandMark className="size-8 animate-pulse" glow />
                    <div className="flex items-center gap-2.5 rounded-2xl border border-violet-400/25 bg-[#0e1229]/80 px-4 py-2.5 text-sm text-violet-100">
                      <span className="size-2 animate-ping rounded-full bg-cyan-400" />
                      <span>
                        {imageUploading
                          ? "Uploading image to Cloudinary..."
                          : "AutomateAI is thinking..."}
                      </span>
                    </div>
                  </motion.div>
                )}

                {(chatError || agentsError) && (
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                    {chatError || agentsError}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Gradient-Bordered Composer Dock */}
            <div className="z-20 w-full shrink-0 px-3 pb-3 pt-2 sm:px-5 sm:pb-4">
              <div className="mx-auto w-full max-w-2xl rounded-[18px] bg-gradient-to-r from-fuchsia-500/35 via-violet-500/35 to-cyan-400/35 p-[1.5px] shadow-[0_0_45px_rgba(139,92,246,0.22)] transition-all focus-within:from-fuchsia-500/75 focus-within:via-violet-500/75 focus-within:to-cyan-400/75">
                <form
                  onSubmit={handleSubmit}
                  className="rounded-2xl bg-[#0a0d1f]/95 p-3 backdrop-blur-2xl"
                >
                  {imagePreview && (
                    <div className="mb-3 flex items-start gap-3 rounded-xl border border-white/12 bg-white/[0.04] p-2.5">
                      <img
                        src={imagePreview}
                        alt="Selected upload preview"
                        className="size-20 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs text-zinc-200">
                          {selectedImage?.name}
                        </p>
                        <p className="mt-1 text-[11px] text-zinc-400">
                          {uploadedImage
                            ? "Uploaded to Cloudinary"
                            : "Will upload to Cloudinary when sent"}
                        </p>
                        <input
                          value={imageDescription}
                          onChange={(e) => setImageDescription(e.target.value)}
                          placeholder="Image description (optional)"
                          className="mt-2 w-full border-b border-white/15 bg-transparent py-1 text-xs text-white outline-none placeholder:text-zinc-500 focus:border-cyan-400/60"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Remove image"
                        onClick={() => {
                          clearSelectedImage();
                          focusPromptInput();
                        }}
                        className="size-8 text-zinc-400 hover:text-rose-400"
                      >
                        <Trash2 size={15} />
                      </Button>
                    </div>
                  )}

                  <Textarea
                    ref={promptInputRef}
                    value={prompt}
                    onChange={(event) => setPrompt(event.target.value)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        !event.shiftKey &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault();
                        event.currentTarget.form?.requestSubmit();
                      }
                    }}
                    placeholder={
                      selectedAgent
                        ? `Ask me anything (${selectedAgent.name})...`
                        : "Ask me anything..."
                    }
                    disabled={Boolean(pendingApproval)}
                    className={`min-h-20 resize-none border-0 !bg-transparent px-2 py-1.5 text-sm text-white shadow-none placeholder:text-zinc-400 focus-visible:ring-0 ${hideScrollbar}`}
                  />

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageSelect}
                  />

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        aria-label="Attach image"
                        title="Attach image"
                        disabled={isBusy || Boolean(pendingApproval)}
                        onClick={() => fileInputRef.current?.click()}
                        className="size-8 rounded-lg text-zinc-300 hover:bg-violet-500/20 hover:text-white"
                      >
                        <ImagePlus size={17} />
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            disabled={isBusy || Boolean(pendingApproval)}
                            className="h-8 max-w-48 gap-2 rounded-lg border border-violet-400/25 bg-violet-500/10 px-2.5 text-xs text-violet-100 hover:border-fuchsia-400/40 hover:bg-violet-500/20 hover:text-white"
                          >
                            <Bot
                              size={14}
                              className="shrink-0 text-cyan-300"
                            />
                            <span className="truncate">
                              {loading
                                ? "Loading agents..."
                                : selectedAgent?.name || "Select agent"}
                            </span>
                            <ChevronDown size={12} className="text-zinc-400" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="start"
                          side="top"
                          className={`mb-2 w-60 ${menuContent}`}
                        >
                          {loading && (
                            <DropdownMenuItem disabled className={menuItem}>
                              Loading agents...
                            </DropdownMenuItem>
                          )}
                          {!loading && !agents.length && (
                            <DropdownMenuItem disabled className={menuItem}>
                              No agents found
                            </DropdownMenuItem>
                          )}
                          {agents.map((agent) => {
                            const id = String(agent._id ?? agent.id);
                            const selectedId = String(
                              selectedAgent?._id ?? selectedAgent?.id ?? ""
                            );
                            return (
                              <DropdownMenuItem
                                key={id}
                                onClick={() => {
                                  setSelectedAgent(agent);
                                  setMessages([]);
                                  setThreadId(null);
                                  setPendingApproval(null);
                                  setPrompt("");
                                  setChatError("");
                                  clearSelectedImage();
                                  focusPromptInput();
                                }}
                                className={`cursor-pointer gap-2 ${menuItem}`}
                              >
                                <Bot
                                  size={15}
                                  className="shrink-0 text-violet-300"
                                />
                                <span className="truncate">{agent.name}</span>
                                {selectedId === id && (
                                  <span className="ml-auto text-xs text-cyan-300">
                                    ✓
                                  </span>
                                )}
                              </DropdownMenuItem>
                            );
                          })}
                          <DropdownMenuSeparator className={menuSeparator} />
                          <DropdownMenuItem asChild className={menuItem}>
                            <Link
                              to="/agents/new"
                              className="flex items-center gap-2"
                            >
                              <Plus size={15} className="text-cyan-300" />
                              Create new agent
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild className={menuItem}>
                            <Link
                              to="/agents"
                              className="flex items-center gap-2"
                            >
                              <Settings size={15} className="text-fuchsia-300" />
                              Manage agents
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="hidden font-mono text-[10px] text-zinc-500 sm:inline">
                        Enter ↵
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={isBusy || Boolean(pendingApproval)}
                        onClick={handleNewChat}
                        className="h-8 rounded-lg px-3 text-xs text-zinc-300 hover:bg-white/10 hover:text-white"
                      >
                        New chat
                      </Button>
                      <Button
                        type="submit"
                        size="icon"
                        disabled={
                          isBusy ||
                          Boolean(pendingApproval) ||
                          (!prompt.trim() && !selectedImage)
                        }
                        aria-label="Send message"
                        className={`size-8 shrink-0 ${primaryBtn} disabled:bg-white/10 disabled:bg-none disabled:text-zinc-500 disabled:shadow-none`}
                      >
                        <ArrowUp size={16} />
                      </Button>
                    </div>
                  </div>
                </form>
              </div>
              <p className="mx-auto mt-2.5 max-w-2xl text-center text-[10px] text-zinc-500">
                AutomateAI can make mistakes. Verify important information.
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
