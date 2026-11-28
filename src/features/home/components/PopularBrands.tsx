import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useMemo } from "react";

import { usedCars } from "../../../data/usedCars";

function PopularBrands() {
  const popularBrands = useMemo(() => {
    const brandMap = new Map<string, number>();

    usedCars
      .filter((car) => car.status === "available")
      .forEach((car) => {
        brandMap.set(car.brand, (brandMap.get(car.brand) || 0) + 1);
      });

    return Array.from(brandMap.entries())
      .map(([name, count]) => ({
        name,
        count,
        logo: name.charAt(0),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, []);

  return (
    <section className="border-y border-[var(--border)] bg-[var(--surface)] px-5 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10 text-center">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
            Explore by manufacturer
          </span>

          <h2 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text)] md:text-4xl">
            Popular Car Brands
          </h2>

          <p className="mt-3 text-sm text-[var(--muted)]">
            Find vehicles from brands you know and trust.
          </p>
        </div>

        {/* Brand Grid */}
        {popularBrands.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {popularBrands.map((brand) => (
              <Link
                key={brand.name}
                to={`/cars?brand=${encodeURIComponent(brand.name)}`}
                className="group flex flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--background)] p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-secondary)] font-heading text-2xl font-extrabold text-[var(--text)] transition group-hover:bg-[var(--accent)] group-hover:text-[var(--accent-foreground)]">
                  {brand.logo}
                </div>

                <h3 className="mt-4 font-bold text-[var(--text)]">
                  {brand.name}
                </h3>

                <p className="mt-1 text-xs text-[var(--muted)]">
                  {brand.count} {brand.count === 1 ? "Car" : "Cars"}
                </p>

                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                  Explore <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-[var(--muted)]">
            No car brands available yet.
          </p>
        )}
      </div>
    </section>
  );
}

export default PopularBrands;
