import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Check,
  Zap,
  Crown,
  Users,
  Coins,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { toast } from "sonner";
import { useDispatch } from "react-redux";
import { setUser } from "@/redux/userSlice";
import api from "@/api";
import { BrandLogo } from "@/components/BrandLogo";
import { AmbientBackground } from "@/components/AmbientBackground";

const plans = [
  {
    id: "starter",
    name: "Starter",
    description: "Try AutomateAI and explore the possibilities.",
    price: "Free",
    credits: 100,
    icon: Zap,
    features: [
      "100 free credits",
      "Basic AI chat",
      "Explore AI agents",
      "Standard access",
    ],
    buttonText: "Current Plan",
    disabled: true,
  },
  {
    id: "pro",
    name: "Pro",
    description: "For developers who want to do more with AI.",
    price: 299,
    credits: 500,
    icon: Crown,
    features: [
      "500 credits",
      "Advanced AI conversations",
      "Access to AI tools",
      "Automate everyday tasks",
      "One-time payment",
    ],
    buttonText: "Get Pro",
    popular: true,
    disabled: false,
  },
  {
    id: "team",
    name: "Team",
    description: "More credits for demanding AI workflows.",
    price: 799,
    credits: 2000,
    icon: Users,
    features: [
      "2,000 credits",
      "Advanced AI conversations",
      "Access to AI tools",
      "Run complex workflows",
      "One-time payment",
    ],
    buttonText: "Get Team",
    disabled: false,
  },
];

const cardBase = "border border-white/10 bg-white/[0.04] backdrop-blur-2xl";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";

    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

