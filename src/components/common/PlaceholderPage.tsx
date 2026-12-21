import { Link } from "react-router-dom";
import { ArrowLeft, Clock3, Construction } from "lucide-react";
import { useLanguage } from "../../i18n/useLanguage";

interface PlaceholderPageProps {
  title: string;
}

function PlaceholderPage({ title }: PlaceholderPageProps) {
  const { language, t } = useLanguage();
  const isBangla = language === "bn";

  return (
    <section className="flex min-h-[65vh] items-center justify-center px-5 py-16">
      <div className="w-full max-w-2xl text-center">
        {/* Brand */}
        <p className="mb-5 text-sm font-bold uppercase tracking-[0.25em] text-[var(--accent)]">
          AutoNest
        </p>

        {/* Status icon */}
        <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] shadow-sm">
          <Construction size={36} strokeWidth={1.7} />
        </div>

        {/* Status badge */}
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-semibold text-[var(--muted)]">
          <Clock3 size={14} className="text-[var(--accent)]" />
          {t("common.comingSoon")}
        </div>

        {/* Page title */}
        <h1 className="font-heading text-3xl font-extrabold leading-tight text-[var(--text)] sm:text-4xl md:text-5xl">
          {title}
        </h1>

        {/* Description */}
        <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-[var(--muted)] sm:text-base">
          {isBangla
            ? "এই ফিচারটি বর্তমানে উন্নয়নাধীন। AutoNest-এ এটি চালু হলে আপনি এখান থেকেই ব্যবহার করতে পারবেন।"
            : "This feature is currently under development. You will be able to explore and use it here when it becomes available on AutoNest."}
        </p>

        {/* Home navigation */}
        <Link
          to="/"
          className="mt-9 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 font-bold text-[var(--accent-foreground)] shadow-sm transition hover:-translate-y-0.5 hover:opacity-90 hover:shadow-lg"
        >
          <ArrowLeft size={18} />
          {isBangla ? "হোম পেজে ফিরে যান" : "Back to Home"}
        </Link>

        {/* Footer note */}
        <p className="mt-8 text-xs text-[var(--muted)]">
          {isBangla
            ? "AutoNest — বাংলাদেশের সমন্বিত অটোমোটিভ মার্কেটপ্লেস"
            : "AutoNest — Bangladesh's unified automotive marketplace"}
        </p>
      </div>
    </section>
  );
}

export default PlaceholderPage;
