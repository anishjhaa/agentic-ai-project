import { cn } from "@/lib/utils";
import { FcGoogle } from "react-icons/fc";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
} from "@/components/ui/field";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import { useNavigate } from "react-router-dom";
import { loginApi } from "@/features/auth";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { setUser } from "@/redux/userSlice";

export function LoginForm({ className, ...props }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const dispatch = useDispatch();

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError("");

      // Firebase Google Authentication
      const result = await signInWithPopup(auth, googleProvider);

      // Firebase ID token
      const firebaseToken = await result.user.getIdToken();

      // Send token in request body to backend
      const data = await loginApi(firebaseToken);
      dispatch(setUser(data.user));
      // Backend login successful; HttpOnly cookie is set
      navigate("/", { replace: true });
    } catch (err) {
      console.error("Google login failed:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-5", className)} {...props}>
      <Card className="border-0 bg-transparent shadow-none">
        <CardHeader className="space-y-2 px-0 pt-0 text-center">
          <CardTitle className="text-2xl font-semibold tracking-tight text-white">
            Welcome to AutomateAI
          </CardTitle>

          <CardDescription className="text-sm text-zinc-400">
            Sign in to build, connect, and orchestrate your AI agents.
          </CardDescription>
        </CardHeader>

        <CardContent className="px-0 pb-0 pt-3">
          <form>
            <FieldGroup>
              {error && (
                <div className="mb-3 rounded-xl border border-red-500/25 bg-red-500/10 px-3.5 py-2.5 text-center text-xs text-red-300">
                  {error}
                </div>
              )}

              <Field>
                <Button
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  variant="outline"
                  type="button"
                  className="h-12 w-full gap-3 rounded-xl border-white/15 bg-white/[0.06] text-sm font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)] transition-all hover:border-violet-400/50 hover:bg-white/[0.11] hover:text-white active:scale-[0.99]"
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin text-violet-300" />
                  ) : (
                    <FcGoogle className="size-5" />
                  )}
                  <span>{loading ? "Signing in..." : "Continue with Google"}</span>
                </Button>
              </Field>

              <Field>
                <FieldDescription className="pt-3 text-center text-xs leading-6 text-zinc-500">
                  By continuing, you agree to our{" "}
                  <a
                    href="/terms"
                    className="text-zinc-300 underline underline-offset-4 transition hover:text-white"
                  >
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a
                    href="/privacy"
                    className="text-zinc-300 underline underline-offset-4 transition hover:text-white"
                  >
                    Privacy Policy
                  </a>
                  .
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
