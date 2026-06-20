"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";

type Mode = "signin" | "signup";

const SSO_PROVIDERS: Record<string, { label: string; iconSrc: string }> = {
  google: { label: "Google", iconSrc: "/icons/brand-google.svg" },
  apple: { label: "Apple", iconSrc: "/icons/brand-apple.svg" },
  "microsoft-entra-id": { label: "Microsoft", iconSrc: "/icons/brand-microsoft.svg" },
  facebook: { label: "Facebook", iconSrc: "/icons/brand-facebook.svg" },
};

function SocialButton({
  label,
  iconSrc,
  onClick,
}: {
  label: string;
  iconSrc: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-center justify-center gap-1.5 rounded-xl border border-outline-variant bg-surface px-2 py-3 transition-all hover:border-primary/50 hover:bg-surface-container-high"
    >
      <img src={iconSrc} alt="" width={22} height={22} />
      <span className="text-[12px] font-medium tracking-wide text-on-surface-variant group-hover:text-on-surface">
        {label}
      </span>
    </button>
  );
}

function FieldIcon({ src }: { src: string }) {
  return (
    <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2">
      <img src={src} alt="" width={20} height={20} />
    </span>
  );
}

const inputClass =
  "w-full rounded-xl border border-outline-variant bg-surface-container-low py-3 pl-12 pr-4 text-[15px] text-on-surface placeholder:text-outline/70 transition-all focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary";

