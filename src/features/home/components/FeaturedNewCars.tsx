import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { newCars } from "../../../data/newCars";
import { useNewCarStore } from "../../../store/newCarStore";
import type { NewCar } from "../../../types/newCar";
import NewCarCard from "../../new-cars/components/NewCarCard";

function FeaturedNewCars() {
  const storeCars = useNewCarStore((state) => state.cars);

  const featuredCars = useMemo(() => {
    const carMap = new Map<string, NewCar>();

    // Add static demo cars.
    newCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    // Store cars replace demo cars with the same slug.
    storeCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    // Only available cars with stock are displayed.
    return Array.from(carMap.values())
      .filter((car) => car.status === "available" && car.stock > 0)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 3);
  }, [storeCars]);

  return (
    <section className="px-5 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              Brand New Collection
            </span>

            <h2 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text)] md:text-4xl">
              Featured New Cars
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[var(--muted)]">
              Discover brand-new vehicles from authorized dealers and registered
              showrooms across Bangladesh.
            </p>
          </div>

          <Link
            to="/new-cars"
            className="inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)] transition hover:gap-3"
          >
            View All New Cars
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* New Car Grid */}
        {featuredCars.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredCars.map((car) => (
              <NewCarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
            <h3 className="text-lg font-bold text-[var(--text)]">
              No New Cars Available
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              New dealer listings will appear here when available.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedNewCars;
