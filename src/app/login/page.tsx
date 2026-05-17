import { AuthForm } from "./auth-form";

type SearchParams = Promise<{
  error?: string;
  activated?: string;
}>;

function FeatureIcon({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
      {children}
    </div>
  );
}

function MosqueIllustration() {
  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full max-w-md text-white/90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background stars */}
      <circle cx="320" cy="50" r="2.5" fill="currentColor" opacity="0.9">
        <animate attributeName="opacity" values="0.9;0.3;0.9" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx="280" cy="30" r="2" fill="currentColor" opacity="0.7">
        <animate attributeName="opacity" values="0.7;0.2;0.7" dur="4s" repeatCount="indefinite" />
      </circle>
      <circle cx="350" cy="90" r="1.5" fill="currentColor" opacity="0.6">
        <animate attributeName="opacity" values="0.6;0.2;0.6" dur="2.5s" repeatCount="indefinite" />
      </circle>
      <circle cx="260" cy="70" r="1.5" fill="currentColor" opacity="0.5">
        <animate attributeName="opacity" values="0.5;0.1;0.5" dur="3.5s" repeatCount="indefinite" />
      </circle>
      <circle cx="300" cy="15" r="1.5" fill="currentColor" opacity="0.8">
        <animate attributeName="opacity" values="0.8;0.3;0.8" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx="340" cy="120" r="1" fill="currentColor" opacity="0.4">
        <animate attributeName="opacity" values="0.4;0.1;0.4" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx="240" cy="45" r="1" fill="currentColor" opacity="0.6">
        <animate attributeName="opacity" values="0.6;0.2;0.6" dur="4s" repeatCount="indefinite" />
      </circle>

      {/* Crescent Moon */}
      <path
        d="M200 40 C 250 40, 290 80, 270 130 C 250 180, 200 200, 150 180 C 185 170, 215 130, 200 90 C 190 65, 180 50, 200 40 Z"
        fill="currentColor"
        opacity="0.95"
      />

      {/* Glow behind moon */}
      <circle cx="200" cy="110" r="70" fill="currentColor" opacity="0.08" />
      <circle cx="200" cy="110" r="50" fill="currentColor" opacity="0.1" />

      {/* Main dome */}
      <path
        d="M120 220 Q 200 140 280 220"
        stroke="currentColor"
        strokeWidth="3.5"
        fill="none"
        opacity="0.95"
      />
      <path
        d="M120 220 Q 200 140 280 220"
        fill="currentColor"
        opacity="0.15"
      />
      {/* Dome finial */}
      <line x1="200" y1="140" x2="200" y2="125" stroke="currentColor" strokeWidth="2.5" opacity="0.9" />
      <circle cx="200" cy="122" r="3" fill="currentColor" opacity="0.9" />

      {/* Left minaret */}
      <line x1="100" y1="220" x2="100" y2="120" stroke="currentColor" strokeWidth="3" opacity="0.85" />
      <line x1="92" y1="120" x2="108" y2="120" stroke="currentColor" strokeWidth="3" opacity="0.85" />
      <line x1="95" y1="115" x2="105" y2="115" stroke="currentColor" strokeWidth="2" opacity="0.8" />
      {/* Left minaret balcony */}
      <line x1="93" y1="160" x2="107" y2="160" stroke="currentColor" strokeWidth="2" opacity="0.7" />

      {/* Right minaret */}
      <line x1="300" y1="220" x2="300" y2="120" stroke="currentColor" strokeWidth="3" opacity="0.85" />
      <line x1="292" y1="120" x2="308" y2="120" stroke="currentColor" strokeWidth="3" opacity="0.85" />
      <line x1="295" y1="115" x2="305" y2="115" stroke="currentColor" strokeWidth="2" opacity="0.8" />
      {/* Right minaret balcony */}
      <line x1="293" y1="160" x2="307" y2="160" stroke="currentColor" strokeWidth="2" opacity="0.7" />

      {/* Main building walls */}
      <line x1="60" y1="220" x2="340" y2="220" stroke="currentColor" strokeWidth="2.5" opacity="0.7" />
      <line x1="60" y1="220" x2="60" y2="240" stroke="currentColor" strokeWidth="2" opacity="0.6" />
      <line x1="340" y1="220" x2="340" y2="240" stroke="currentColor" strokeWidth="2" opacity="0.6" />
      <line x1="60" y1="240" x2="340" y2="240" stroke="currentColor" strokeWidth="2" opacity="0.5" />

      {/* Arched doorway */}
      <path d="M170 220 L170 195 Q200 175 230 195 L230 220" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.8" />

      {/* Decorative windows left */}
      <path d="M100 215 L100 200 Q110 190 120 200 L120 215" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.6" />
      <path d="M135 215 L135 200 Q145 190 155 200 L155 215" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.6" />

      {/* Decorative windows right */}
      <path d="M245 215 L245 200 Q255 190 265 200 L265 215" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.6" />
      <path d="M280 215 L280 200 Q290 190 300 200 L300 215" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.6" />

      {/* Small domes on minarets */}
      <path d="M95 115 Q100 105 105 115" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.8" />
      <path d="M295 115 Q300 105 305 115" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.8" />
    </svg>
  );
}

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const { error, activated } = await searchParams;

  const displayError = error
    ? error === "CredentialsSignin"
      ? "Invalid email or password."
      : error === "OAuthAccountNotLinked"
        ? "This email is registered with a password. Please sign in with your email and password."
        : error === "InvalidActivationToken"
          ? "Invalid or expired activation link."
          : error === "ActivationExpired"
            ? "Activation link has expired. Please register again."
            : "Something went wrong. Please try again."
    : undefined;

  return (
    <main className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Left side — rich content panel (hidden on mobile) */}
      <div className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-700 via-teal-800 to-slate-900 md:flex md:w-1/2 lg:w-5/12">
        {/* Decorative floating orbs */}
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl" />
        <div className="absolute left-1/3 top-1/2 h-48 w-48 rounded-full bg-cyan-500/5 blur-2xl" />

        <div className="relative z-10 flex flex-col items-center gap-8 px-10 py-12">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white backdrop-blur-sm">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
              </svg>
            </div>
            <span className="text-lg font-bold text-white">Prayer Tracker</span>
          </div>

          {/* Illustration */}
          <div className="w-full max-w-[260px]">
            <MosqueIllustration />
          </div>

          {/* Headline */}
          <div className="text-center">
            <h2 className="text-2xl font-bold leading-tight text-white lg:text-3xl">
              Stay Consistent<br />in Your Prayer Journey
            </h2>
            <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-emerald-100/80">
              Track your daily Salah, visualize your consistency, and never miss a prayer time again.
            </p>
          </div>

          {/* Feature list */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <FeatureIcon>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
                </svg>
              </FeatureIcon>
              <span className="text-sm font-medium text-emerald-50">Track all 5 daily prayers with one tap</span>
            </div>
            <div className="flex items-center gap-3">
              <FeatureIcon>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path fillRule="evenodd" d="M6.75 2.25A.75.75 0 017.5 3v1.5h9V3A.75.75 0 0118 3v1.5h.75a3 3 0 013 3v11.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V7.5a3 3 0 013-3H6V3a.75.75 0 01.75-.75zm13.5 9a1.5 1.5 0 00-1.5-1.5H5.25a1.5 1.5 0 00-1.5 1.5v7.5a1.5 1.5 0 001.5 1.5h13.5a1.5 1.5 0 001.5-1.5v-7.5z" clipRule="evenodd" />
                </svg>
              </FeatureIcon>
              <span className="text-sm font-medium text-emerald-50">Interactive calendar with prayer heatmap</span>
            </div>
            <div className="flex items-center gap-3">
              <FeatureIcon>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clipRule="evenodd" />
                </svg>
              </FeatureIcon>
              <span className="text-sm font-medium text-emerald-50">Accurate local prayer times via Adhan</span>
            </div>
            <div className="flex items-center gap-3">
              <FeatureIcon>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                  <path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V4.125c0-1.036-.84-1.875-1.875-1.875h-.75zM9.75 8.625c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v11.25c0 1.035-.84 1.875-1.875 1.875h-.75a1.875 1.875 0 01-1.875-1.875V8.625zM3 13.125c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v6.75c0 1.035-.84 1.875-1.875 1.875h-.75A1.875 1.875 0 013 19.875v-6.75z" />
                </svg>
              </FeatureIcon>
              <span className="text-sm font-medium text-emerald-50">Detailed history & weekly summary</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-emerald-200/60">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
              <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
            </svg>
            <span>Private & secure. Your data stays on your device.</span>
          </div>
        </div>
      </div>

      {/* Right side — login form */}
      <div className="flex w-full items-center justify-center p-6 md:w-1/2 lg:w-7/12">
        <div className="w-full max-w-sm">
          {/* Mobile-only header since left panel is hidden */}
          <div className="mb-8 flex flex-col items-center md:hidden">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
              </svg>
            </div>
            <h1 className="mt-4 text-xl font-bold text-gray-900 dark:text-gray-100">Prayer Tracker</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Stay consistent in your prayer journey</p>
          </div>

          {/* Desktop header */}
          <div className="mb-8 hidden md:block">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Welcome back</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Sign in or create an account to get started.</p>
          </div>

          {activated && (
            <div className="mb-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0">
                <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
              </svg>
              Account activated! You can now sign in.
            </div>
          )}

          <AuthForm initialError={displayError} />
        </div>
      </div>
    </main>
  );
}