function Pricing() {
  const dispatch = useDispatch();
  const [loadingPlan, setLoadingPlan] = useState(null);

  const handlePurchase = async (planId) => {
    if (planId === "starter") return;

    try {
      setLoadingPlan(planId);

      // 1. Load Razorpay Checkout
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        toast.error("Unable to load Razorpay. Please try again.");
        return;
      }

      // 2. Create order through backend
      const { data: orderData } = await api.post(
        "/api/payment/create",
        {
          plan: planId,
        },
        {
          withCredentials: true,
        }
      );

      const { order, plan, key_id } = orderData;

      if (!order?.id || !key_id) {
        throw new Error("Invalid order response from server");
      }

      // 3. Open Razorpay Checkout
      const options = {
        key: key_id,
        amount: order.amount,
        currency: order.currency,
        name: "AutomateAI",
        description: `${plan.name} Plan - ${plan.credits} Credits`,
        order_id: order.id,

        handler: async (response) => {
          try {
            // 4. Verify payment through backend
            const { data: verifyData } = await api.post(
              "/api/payment/verify",
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              {
                withCredentials: true,
              }
            );

            toast.success(
              verifyData.message || "Payment verified successfully!"
            );

            try {
              const { data: meData } = await api.get("/api/auth/me");
              if (meData?.user) dispatch(setUser(meData.user));
            } catch {
              // Ignore silent refresh error
            }
          } catch (error) {
            toast.error(
              error.response?.data?.message ||
                "Payment verification failed. Please contact support if money was deducted."
            );
          } finally {
            setLoadingPlan(null);
          }
        },

        modal: {
          ondismiss: () => {
            setLoadingPlan(null);
          },
        },

        theme: {
          color: "#8b5cf6",
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        toast.error(
          response.error?.description || "Payment failed. Please try again."
        );
        setLoadingPlan(null);
      });

      razorpay.open();
    } catch (error) {
      console.error("Purchase error:", error);

      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Unable to start payment. Please try again."
      );

      setLoadingPlan(null);
    }
  };

  return (
    <div className="relative min-h-screen text-white">
      <AmbientBackground />

      <div className="relative z-10">
        {/* Top Navbar */}
        <header className="border-b border-white/[0.06] bg-[#08090f]/60 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-10">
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

        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-10">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mb-12 text-center"
          >
            <Badge
              variant="outline"
              className="mb-5 rounded-full border-fuchsia-400/30 bg-gradient-to-r from-fuchsia-500/15 to-cyan-500/15 px-3.5 py-1 text-fuchsia-100 backdrop-blur-xl"
            >
              <Sparkles className="mr-2 h-3.5 w-3.5 text-cyan-300" />
              Simple, transparent pricing
            </Badge>

            <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
              Unlock more with{" "}
              <span className="bg-gradient-to-r from-fuchsia-300 via-violet-300 to-cyan-300 bg-clip-text text-transparent">
                AutomateAI.
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-zinc-400 sm:text-base">
              Get the credits you need to chat with AI, use powerful tools, and
              automate your everyday tasks.
            </p>
          </motion.div>

          {/* Pricing Cards */}
          <div className="grid items-stretch gap-5 pt-3 md:grid-cols-3">
            {plans.map((plan, index) => {
              const Icon = plan.icon;
              const isLoading = loadingPlan === plan.id;
              const isAnyPlanLoading = loadingPlan !== null;

              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.08 }}
                  className="relative flex"
                >
                  {plan.popular && (
                    <Badge className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 rounded-full border-0 bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 px-3.5 py-1 text-white shadow-[0_6px_22px_rgba(168,85,247,0.5)]">
                      Most Popular
                    </Badge>
                  )}

                  <Card
                    className={`flex w-full flex-col gap-0 rounded-3xl border py-0 text-white shadow-none transition hover:-translate-y-0.5 ${cardBase} ${
                      plan.popular
                        ? "border-fuchsia-400/50 bg-gradient-to-b from-fuchsia-500/[0.12] via-violet-500/[0.08] to-[#0d1024]/80 shadow-[0_24px_70px_rgba(168,85,247,0.25)]"
                        : "bg-[#0d1024]/75 hover:border-white/25"
                    }`}
                  >
                    <CardHeader className="px-6 pb-5 pt-8">
                      <div
                        className={`mb-5 flex h-11 w-11 items-center justify-center rounded-xl ${
                          plan.popular
                            ? "bg-gradient-to-br from-violet-500 to-cyan-500 text-white shadow-[0_8px_24px_rgba(124,58,237,0.35)]"
                            : "border border-white/10 bg-white/[0.06] text-violet-300"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>

                      <CardTitle className="text-xl font-semibold text-white">
                        {plan.name}
                      </CardTitle>

                      <CardDescription className="min-h-10 text-sm leading-5 text-zinc-400">
                        {plan.description}
                      </CardDescription>

                      <div className="flex items-baseline gap-1 pt-3">
                        {plan.price !== "Free" && (
                          <span className="text-lg text-zinc-400">₹</span>
                        )}

                        <span className="text-4xl font-semibold tracking-tight text-white">
                          {plan.price}
                        </span>

                        {plan.price !== "Free" && (
                          <span className="text-sm text-zinc-500">/ once</span>
                        )}
                      </div>

                      <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-black/30 px-3 py-3">
                        <Coins className="h-4 w-4 text-violet-300" />
                        <span className="text-sm font-medium text-zinc-200">
                          {plan.credits.toLocaleString("en-IN")} credits
                        </span>
                      </div>
                    </CardHeader>

                    <Separator className="bg-white/[0.08]" />

                    <CardContent className="flex-1 px-6 py-6">
                      <p className="mb-4 text-xs font-medium uppercase tracking-wider text-zinc-500">
                        What's included
                      </p>

                      <ul className="space-y-4">
                        {plan.features.map((feature) => (
                          <li
                            key={feature}
                            className="flex items-start gap-3 text-sm text-zinc-300"
                          >
                            <Check
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                plan.popular
                                  ? "text-cyan-300"
                                  : "text-violet-300"
                              }`}
                            />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>

                    <CardFooter className="border-0 !bg-transparent px-6 pb-6 pt-0">
                      <Button
                        disabled={plan.disabled || isAnyPlanLoading}
                        onClick={() => handlePurchase(plan.id)}
                        className={`h-11 w-full rounded-xl disabled:opacity-100 ${
                          plan.popular
                            ? "border-0 bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-500 font-medium text-white shadow-[0_6px_24px_rgba(124,58,237,0.35)] hover:opacity-95"
                            : "border border-white/10 bg-white/[0.06] text-white hover:bg-white/10 disabled:bg-white/[0.03] disabled:text-zinc-500"
                        }`}
                        variant={plan.popular ? "default" : "outline"}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            {plan.buttonText}
                            {!plan.disabled && (
                              <ArrowRight className="ml-2 h-4 w-4" />
                            )}
                          </>
                        )}
                      </Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="mt-10 border-t border-white/[0.08] pt-6 text-center">
            <p className="text-sm text-zinc-500">
              Need help choosing a plan?{" "}
              <a
                href="mailto:support@automateai.com"
                className="text-zinc-300 underline-offset-4 transition hover:text-white hover:underline"
              >
                Contact support
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Pricing;
