import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { usedCars } from "../../../data/usedCars";
import CarCard from "./CarCard";

function FeaturedCars() {
  const featuredCars = usedCars
    .filter((car) => car.status === "available")
    .slice(0, 3);

  return (
    <section className="px-5 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              Handpicked for you
            </span>

            <h2 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text)] md:text-4xl">
              Featured Used Cars
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--muted)]">
              Explore our selection of quality pre-owned vehicles available from
              individual sellers and dealers across Bangladesh.
            </p>
          </div>

          <Link
            to="/cars"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] transition hover:gap-3"
          >
            View All Used Cars
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Used Car Grid */}
        {featuredCars.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
            <h3 className="text-lg font-bold text-[var(--text)]">
              No Used Cars Available
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              New listings will appear here when available.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedCars;
