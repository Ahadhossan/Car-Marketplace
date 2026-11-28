import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowLeftRight,
  CarFront,
  Trash2,
  X,
} from "lucide-react";

import { useComparisonStore } from "../../../store/comparisonStore";

function formatPrice(price: number) {
  return `৳ ${price.toLocaleString("en-BD")}`;
}

function ComparisonPage() {
  const items = useComparisonStore((state) => state.items);
  const removeFromComparison = useComparisonStore(
    (state) => state.removeFromComparison,
  );
  const clearComparison = useComparisonStore((state) => state.clearComparison);

  const specifications = [
    {
      label: "Brand",
      value: (item: (typeof items)[number]) => item.brand,
    },
    {
      label: "Model",
      value: (item: (typeof items)[number]) => item.model,
    },
    {
      label: "Variant",
      value: (item: (typeof items)[number]) => item.variant,
    },
    {
      label: "Price",
      value: (item: (typeof items)[number]) => formatPrice(item.price),
    },
    {
      label: "Manufacturing Year",
      value: (item: (typeof items)[number]) => item.manufacturingYear,
    },
    {
      label: "Fuel Type",
      value: (item: (typeof items)[number]) => item.fuel,
    },
    {
      label: "Transmission",
      value: (item: (typeof items)[number]) => item.transmission,
    },
    {
      label: "Engine Capacity",
      value: (item: (typeof items)[number]) =>
        `${item.engineCC.toLocaleString("en-BD")} CC`,
    },
    {
      label: "Body Type",
      value: (item: (typeof items)[number]) => item.bodyType,
    },
    {
      label: "Mileage",
      value: (item: (typeof items)[number]) =>
        item.mileage !== undefined
          ? `${item.mileage.toLocaleString("en-BD")} km`
          : "Not applicable",
    },
    {
      label: "Condition",
      value: (item: (typeof items)[number]) =>
        item.condition || "Not applicable",
    },
    {
      label: "Negotiable",
      value: (item: (typeof items)[number]) =>
        item.negotiable === undefined
          ? "Not applicable"
          : item.negotiable
            ? "Yes"
            : "No",
    },
    {
      label: "Location",
      value: (item: (typeof items)[number]) => `${item.location}, Bangladesh`,
    },
    {
      label: "Car Type",
      value: (item: (typeof items)[number]) =>
        item.type === "new" ? "Brand New" : "Used",
    },
  ];

  return (
    <main className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <section className="border-b border-[var(--border)] bg-[var(--surface)] px-5 py-12 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                  <ArrowLeftRight size={25} />
                </div>

                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
                    Smart Comparison
                  </span>

                  <h1 className="mt-1 font-heading text-3xl font-extrabold text-[var(--text)] md:text-4xl">
                    Compare Cars
                  </h1>
                </div>
              </div>

              <p className="mt-4 text-sm text-[var(--muted)]">
                Compare specifications and find the right car for you.
              </p>
            </div>

            {items.length > 0 && (
              <button
                type="button"
                onClick={clearComparison}
                className="flex items-center gap-2 rounded-xl border border-red-500/30 px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-500/10"
              >
                <Trash2 size={17} />
                Clear All
              </button>
            )}
          </div>

          <div className="mt-5 flex items-center gap-2 text-sm text-[var(--muted)]">
            <CarFront size={18} className="text-[var(--accent)]" />
            {items.length} of 3 cars selected
          </div>
        </div>
      </section>

      {/* Comparison Content */}
      <section className="px-5 py-10 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-20 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[var(--surface-secondary)] text-[var(--muted)]">
                <ArrowLeftRight size={36} />
              </div>

              <h2 className="mt-5 font-heading text-2xl font-bold text-[var(--text)]">
                No Cars to Compare
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-[var(--muted)]">
                Add cars from our New Cars or Used Cars marketplace to compare
                their specifications side by side.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  to="/new-cars"
                  className="rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                >
                  Explore New Cars
                </Link>

                <Link
                  to="/cars"
                  className="rounded-xl border border-[var(--border)] px-5 py-3 text-sm font-bold text-[var(--text)] transition hover:border-[var(--accent)]"
                >
                  Explore Used Cars
                </Link>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <div className="overflow-x-auto">
                <div
                  className="grid min-w-[850px]"
                  style={{
                    gridTemplateColumns: `190px repeat(${items.length}, minmax(220px, 1fr))`,
                  }}
                >
                  {/* First Column */}
                  <div className="border-b border-r border-[var(--border)] bg-[var(--surface-secondary)] p-5">
                    <h2 className="font-heading text-lg font-bold text-[var(--text)]">
                      Specifications
                    </h2>

                    <p className="mt-2 text-xs text-[var(--muted)]">
                      Compare every detail
                    </p>
                  </div>

                  {/* Car Headers */}
                  {items.map((item) => (
                    <div
                      key={`${item.type}-${item.carId}`}
                      className="relative border-b border-r border-[var(--border)] p-5"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          removeFromComparison(item.carId, item.type)
                        }
                        aria-label={`Remove ${item.carTitle}`}
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted)] transition hover:bg-red-500/10 hover:text-red-500"
                      >
                        <X size={18} />
                      </button>

                      <div className="overflow-hidden rounded-xl bg-[var(--surface-secondary)]">
                        <img
                          src={item.carImage}
                          alt={item.carTitle}
                          className="h-36 w-full object-cover"
                        />
                      </div>

                      <span className="mt-4 inline-flex rounded-lg bg-[var(--accent)] px-2.5 py-1 text-[10px] font-bold text-[var(--accent-foreground)]">
                        {item.type === "new" ? "NEW CAR" : "USED CAR"}
                      </span>

                      <h3 className="mt-2 pr-5 font-heading text-base font-bold text-[var(--text)]">
                        {item.carTitle}
                      </h3>

                      <p className="mt-2 font-heading text-lg font-extrabold text-[var(--accent)]">
                        {formatPrice(item.price)}
                      </p>

                      <Link
                        to={
                          item.type === "new"
                            ? `/new-cars/${item.carSlug}`
                            : `/cars/${item.carSlug}`
                        }
                        className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-3 py-2.5 text-xs font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                      >
                        View Details
                        <ArrowUpRight size={15} />
                      </Link>
                    </div>
                  ))}

                  {/* Specification Rows */}
                  {specifications.map((spec, index) => (
                    <div key={spec.label} className="contents">
                      <div
                        className={`flex items-center border-b border-r border-[var(--border)] px-5 py-4 ${
                          index % 2 === 0 ? "bg-[var(--surface-secondary)]" : ""
                        }`}
                      >
                        <span className="text-sm font-semibold text-[var(--text)]">
                          {spec.label}
                        </span>
                      </div>

                      {items.map((item) => (
                        <div
                          key={`${item.type}-${item.carId}-${spec.label}`}
                          className={`flex items-center border-b border-r border-[var(--border)] px-5 py-4 ${
                            index % 2 === 0
                              ? "bg-[var(--surface-secondary)]"
                              : ""
                          }`}
                        >
                          <span className="text-sm text-[var(--muted)]">
                            {spec.value(item)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <p className="text-xs text-[var(--muted)]">
                  Scroll horizontally to compare all selected cars.
                </p>

                <button
                  type="button"
                  onClick={clearComparison}
                  className="flex items-center gap-2 text-sm font-semibold text-red-500 transition hover:text-red-600"
                >
                  <Trash2 size={16} />
                  Clear Comparison
                </button>
              </div>
            </div>
          )}

          {/* Add More Cars */}
          {items.length > 0 && items.length < 3 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <Link
                to="/new-cars"
                className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <CarFront size={19} />
                Add New Car
              </Link>

              <Link
                to="/cars"
                className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-5 text-sm font-semibold text-[var(--text)] transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <ArrowLeftRight size={19} />
                Add Used Car
              </Link>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default ComparisonPage;
