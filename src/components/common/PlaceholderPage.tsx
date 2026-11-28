import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
}

function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section className="flex min-h-[65vh] items-center justify-center px-5">
      <div className="text-center">
        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[var(--accent)]">
          AutoNest
        </p>

        <h1 className="font-heading text-4xl font-extrabold text-[var(--text)] md:text-5xl">
          {title}
        </h1>

        <p className="mt-4 text-[var(--muted)]">
          This page is currently under development.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-bold text-[var(--accent-foreground)] transition hover:opacity-85"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>
      </div>
    </section>
  );
}

export default PlaceholderPage;
