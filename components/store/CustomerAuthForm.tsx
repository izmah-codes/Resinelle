"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCartWishlist } from "@/context/CartWishlistContext";

type AuthMode = "sign-in" | "register" | "forgot" | "reset";

function getPasswordStrength(password: string) {
  const score = [
    password.length >= 8,
    password.length >= 12,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ].filter(Boolean).length;
  if (!password) return "";
  if (score <= 2) return "Weak";
  if (score <= 4) return "Moderate";
  return "Strong";
}

function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        required
        minLength={8}
        maxLength={128}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-[#c98f86]/35 bg-white px-4 py-3 pr-16 text-sm text-[#232220] outline-none focus:border-[#1d4b47]"
      />
      <button
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="absolute inset-y-0 right-3 text-xs font-semibold text-[#1d4b47]"
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}

export default function CustomerAuthForm({
  mode,
  returnTo = "/",
  token = "",
  googleEnabled = false,
}: {
  mode: AuthMode;
  returnTo?: string;
  token?: string;
  googleEnabled?: boolean;
}) {
  const router = useRouter();
  const { refreshCustomer, customerLoaded } = useCartWishlist();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const title =
    mode === "register"
      ? "Create your account"
      : mode === "forgot"
      ? "Reset your password"
      : mode === "reset"
      ? "Choose a new password"
      : "Welcome back";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      if (mode === "register") {
        const response = await fetch("/api/account/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password }),
        });
        const data = (await response.json()) as { error?: string };
        if (!response.ok) {
          setError(data.error || "Could not create your account.");
          return;
        }
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
          redirectTo: returnTo,
        });
        if (result?.error) {
          setMessage("Your account is ready. Sign in to continue.");
          router.push(`/account/sign-in?callbackUrl=${encodeURIComponent(returnTo)}`);
          return;
        }
        await refreshCustomer();
        router.push(returnTo);
        router.refresh();
        return;
      }

      if (mode === "sign-in") {
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
          redirectTo: returnTo,
        });
        if (result?.error) {
          setError("Email or password is incorrect.");
          return;
        }
        await refreshCustomer();
        router.push(returnTo);
        router.refresh();
        return;
      }

      if (mode === "forgot") {
        const response = await fetch("/api/account/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const data = (await response.json()) as { message?: string; error?: string };
        if (!response.ok) {
          setError(data.error || "Could not send reset instructions.");
          return;
        }
        setMessage(data.message || "If an account exists, reset instructions have been sent.");
        return;
      }

      const response = await fetch("/api/account/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) {
        setError(data.error || "Could not reset your password.");
        return;
      }
      setMessage(data.message || "Your password has been reset.");
    } catch (submitError) {
      console.error("Customer account form failed:", submitError);
      setError("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setBusy(true);
    try {
      const result = await signIn("google", {
        redirect: false,
        redirectTo: returnTo,
      });
      if (result?.error) {
        setError("Google sign-in could not be completed.");
      } else if (result?.url) {
        window.location.assign(result.url);
      }
    } catch (signInError) {
      console.error("Google sign-in failed:", signInError);
      setError("Google sign-in could not be completed.");
    } finally {
      setBusy(false);
    }
  };

  const passwordStrength = getPasswordStrength(password);
  const waitingForSession =
    !customerLoaded && (mode === "sign-in" || mode === "register");

  return (
    <section className="min-h-[65vh] bg-[#fdfaf6] px-4 py-14 sm:py-20">
      <div className="mx-auto max-w-md rounded-3xl border border-[#c98f86]/20 bg-white p-6 shadow-sm sm:p-9">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.25em] text-[#a97f43]">
          Resinelle Account
        </p>
        <h1 className="mt-2 text-center font-serif text-3xl font-bold text-[#1d4b47]">
          {title}
        </h1>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          {mode === "register" && (
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-[#1d4b47]" htmlFor="account-name">
              Name
              <input
                id="account-name"
                type="text"
                autoComplete="name"
                required
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="rounded-xl border border-[#c98f86]/35 bg-white px-4 py-3 text-sm text-[#232220] outline-none focus:border-[#1d4b47]"
              />
            </label>
          )}

          {(mode === "sign-in" || mode === "register" || mode === "forgot") && (
            <label className="flex flex-col gap-1.5 text-xs font-semibold text-[#1d4b47]" htmlFor="account-email">
              Email
              <input
                id="account-email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="rounded-xl border border-[#c98f86]/35 bg-white px-4 py-3 text-sm text-[#232220] outline-none focus:border-[#1d4b47]"
              />
            </label>
          )}

          {(mode === "sign-in" || mode === "register" || mode === "reset") && (
            <div className="flex flex-col gap-1.5 text-xs font-semibold text-[#1d4b47]">
              <label htmlFor="account-password">
                {mode === "reset" ? "New password" : "Password"}
              </label>
              <PasswordInput
                id="account-password"
                value={password}
                onChange={setPassword}
                autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
              />
              {(mode === "register" || mode === "reset") && password && (
                <p className="text-xs font-normal text-[#736d65]" aria-live="polite">
                  Password strength: {passwordStrength}. Use 12 or more characters for a stronger password.
                </p>
              )}
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          {message && (
            <p role="status" className="rounded-xl bg-[#f1f6f1] px-3 py-2 text-sm text-[#1d4b47]">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={busy || waitingForSession}
            className="mt-1 rounded-full bg-[#1d4b47] px-5 py-3 text-sm font-semibold text-[#f6efe4] transition-colors hover:bg-[#123330] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy
              ? "Please wait..."
              : waitingForSession
              ? "Checking account..."
              : mode === "register"
              ? "Create account"
              : mode === "forgot"
              ? "Send reset link"
              : mode === "reset"
              ? "Save new password"
              : "Sign in"}
          </button>
        </form>

        {mode === "sign-in" && googleEnabled && (
          <>
            <div className="my-5 flex items-center gap-3 text-xs text-[#8b8278]">
              <span className="h-px flex-1 bg-[#e8dfd1]" />
              or
              <span className="h-px flex-1 bg-[#e8dfd1]" />
            </div>
            <button
              type="button"
              disabled={busy || waitingForSession}
              onClick={handleGoogleSignIn}
              className="w-full rounded-full border border-[#c98f86]/35 bg-white px-5 py-3 text-sm font-semibold text-[#1d4b47] hover:bg-[#fdfaf6] disabled:opacity-60"
            >
              Continue with Google
            </button>
          </>
        )}

        <div className="mt-6 flex flex-col items-center gap-3 text-sm text-[#736d65]">
          {mode === "sign-in" && (
            <>
              <Link href="/account/forgot-password" className="font-semibold text-[#1d4b47] hover:underline">
                Forgot password?
              </Link>
              <p>
                New to Resinelle?{" "}
                <Link
                  href={`/account/register?callbackUrl=${encodeURIComponent(returnTo)}`}
                  className="font-semibold text-[#1d4b47] hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </>
          )}
          {mode === "register" && (
            <p>
              Already have an account?{" "}
              <Link
                href={`/account/sign-in?callbackUrl=${encodeURIComponent(returnTo)}`}
                className="font-semibold text-[#1d4b47] hover:underline"
              >
                Sign in
              </Link>
            </p>
          )}
          {(mode === "forgot" || mode === "reset") && (
            <Link href="/account/sign-in" className="font-semibold text-[#1d4b47] hover:underline">
              Back to sign in
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
