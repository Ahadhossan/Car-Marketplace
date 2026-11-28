import { Link } from "react-router-dom";
import {
  ArrowRight,
  CarFront,
  ShieldCheck,
  Target,
  Eye,
  HeartHandshake,
  Users,
  Search,
  BadgeCheck,
  Handshake,
  Lightbulb,
  TrendingUp,
} from "lucide-react";

const values = [
  {
    icon: ShieldCheck,
    title: "Trust & Transparency",
    description:
      "We believe in clear vehicle information and transparent communication between buyers and sellers.",
  },
  {
    icon: Users,
    title: "Customer First",
    description:
      "Every experience should be simple, convenient and focused on helping customers make informed decisions.",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description:
      "We continuously explore better ways to make vehicle discovery and selling easier.",
  },
  {
    icon: Handshake,
    title: "Strong Connections",
    description:
      "We bring individuals, showrooms and authorized dealers together through one marketplace.",
  },
];

const features = [
  {
    icon: CarFront,
    title: "New Cars Marketplace",
    description:
      "Explore new vehicles from authorized dealers and registered showrooms, compare specifications and discover available options.",
    link: "/new-cars",
    linkText: "Explore New Cars",
  },
  {
    icon: Search,
    title: "Used Cars Marketplace",
    description:
      "Discover used vehicles from individual sellers and dealers with detailed specifications, photos and pricing information.",
    link: "/cars",
    linkText: "Explore Used Cars",
  },
  {
    icon: BadgeCheck,
    title: "Dealer Network",
    description:
      "Discover dealer profiles, showroom information and available vehicle collections in one convenient place.",
    link: "/dealers",
    linkText: "Explore Dealers",
  },
];

function AboutPage() {
  return (
    <main className="overflow-hidden bg-[var(--background)]">
      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=2000&q=85"
            alt="Premium automobile"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/75" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-transparent" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md">
              <CarFront size={17} />
              About AutoNest
            </span>

            <h1 className="mt-7 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
              Driving Your Journey
              <span className="block text-[var(--accent)]">
                Towards Better Choices.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 sm:text-lg">
              AutoNest is a car marketplace concept designed to make
              discovering, comparing and connecting with car sellers and dealers
              easier for people across Bangladesh.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                to="/new-cars"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-4 font-bold text-[var(--accent-foreground)] transition hover:-translate-y-1 hover:opacity-90"
              >
                Explore Marketplace
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/contact"
                className="rounded-xl border border-white/30 px-6 py-4 font-semibold text-white transition hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About Introduction */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              Who We Are
            </span>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[var(--text)] sm:text-4xl">
              A Better Place to Discover Your Next Car
            </h2>

            <p className="mt-6 leading-8 text-[var(--muted)]">
              Finding the right car should not feel complicated. AutoNest brings
              new and used car discovery together in one organized marketplace
              experience.
            </p>

            <p className="mt-4 leading-8 text-[var(--muted)]">
              Whether you are exploring a brand-new vehicle, searching for a
              pre-owned car or looking for a trusted showroom, AutoNest helps
              you explore your options and connect with sellers.
            </p>

            <div className="mt-8 flex items-start gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-[var(--surface-secondary)] text-[var(--accent)]">
                <HeartHandshake size={25} />
              </div>
              <div>
                <h3 className="font-bold text-[var(--text)]">
                  Built Around Your Journey
                </h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Our goal is to make every step of vehicle discovery more
                  accessible and convenient.
                </p>
              </div>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=85"
              alt="Modern sports car"
              className="h-[420px] w-full rounded-3xl object-cover shadow-xl"
              loading="lazy"
            />

            <div className="absolute -bottom-6 -left-4 max-w-xs rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xl sm:-left-7">
              <p className="text-sm font-semibold text-[var(--muted)]">
                Our Purpose
              </p>
              <p className="mt-2 text-lg font-bold text-[var(--text)]">
                Find Your Dream Car, Drive Your Future.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--background)] p-8 sm:p-10">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--accent)]">
              <Target size={28} />
            </div>

            <h2 className="mt-7 text-2xl font-extrabold text-[var(--text)]">
              Our Mission
            </h2>

            <p className="mt-4 leading-8 text-[var(--muted)]">
              To simplify the car discovery and selling experience by connecting
              buyers, individual sellers and automotive dealers through an
              accessible and user-friendly digital marketplace.
            </p>
          </div>

          <div className="rounded-3xl border border-[var(--border)] bg-[var(--background)] p-8 sm:p-10">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--accent)]">
              <Eye size={28} />
            </div>

            <h2 className="mt-7 text-2xl font-extrabold text-[var(--text)]">
              Our Vision
            </h2>

            <p className="mt-4 leading-8 text-[var(--muted)]">
              To become a recognizable digital destination for car discovery in
              Bangladesh, where people can explore vehicles, connect with
              sellers and make informed automotive decisions.
            </p>
          </div>
        </div>
      </section>

      {/* Marketplace Features */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
            Our Marketplace
          </span>

          <h2 className="mt-4 text-3xl font-extrabold text-[var(--text)] sm:text-4xl">
            Everything in One Place
          </h2>

          <p className="mt-4 leading-7 text-[var(--muted)]">
            Explore different parts of the AutoNest experience.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-xl"
              >
                <div className="flex size-14 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] text-[var(--accent)] transition group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-foreground)]">
                  <Icon size={27} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-[var(--text)]">
                  {feature.title}
                </h3>

                <p className="mt-3 min-h-20 leading-7 text-[var(--muted)]">
                  {feature.description}
                </p>

                <Link
                  to={feature.link}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)]"
                >
                  {feature.linkText}
                  <ArrowRight
                    size={17}
                    className="transition group-hover:translate-x-1"
                  />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* Core Values */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              What Matters to Us
            </span>

            <h2 className="mt-4 text-3xl font-extrabold text-[var(--text)] sm:text-4xl">
              The Values Behind AutoNest
            </h2>

            <p className="mt-4 leading-7 text-[var(--muted)]">
              The principles that guide the experience we want to build.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <div
                  key={value.title}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6"
                >
                  <Icon size={28} className="text-[var(--accent)]" />

                  <h3 className="mt-5 font-bold text-[var(--text)]">
                    {value.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[var(--accent)] px-6 py-14 text-center sm:px-12">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-black/10 text-[var(--accent-foreground)]">
            <TrendingUp size={28} />
          </div>

          <h2 className="mt-6 text-3xl font-extrabold text-[var(--accent-foreground)] sm:text-4xl">
            Your Next Journey Starts Here
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-[var(--accent-foreground)]/75">
            Explore vehicles, discover dealers and find the car that matches
            your needs with AutoNest.
          </p>

          <Link
            to="/new-cars"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[var(--accent-foreground)] px-7 py-4 font-bold text-[var(--accent)] transition hover:-translate-y-1 hover:opacity-90"
          >
            Explore Cars
            <ArrowRight size={19} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export default AboutPage;
