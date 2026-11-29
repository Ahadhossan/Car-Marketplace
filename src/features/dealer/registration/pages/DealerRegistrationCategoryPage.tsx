import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Store,
} from "lucide-react";

function DealerRegistrationCategoryPage() {
  const navigate = useNavigate();

  const categories = [
    {
      id: "authorized-dealer",
      title: "Authorized Dealer",
      subtitle: "Official brand-authorized dealership",
      description:
        "For businesses officially authorized by car manufacturers or their appointed distributors.",
      icon: ShieldCheck,
      features: [
        "Official brand authorization",
        "Manufacturer or distributor details",
        "Authorized dealership documents",
        "Professional dealer profile",
      ],
      button: "Continue as Authorized Dealer",
    },
    {
      id: "registered-showroom",
      title: "Registered Showroom",
      subtitle: "Independent registered car showroom",
      description:
        "For registered automotive showrooms that sell new or used vehicles independently.",
      icon: Building2,
      features: [
        "Showroom business information",
        "Trade or business license",
        "Showroom photos and address",
        "Business ownership documents",
      ],
      button: "Continue as Registered Showroom",
    },
  ];

  const handleContinue = (category: string) => {
    navigate(`/dealer/dashboard/complete-registration/${category}`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/dealer/dashboard"
        className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--accent)]"
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </Link>

      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--accent)]">
          <Store size={16} />
          AutoNest Dealer Registration
        </span>

        <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-[var(--text)] sm:text-4xl">
          Choose Your Dealer Category
        </h1>

        <p className="mt-4 text-sm leading-7 text-[var(--muted)] sm:text-base">
          Select the category that best describes your automotive business. You
          will need to provide the relevant business information and documents.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {categories.map((category) => {
          const Icon = category.icon;

          return (
            <article
              key={category.id}
              className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-xl sm:p-8"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)]">
                <Icon size={28} />
              </div>

              <h2 className="mt-6 text-2xl font-bold text-[var(--text)]">
                {category.title}
              </h2>

              <p className="mt-2 text-sm font-semibold text-[var(--accent)]">
                {category.subtitle}
              </p>

              <p className="mt-4 min-h-14 text-sm leading-7 text-[var(--muted)]">
                {category.description}
              </p>

              <div className="mt-7 border-t border-[var(--border)] pt-6">
                <h3 className="mb-4 text-sm font-bold text-[var(--text)]">
                  Registration Requirements
                </h3>

                <ul className="space-y-3">
                  {category.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-3 text-sm text-[var(--muted)]"
                    >
                      <CheckCircle2
                        size={18}
                        className="mt-0.5 shrink-0 text-[var(--accent)]"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleContinue(category.id)}
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-85"
              >
                {category.button}
                <ArrowRight size={17} />
              </button>
            </article>
          );
        })}
      </div>

      <div className="mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <BadgeCheck
          size={22}
          className="mt-0.5 shrink-0 text-[var(--accent)]"
        />
        <div>
          <h3 className="text-sm font-bold text-[var(--text)]">
            Registration Review
          </h3>
          <p className="mt-1 text-sm leading-6 text-[var(--muted)]">
            Your registration will initially remain pending. Verification status
            will be updated after the required documents are reviewed.
          </p>
        </div>
      </div>
    </div>
  );
}

export default DealerRegistrationCategoryPage;