export function AuthForm({
  initialError,
  providers = [],
}: {
  initialError?: string;
  providers?: string[];
}) {
  const [mode, setMode] = useState<Mode>("signin");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError || null);
  const [success, setSuccess] = useState<string | null>(null);
  const [activationUrl, setActivationUrl] = useState<string | null>(null);

  async function handleSignIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
      callbackUrl: "/",
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Invalid email or password.");
    } else if (res?.ok) {
      window.location.href = "/";
    }
  }

  async function handleSignUp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setLoading(true);
    setError(null);
    setSuccess(null);
    setActivationUrl(null);

    const formData = new FormData(form);
    const password = formData.get("password") as string;
    const confirm = formData.get("confirmPassword") as string;

    if (password !== confirm) {
      setError("Passwords do not match.");
      setLoading(false);
      return;
    }

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: formData.get("name"),
        email: formData.get("email"),
        password,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Something went wrong.");
    } else {
      setSuccess(data.message);
      if (data.activationUrl) {
        setActivationUrl(data.activationUrl);
      }
      form.reset();
    }
  }

  function handleSSO(provider: string) {
    setLoading(true);
    signIn(provider, { callbackUrl: "/" });
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setSuccess(null);
    setActivationUrl(null);
  }

  const availableProviders = providers.filter((id) => id in SSO_PROVIDERS);

  return (
    <div className="w-full">
      {/* Tabs */}
      <div className="mb-6 flex rounded-xl bg-surface-container-low p-1">
        <button
          type="button"
          onClick={() => switchMode("signin")}
          className={`flex-1 rounded-lg px-4 py-2 text-[15px] font-medium transition-all ${
            mode === "signin"
              ? "border border-outline-variant/40 bg-surface-container-lowest text-primary shadow-sm"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => switchMode("signup")}
          className={`flex-1 rounded-lg px-4 py-2 text-[15px] font-medium transition-all ${
            mode === "signup"
              ? "border border-outline-variant/40 bg-surface-container-lowest text-primary shadow-sm"
              : "text-on-surface-variant hover:text-on-surface"
          }`}
        >
          Sign Up
        </button>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-error-container bg-error-container/40 px-3 py-2.5 text-sm text-on-error-container">
          <img src="/icons/alert-triangle.svg" alt="" width={16} height={16} className="shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-primary-fixed bg-primary-fixed/40 px-3 py-2.5 text-sm text-on-primary-fixed">
          <img src="/icons/check-circle.svg" alt="" width={16} height={16} className="shrink-0" />
          {success}
        </div>
      )}

      {activationUrl && (
        <div className="mb-4 rounded-lg border border-secondary-fixed-dim bg-secondary-fixed/40 px-3 py-3 text-sm">
          <p className="mb-1 font-medium text-on-secondary-fixed">
            Development mode — email not sent
          </p>
          <p className="mb-2 text-on-secondary-fixed-variant">
            Use this link to activate your account:
          </p>
          <a
            href={activationUrl}
            className="break-all font-mono text-xs text-primary underline transition-colors hover:text-primary-container"
          >
            {activationUrl}
          </a>
        </div>
      )}

      {mode === "signin" ? (
        <form onSubmit={handleSignIn} className="space-y-3.5">
          <div className="space-y-1.5">
            <label htmlFor="email" className="ml-1 block text-[13px] font-medium tracking-wide text-on-surface-variant">
              Email Address
            </label>
            <div className="relative">
              <FieldIcon src="/icons/email.svg" />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                autoFocus
                required
                placeholder="name@example.com"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="ml-1 flex items-center justify-between">
              <label htmlFor="password" className="text-[13px] font-medium tracking-wide text-on-surface-variant">
                Password
              </label>
              <a href="#forgot" className="text-[13px] font-medium tracking-wide text-primary hover:underline">
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <FieldIcon src="/icons/lock.svg" />
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 px-1">
            <input
              id="remember"
              type="checkbox"
              className="h-4 w-4 rounded border-outline-variant bg-surface-container-low text-primary focus:ring-primary"
            />
            <label htmlFor="remember" className="cursor-pointer text-[13px] font-medium tracking-wide text-on-surface-variant">
              Remember me on this device
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-primary py-3 text-[16px] font-medium text-on-primary shadow-md shadow-primary/10 transition-all hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      ) : (
        <form onSubmit={handleSignUp} className="space-y-3">
          <div className="space-y-1.5">
            <label htmlFor="name" className="ml-1 block text-[13px] font-medium tracking-wide text-on-surface-variant">
              Full Name
            </label>
            <div className="relative">
              <FieldIcon src="/icons/user.svg" />
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Your name"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-email" className="ml-1 block text-[13px] font-medium tracking-wide text-on-surface-variant">
              Email Address
            </label>
            <div className="relative">
              <FieldIcon src="/icons/email.svg" />
              <input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="name@example.com"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="signup-password" className="ml-1 block text-[13px] font-medium tracking-wide text-on-surface-variant">
              Password
            </label>
            <div className="relative">
              <FieldIcon src="/icons/lock.svg" />
              <input
                id="signup-password"
                name="password"
                type="password"
                autoComplete="new-password"
                required
                placeholder="Min 8 chars, 1 uppercase, 1 number"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confirmPassword" className="ml-1 block text-[13px] font-medium tracking-wide text-on-surface-variant">
              Confirm Password
            </label>
            <div className="relative">
              <FieldIcon src="/icons/lock.svg" />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                required
                placeholder="Repeat your password"
                className={inputClass}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-primary py-3 text-[16px] font-medium text-on-primary shadow-md shadow-primary/10 transition-all hover:brightness-110 active:scale-[0.99] disabled:opacity-60"
          >
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>
      )}

      {availableProviders.length > 0 && (
        <>
          {/* Divider */}
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-outline-variant" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-surface px-4 text-[11px] font-medium uppercase tracking-[0.2em] text-on-surface-variant">
                Or login with
              </span>
            </div>
          </div>

          {/* Social grid */}
          <div className="grid grid-cols-4 gap-2.5">
            {availableProviders.map((id) => {
              const p = SSO_PROVIDERS[id];
              return (
                <SocialButton
                  key={id}
                  label={p.label}
                  iconSrc={p.iconSrc}
                  onClick={() => handleSSO(id)}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
