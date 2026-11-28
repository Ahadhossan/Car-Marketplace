import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  CarFront,
  CheckCircle2,
  ClipboardList,
  Headset,
  ShieldCheck,
  TrendingUp,
  Users,
  Zap,
  CircleDollarSign,
  Camera,
  MessageCircle,
  ChevronDown,
} from "lucide-react";

import { useCustomerAuthStore } from "../../../store/customerAuthStore";

const benefits = [
  {
    icon: Users,
    title: "Reach More Buyers",
    description:
      "Showcase your car to people actively searching for vehicles across Bangladesh.",
  },
  {
    icon: Zap,
    title: "Easy Listing Process",
    description:
      "Create your car listing with a simple and straightforward posting process.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Marketplace",
    description:
      "Present your vehicle with detailed information, photos and transparent pricing.",
  },
  {
    icon: Headset,
    title: "Dedicated Support",
    description: "Get guidance whenever you need help with your car listing.",
  },
];

const steps = [
  {
    number: "01",
    icon: ClipboardList,
    title: "Add Car Details",
    description:
      "Provide your car's basic information, specifications, condition and expected price.",
  },
  {
    number: "02",
    icon: Camera,
    title: "Upload Photos",
    description:
      "Add clear photos of your vehicle to help potential buyers understand its condition.",
  },
  {
    number: "03",
    icon: MessageCircle,
    title: "Connect with Buyers",
    description:
      "Receive buyer inquiries and communicate directly with interested customers.",
  },
];

const faqs = [
  {
    question: "Can an individual sell a used car on AutoNest?",
    answer:
      "Yes. Individual car owners and eligible dealers can list used cars on the AutoNest marketplace.",
  },
  {
    question: "What information do I need to list my car?",
    answer:
      "You should provide the brand, model, manufacturing year, registration year, mileage, condition, price, location and vehicle photos.",
  },
  {
    question: "Can I edit my car listing later?",
    answer:
      "Listing management will allow sellers to update vehicle information after the posting feature is implemented.",
  },
  {
    question: "Does AutoNest guarantee a car sale?",
    answer:
      "No. AutoNest helps connect sellers with potential buyers, but the final sale depends on the buyer and seller.",
  },
];

function SellCarPage() {
  const navigate = useNavigate();

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const handleStartSelling = () => {
    const destination = "/sell-car/create";

    if (currentCustomer) {
      navigate(destination);
    } else {
      navigate("/customer/login", {
        state: { from: destination },
      });
    }
  };

  return (
    <main className="overflow-hidden bg-[var(--background)]">
      {/* Hero Section */}
      <section className="relative">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=2000&q=85"
            alt="Premium car"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/75" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-transparent" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-32">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md">
              <CarFront size={17} />
              AutoNest Seller Platform
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Sell Your Car.
              <span className="block text-[var(--accent)]">
                Make Your Next Move.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              Ready to sell your car? Connect with potential buyers, showcase
              your vehicle and take the next step with AutoNest.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={handleStartSelling}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-4 font-bold text-[var(--accent-foreground)] transition hover:-translate-y-1 hover:opacity-90"
              >
                Start Selling
                <ArrowRight size={19} />
              </button>

              <button
                type="button"
                onClick={() => navigate("/cars")}
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-4 font-semibold text-white transition hover:bg-white/10"
              >
                Explore Used Cars
              </button>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 text-sm text-white/80">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[var(--accent)]" />
                Easy Listing
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[var(--accent)]" />
                Direct Inquiries
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[var(--accent)]" />
                Seller Friendly
              </span>
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="ml-auto max-w-sm rounded-3xl border border-white/20 bg-white/10 p-7 shadow-2xl backdrop-blur-xl">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                <TrendingUp size={28} />
              </div>

              <h2 className="mt-6 text-2xl font-bold text-white">
                Your Car Deserves the Right Buyer
              </h2>

              <p className="mt-3 leading-7 text-white/70">
                Create a detailed listing and let interested buyers discover
                your vehicle.
              </p>

              <div className="mt-6 border-t border-white/20 pt-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/65">Marketplace</span>
                  <span className="font-semibold text-white">Bangladesh</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
            Simple Process
          </span>

          <h2 className="mt-4 text-3xl font-extrabold text-[var(--text)] sm:text-4xl">
            Sell Your Car in 3 Simple Steps
          </h2>

          <p className="mt-4 leading-7 text-[var(--muted)]">
            Getting your vehicle in front of potential buyers starts with three
            straightforward steps.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="relative rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--accent)]">
                    <Icon size={26} />
                  </div>

                  <span className="text-4xl font-black text-[var(--border)]">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold text-[var(--text)]">
                  {step.title}
                </h3>

                <p className="mt-3 leading-7 text-[var(--muted)]">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Benefits */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-2">
            <div>
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
                Why AutoNest
              </span>

              <h2 className="mt-4 text-3xl font-extrabold text-[var(--text)] sm:text-4xl">
                A Smarter Way to Sell Your Used Car
              </h2>

              <p className="mt-5 leading-8 text-[var(--muted)]">
                AutoNest brings car sellers and potential buyers together in one
                marketplace. Our goal is to make vehicle discovery and seller
                communication easier.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  "Reach buyers looking for used cars",
                  "Showcase detailed vehicle information",
                  "Share multiple photos of your car",
                  "Connect with interested customers",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 text-sm font-medium text-[var(--text)]"
                  >
                    <CheckCircle2
                      size={19}
                      className="shrink-0 text-[var(--accent)]"
                    />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85"
                alt="Luxury sports car"
                className="h-[420px] w-full rounded-3xl object-cover shadow-xl"
                loading="lazy"
              />

              <div className="absolute -bottom-6 left-4 right-4 rounded-2xl border border-[var(--border)] bg-[var(--background)] p-5 shadow-xl sm:left-8 sm:right-8">
                <div className="flex items-center gap-4">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--accent)]">
                    <CircleDollarSign size={25} />
                  </div>

                  <div>
                    <h3 className="font-bold text-[var(--text)]">
                      Set Your Expected Price
                    </h3>

                    <p className="mt-1 text-sm text-[var(--muted)]">
                      You stay in control of your asking price.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6"
                >
                  <Icon size={26} className="text-[var(--accent)]" />

                  <h3 className="mt-5 font-bold text-[var(--text)]">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
            Need Help?
          </span>

          <h2 className="mt-4 text-3xl font-extrabold text-[var(--text)] sm:text-4xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-10 space-y-4">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[var(--text)]">
                {faq.question}

                <ChevronDown
                  size={20}
                  className="shrink-0 text-[var(--muted)] transition group-open:rotate-180"
                />
              </summary>

              <p className="mt-4 border-t border-[var(--border)] pt-4 text-sm leading-7 text-[var(--muted)]">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[var(--accent)] px-6 py-14 text-center sm:px-12">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-black/10 text-[var(--accent-foreground)]">
            <BadgeCheck size={29} />
          </div>

          <h2 className="mt-6 text-3xl font-extrabold text-[var(--accent-foreground)] sm:text-4xl">
            Ready to Sell Your Car?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-[var(--accent-foreground)]/75">
            Take the first step toward finding your next buyer. Start your
            selling journey with AutoNest.
          </p>

          <button
            type="button"
            onClick={handleStartSelling}
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[var(--accent-foreground)] px-7 py-4 font-bold text-[var(--accent)] transition hover:-translate-y-1 hover:opacity-90"
          >
            Get Started
            <ArrowRight size={19} />
          </button>
        </div>
      </section>
    </main>
  );
}

export default SellCarPage;
