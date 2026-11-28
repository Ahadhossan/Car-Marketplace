import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CarFront,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  Mail,
  Globe,
  Clock,
  Award,
  ExternalLink,
  FastForward,
} from "lucide-react";

import { dealers } from "../../../data/dealers";
import { newCars } from "../../../data/newCars";
import NewCarCard from "../../new-cars/components/NewCarCard";

export default function DealerDetailsPage() {
  const { slug } = useParams<{ slug: string }>();

  const dealer = dealers.find((item) => item.slug === slug);

  if (!dealer) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-20 text-center">
        <Store size={48} className="mx-auto mb-5 text-[var(--muted)]" />

        <h1 className="text-2xl font-bold text-[var(--text)]">
          Dealer Not Found
        </h1>

        <p className="mt-2 text-[var(--muted)]">
          This dealer profile is not available.
        </p>

        <Link
          to="/dealers"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--accent-foreground)]"
        >
          <ArrowLeft size={17} />
          Browse Dealers
        </Link>
      </main>
    );
  }

  const dealerCars = newCars.filter((car) => car.dealerId === dealer.id);

  const availableCars = dealerCars.filter((car) => car.status === "available");

  const joinedDate = new Date(dealer.joinedAt).toLocaleDateString("en-BD", {
    month: "long",
    year: "numeric",
  });

  const yearsInBusiness = Math.max(
    0,
    new Date().getFullYear() - dealer.establishedYear,
  );

  const stats = [
    {
      icon: CarFront,
      label: "Available Cars",
      value: availableCars.length,
    },
    {
      icon: Award,
      label: "Cars Sold",
      value: dealer.totalCarsSold,
    },
    {
      icon: CalendarDays,
      label: "Years in Business",
      value: yearsInBusiness,
    },
    {
      icon: ShieldCheck,
      label: "Dealer Status",
      value: dealer.verified ? "Verified" : "Unverified",
    },
  ];

  const socialLinks = [
    {
      name: "Facebook",
      url: dealer.socialLinks?.facebook,
      icon: FastForward,
    },
    {
      name: "Instagram",
      url: dealer.socialLinks?.instagram,
      icon: FastForward,
    },
    {
      name: "YouTube",
      url: dealer.socialLinks?.youtube,
      icon: FastForward,
    },
  ].filter((item) => item.url);

  return (
    <main className="min-h-screen bg-[var(--background)]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
          <Link to="/" className="hover:text-[var(--accent)]">
            Home
          </Link>
          <span>/</span>
          <Link to="/dealers" className="hover:text-[var(--accent)]">
            Dealers
          </Link>
          <span>/</span>
          <span className="text-[var(--text)]">{dealer.name}</span>
        </div>

        <Link
          to="/dealers"
          className="mb-6 inline-flex items-center gap-2 text-sm text-[var(--muted)] transition hover:text-[var(--accent)]"
        >
          <ArrowLeft size={17} />
          Back to Dealers
        </Link>

        {/* Cover */}
        <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="relative h-52 sm:h-72">
            <img
              src={dealer.coverImage}
              alt={`${dealer.name} cover`}
              className="h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end gap-4 sm:bottom-7 sm:left-7">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white text-xl font-black text-gray-900 shadow-xl sm:h-24 sm:w-24 sm:text-3xl">
                {dealer.logo}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-white sm:text-3xl">
                    {dealer.name}
                  </h1>

                  {dealer.verified && (
                    <BadgeCheck size={23} className="text-[var(--accent)]" />
                  )}
                </div>

                <p className="mt-1 text-sm text-white/75">
                  {dealer.type === "authorized-dealer"
                    ? "Authorized Dealer"
                    : "Registered Showroom"}
                </p>

                <div className="mt-2 flex items-center gap-2 text-sm text-white/80">
                  <MapPin size={15} />
                  {dealer.location}
                </div>
              </div>

              {dealer.verified && (
                <span className="rounded-full bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300">
                  Verified Dealer
                </span>
              )}
            </div>
          </div>

          {/* Quick Information */}
          <div className="grid grid-cols-2 gap-5 p-5 sm:grid-cols-4 sm:p-7">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div key={stat.label} className="flex items-center gap-3">
                  <div className="rounded-xl bg-[var(--surface-secondary)] p-3">
                    <Icon size={20} className="text-[var(--accent)]" />
                  </div>

                  <div>
                    <p className="text-xs text-[var(--muted)]">{stat.label}</p>
                    <p className="mt-1 text-sm font-bold text-[var(--text)]">
                      {stat.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Main Content */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0 space-y-8">
            {/* About */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <Store size={20} className="text-[var(--accent)]" />
                <h2 className="text-xl font-bold text-[var(--text)]">
                  About {dealer.name}
                </h2>
              </div>

              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                {dealer.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                  <p className="text-xs text-[var(--muted)]">Established</p>
                  <p className="mt-1 font-bold text-[var(--text)]">
                    {dealer.establishedYear}
                  </p>
                </div>

                <div className="rounded-xl bg-[var(--surface-secondary)] p-4">
                  <p className="text-xs text-[var(--muted)]">Joined AutoNest</p>
                  <p className="mt-1 font-bold text-[var(--text)]">
                    {joinedDate}
                  </p>
                </div>
              </div>

              {dealer.verified && (
                <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-500">
                  <ShieldCheck size={18} />
                  Verified Dealer on AutoNest
                </div>
              )}
            </section>

            {/* Specialties */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Brands & Specialties
              </h2>

              <p className="mt-2 text-sm text-[var(--muted)]">
                Vehicle categories and brands offered by this showroom.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {dealer.specialties.map((specialty) => (
                  <span
                    key={specialty}
                    className="rounded-full border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-2 text-sm font-medium text-[var(--text)]"
                  >
                    {specialty}
                  </span>
                ))}
              </div>
            </section>

            {/* Business Hours */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
              <div className="flex items-center gap-2">
                <Clock size={20} className="text-[var(--accent)]" />
                <h2 className="text-xl font-bold text-[var(--text)]">
                  Business Hours
                </h2>
              </div>

              <div className="mt-5 flex flex-wrap justify-between gap-3 rounded-xl bg-[var(--surface-secondary)] p-4">
                <span className="text-sm text-[var(--muted)]">
                  {dealer.businessHours.days}
                </span>
                <span className="text-sm font-semibold text-[var(--text)]">
                  {dealer.businessHours.hours}
                </span>
              </div>
            </section>

            {/* Inventory */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[var(--text)]">
                    Dealer Inventory
                  </h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    Explore vehicles listed by {dealer.name}
                  </p>
                </div>

                <span className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm text-[var(--muted)]">
                  {availableCars.length} Available
                </span>
              </div>

              {availableCars.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {availableCars.map((car) => (
                    <NewCarCard key={car.id} car={car} />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-10 text-center">
                  <CarFront
                    size={40}
                    className="mx-auto mb-4 text-[var(--muted)]"
                  />
                  <h3 className="font-semibold text-[var(--text)]">
                    No Available Cars
                  </h3>
                  <p className="mt-2 text-sm text-[var(--muted)]">
                    This dealer currently has no available vehicles.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Contact Sidebar */}
          <aside className="space-y-5">
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:sticky lg:top-24">
              <h3 className="text-lg font-bold text-[var(--text)]">
                Dealer Contact
              </h3>

              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                Contact the showroom for vehicle details, availability and
                booking information.
              </p>

              <div className="mt-5 space-y-5">
                <div className="flex gap-3">
                  <MapPin
                    size={18}
                    className="mt-1 shrink-0 text-[var(--accent)]"
                  />
                  <div>
                    <p className="text-xs text-[var(--muted)]">Address</p>
                    <p className="mt-1 text-sm font-medium leading-6 text-[var(--text)]">
                      {dealer.address}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Phone size={18} className="shrink-0 text-[var(--accent)]" />
                  <div>
                    <p className="text-xs text-[var(--muted)]">Phone</p>
                    <a
                      href={`tel:${dealer.phone}`}
                      className="mt-1 block text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                    >
                      {dealer.phone}
                    </a>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Mail size={18} className="shrink-0 text-[var(--accent)]" />
                  <div className="min-w-0">
                    <p className="text-xs text-[var(--muted)]">Email</p>
                    <a
                      href={`mailto:${dealer.email}`}
                      className="mt-1 block break-all text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                    >
                      {dealer.email}
                    </a>
                  </div>
                </div>

                {dealer.website && (
                  <div className="flex gap-3">
                    <Globe
                      size={18}
                      className="shrink-0 text-[var(--accent)]"
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-[var(--muted)]">Website</p>
                      <a
                        href={dealer.website}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 flex items-center gap-1 break-all text-sm font-medium text-[var(--text)] hover:text-[var(--accent)]"
                      >
                        Visit Website
                        <ExternalLink size={13} />
                      </a>
                    </div>
                  </div>
                )}
              </div>

              <a
                href={`tel:${dealer.phone}`}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
              >
                <Phone size={18} />
                Call Dealer
              </a>

              <a
                href={`https://wa.me/${dealer.phone.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-5 py-3.5 font-semibold text-[var(--text)] transition hover:bg-[var(--surface-secondary)]"
              >
                Contact on WhatsApp
              </a>

              {socialLinks.length > 0 && (
                <div className="mt-6 border-t border-[var(--border)] pt-5">
                  <p className="mb-3 text-sm font-semibold text-[var(--text)]">
                    Follow Dealer
                  </p>

                  <div className="flex flex-wrap gap-3">
                    {socialLinks.map((social) => {
                      const Icon = social.icon;

                      return (
                        <a
                          key={social.name}
                          href={social.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={social.name}
                          title={social.name}
                          className="rounded-xl border border-[var(--border)] p-3 text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <Icon size={19} />
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
