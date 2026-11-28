import { useMemo } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

import { usedCars } from "../../../data/usedCars";

const categoryIcons: Record<string, string> = {
  Sedan: "🚘",
  SUV: "🚙",
  Hatchback: "🚗",
  Coupe: "🏎️",
  Convertible: "🚗",
  Pickup: "🛻",
  MPV: "🚐",
  Crossover: "🚙",
};

const categoryDescriptions: Record<string, string> = {
  Sedan: "Comfortable and stylish cars for everyday driving.",
  SUV: "Spacious vehicles for family trips and adventures.",
  Hatchback: "Compact and practical cars for city life.",
  Coupe: "Sporty designs with a dynamic driving experience.",
  Convertible: "Enjoy open-air driving with stylish designs.",
  Pickup: "Versatile vehicles for work and everyday needs.",
  MPV: "Spacious vehicles designed for family comfort.",
  Crossover: "A perfect balance of comfort and versatility.",
};

function CarCategories() {
  const carCategories = useMemo(() => {
    const bodyTypes = Array.from(
      new Set(
        usedCars
          .filter((car) => car.status === "available")
          .map((car) => car.bodyType),
      ),
    );

    return bodyTypes.map((name) => ({
      name,
      icon: categoryIcons[name] || "🚘",
      description:
        categoryDescriptions[name] || `Explore available ${name} vehicles.`,
    }));
  }, []);

  return (
    <section className="px-5 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-10">
          <span className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
            Find your perfect match
          </span>

          <h2 className="mt-3 font-heading text-3xl font-extrabold text-[var(--text)] md:text-4xl">
            Explore by Body Type
          </h2>

          <p className="mt-3 text-sm text-[var(--muted)]">
            Choose a vehicle category that suits your lifestyle.
          </p>
        </div>

        {/* Categories Grid */}
        {carCategories.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {carCategories.map((category) => (
              <Link
                key={category.name}
                to={`/cars?bodyType=${encodeURIComponent(category.name)}`}
                className="group relative overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{category.icon}</span>

                  <ArrowUpRight
                    size={21}
                    className="text-[var(--muted)] transition group-hover:text-[var(--accent)]"
                  />
                </div>

                <h3 className="mt-8 font-heading text-xl font-bold text-[var(--text)]">
                  {category.name}
                </h3>

                <p className="mt-2 text-sm text-[var(--muted)]">
                  {category.description}
                </p>

                <div className="absolute -bottom-10 -right-8 h-28 w-28 rounded-full bg-[var(--accent)]/5 blur-2xl transition group-hover:bg-[var(--accent)]/15" />
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-10 text-center text-sm text-[var(--muted)]">
            No vehicle categories available yet.
          </p>
        )}
      </div>
    </section>
  );
}

export default CarCategories;
