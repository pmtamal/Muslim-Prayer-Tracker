import { AuthForm } from "./auth-form";

type SearchParams = Promise<{
  error?: string;
  activated?: string;
}>;

function getConfiguredProviders(): string[] {
  const providers: string[] = [];
  if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
    providers.push("google");
  }
  if (process.env.AUTH_APPLE_ID && process.env.AUTH_APPLE_SECRET) {
    providers.push("apple");
  }
  if (
    process.env.AUTH_MICROSOFT_ENTRA_ID_ID &&
    process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET
  ) {
    providers.push("microsoft-entra-id");
  }
  if (process.env.AUTH_FACEBOOK_ID && process.env.AUTH_FACEBOOK_SECRET) {
    providers.push("facebook");
  }
  return providers;
}

function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2">
      <img src="/icons/mosque.svg" alt="" width={size} height={size} />
      <span
        className="font-bold tracking-tight text-primary"
        style={{ fontSize: size <= 24 ? 16 : 18 }}
      >
        Prayer Tracker
      </span>
    </div>
  );
}

function BenefitTile({
  iconSrc,
  title,
  caption,
}: {
  iconSrc: string;
  title: string;
  caption: string;
}) {
  return (
    <div className="flex items-start gap-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed">
        <img src={iconSrc} alt="" width={20} height={20} />
      </div>
      <div className="flex flex-col">
        <span className="text-[15px] font-semibold leading-snug text-primary">{title}</span>
        <span className="mt-0.5 text-[13px] leading-relaxed text-on-surface-variant">{caption}</span>
      </div>
    </div>
  );
}

const ERROR_MESSAGES: Record<string, string> = {
  CredentialsSignin: "Invalid email or password.",
  OAuthAccountNotLinked:
    "This email is registered with a password. Please sign in with your email and password.",
  InvalidActivationToken: "Invalid or expired activation link.",
  ActivationExpired: "Activation link has expired. Please register again.",
};

export default async function LoginPage({ searchParams }: { searchParams: SearchParams }) {
  const { error, activated } = await searchParams;

  const displayError = error
    ? ERROR_MESSAGES[error] ?? "Something went wrong. Please try again."
    : undefined;

  const configuredProviders = getConfiguredProviders();

  return (
    <div className="min-h-screen bg-background text-on-background">
      <main className="flex min-h-screen w-full">
        {/* Left: brand / value prop */}
        <section className="relative hidden overflow-hidden border-r border-outline-variant bg-surface-bright lg:flex lg:w-1/2">
          <div className="pointer-events-none absolute inset-0 opacity-40">
            <div className="absolute -right-[10%] -top-[10%] h-[500px] w-[500px] rounded-full bg-surface-container-high blur-[120px]" />
            <div className="absolute -bottom-[5%] -left-[5%] h-[400px] w-[400px] rounded-full bg-tertiary-fixed blur-[100px]" />
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-[560px] flex-col items-center justify-center py-10 px-10 text-center xl:py-12">
            <div className="flex max-w-lg flex-col items-center">
              <div className="mb-8">
                <BrandMark size={28} />
              </div>
              <h2 className="mb-5 text-[36px] xl:text-[44px] font-semibold leading-tight tracking-tight text-primary">
                Stay Consistent in Your Prayer Journey
              </h2>
              <p className="mb-10 text-[16px] xl:text-[17px] leading-relaxed text-on-surface-variant opacity-90">
                Track your daily Salah, visualize consistency, and stay punctual with Adhan
                notifications.
              </p>

              <div className="mx-auto inline-flex flex-col items-start space-y-5 text-left">
                <BenefitTile
                  iconSrc="/icons/calendar-check.svg"
                  title="5 Daily Prayers"
                  caption="Log your Salah with one tap"
                />
                <BenefitTile
                  iconSrc="/icons/grid.svg"
                  title="Interactive Heatmap"
                  caption="Visualize your streaks and habits"
                />
                <BenefitTile
                  iconSrc="/icons/bell.svg"
                  title="Accurate Adhan"
                  caption="Location-based timings for 200+ countries"
                />
              </div>

              <figure className="mt-10 max-w-md text-center">
                <p
                  dir="rtl"
                  lang="ar"
                  className="mb-3 text-[20px] leading-loose text-primary"
                  style={{ fontFamily: "'Amiri', 'Scheherazade New', 'Noto Naskh Arabic', serif" }}
                >
                  إِنَّ ٱلصَّلَوٰةَ تَنْهَىٰ عَنِ ٱلْفَحْشَاءِ وَٱلْمُنكَرِ
                </p>
                <blockquote className="text-[14px] italic leading-relaxed text-on-surface-variant">
                  “Indeed, prayer restrains from shameful and unjust deeds.”
                </blockquote>
                <figcaption className="mt-2 text-[11px] font-medium uppercase tracking-[0.18em] text-outline">
                  Qur'an 29:45
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        {/* Right: authentication */}
        <section className="relative flex w-full justify-center bg-surface lg:w-1/2 lg:items-center">
          <div className="flex w-full max-w-[540px] flex-col px-5 pt-6 pb-6 md:px-10 md:pt-8 lg:py-12 lg:px-16">
            <div className="mb-8 flex justify-center lg:hidden">
              <BrandMark size={28} />
            </div>
            <div className="mb-8 text-center">
              <h2 className="mb-2 text-[30px] lg:text-[34px] font-semibold tracking-tight text-on-surface">
                Welcome back
              </h2>
              <p className="text-[15px] lg:text-[16px] leading-relaxed text-on-surface-variant">
                Access your personalized dashboard and progress tracking.
              </p>
            </div>

            {activated && (
              <div className="mb-4 flex items-center gap-2 rounded-lg border border-primary-fixed bg-primary-fixed/40 px-3 py-2.5 text-sm text-on-primary-fixed">
                <img src="/icons/check-circle.svg" alt="" width={16} height={16} className="shrink-0" />
                Account activated! You can now sign in.
              </div>
            )}

            <AuthForm initialError={displayError} providers={configuredProviders} />

            <footer className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2">
              <a className="text-[13px] font-medium tracking-wide text-on-surface-variant transition-colors hover:text-primary" href="#terms">Terms</a>
              <a className="text-[13px] font-medium tracking-wide text-on-surface-variant transition-colors hover:text-primary" href="#privacy">Privacy</a>
              <a className="text-[13px] font-medium tracking-wide text-on-surface-variant transition-colors hover:text-primary" href="#help">Help Center</a>
              <span className="text-[13px] font-medium tracking-wide text-outline">© {new Date().getFullYear()} Prayer Tracker</span>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
