import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowLeftRight,
  CarFront,
  Trash2,
  X,
  Trophy,
  Award,
  ShieldCheck,
  Gauge,
  CalendarDays,
  Banknote,
  Sparkles,
  Info,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import { useComparisonStore } from "../../../store/comparisonStore";
import { useCustomerAuthStore } from "../../../store/customerAuthStore";
import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";
import {
  isDealerEligibleForPublicListings,
  useDealerAuthStore,
} from "../../../store/dealerAuthStore";

import { newCars as demoNewCars } from "../../../data/newCars";
import { usedCars as demoUsedCars } from "../../../data/usedCars";

import type { NewCar } from "../../../types/newCar";
import type { UsedCar } from "../../../types/usedCar";
import type { ComparisonItem } from "../../../types/comparison";

interface ComparisonCarView {
  key: string;
  id: string;
  slug: string;
  title: string;
  image: string;
  brand: string;
  model: string;
  variant: string;
  price: number;
  manufacturingYear: number;
  modelYear?: number;
  registrationYear?: number;
  fuel: string;
  transmission: string;
  engineCC: number;
  bodyType: string;
  location: string;
  type: "new" | "used";
  mileage?: number;
  condition?: string;
  negotiable?: boolean;
  warranty?: string;
  stock?: number;
  ownership?: number;
  accidentHistory?: boolean;
  registrationStatus?: string;
  verified: boolean;
  verificationLabel: string;
  available: boolean;
  availabilityLabel: string;
  sourceIsLive: boolean;
}

interface SummaryMetric {
  label: string;
  winner: string;
  description: string;
  icon: typeof Trophy;
}

interface ComparisonSpecification {
  label: string;
  value: (car: ComparisonCarView) => string;
}

function formatPrice(price: number) {
  if (!Number.isFinite(price) || price < 0) return "N/A";

  return `৳ ${price.toLocaleString("en-BD")}`;
}

function formatValue(value: number | undefined, suffix = "") {
  if (value === undefined || !Number.isFinite(value)) return "N/A";

  return `${value.toLocaleString("en-BD")}${suffix}`;
}

function getDealerEligibility(
  dealerId: string | undefined,
  dealers: ReturnType<typeof useDealerAuthStore.getState>["dealers"],
) {
  if (!dealerId) return false;

  const dealer = dealers.find((item) => item.id === dealerId);

  return isDealerEligibleForPublicListings(dealer);
}

function matchesItem(car: { id: string; slug: string }, item: ComparisonItem) {
  return car.id === item.carId || car.slug === item.carSlug;
}

function createUnavailableSnapshot(
  item: ComparisonItem,
  label: string,
): ComparisonCarView {
  return {
    key: `${item.type}-${item.carId}`,
    id: item.carId,
    slug: item.carSlug,
    title: item.carTitle,
    image: item.carImage,
    brand: item.brand,
    model: item.model,
    variant: item.variant,
    price: item.price,
    manufacturingYear: item.manufacturingYear,
    fuel: item.fuel,
    transmission: item.transmission,
    engineCC: item.engineCC,
    bodyType: item.bodyType,
    location: item.location,
    type: item.type,
    mileage: item.mileage,
    condition: item.condition,
    negotiable: item.negotiable,
    verified: false,
    verificationLabel: "Not verified",
    available: false,
    availabilityLabel: label,
    sourceIsLive: false,
  };
}

function mapNewCar(
  car: NewCar,
  sourceIsLive: boolean,
  dealerEligible: boolean,
  unavailableReason?: string,
): ComparisonCarView {
  const listingStatus =
    (car as NewCar & { listingStatus?: string }).listingStatus ?? "active";

  const stockValid = Number.isInteger(car.stock) && car.stock > 0;

  const verified = sourceIsLive ? dealerEligible : car.dealerVerified;

  const available =
    !unavailableReason && listingStatus === "active" && stockValid && verified;

  let availabilityLabel = "Available";

  if (unavailableReason) {
    availabilityLabel = unavailableReason;
  } else if (listingStatus !== "active") {
    availabilityLabel = "Listing Inactive";
  } else if (!stockValid) {
    availabilityLabel = "Out of Stock";
  } else if (!verified) {
    availabilityLabel = sourceIsLive
      ? "Dealer Not Eligible"
      : "Seller Not Verified";
  }

  return {
    key: `new-${car.id}`,
    id: car.id,
    slug: car.slug,
    title: car.title,
    image: car.images?.[0] || "",
    brand: car.brand,
    model: car.model,
    variant: car.variant,
    price: car.price,
    manufacturingYear: car.manufacturingYear,
    modelYear: car.modelYear,
    fuel: car.fuel,
    transmission: car.transmission,
    engineCC: car.engineCC,
    bodyType: car.bodyType,
    location: car.location,
    type: "new",
    warranty: car.warranty,
    stock: car.stock,
    verified,
    verificationLabel: verified ? "Verified Dealer" : "Dealer Not Verified",
    available,
    availabilityLabel,
    sourceIsLive,
  };
}

function mapUsedCar(
  car: UsedCar,
  sourceIsLive: boolean,
  dealerEligible: boolean,
  unavailableReason?: string,
): ComparisonCarView {
  const sellerVerified =
    car.sellerType === "dealer"
      ? sourceIsLive
        ? dealerEligible
        : car.sellerVerified
      : car.sellerVerified;

  const available =
    !unavailableReason &&
    car.status === "available" &&
    (car.sellerType !== "dealer" || sellerVerified);

  let availabilityLabel = "Available";

  if (unavailableReason) {
    availabilityLabel = unavailableReason;
  } else if (car.status !== "available") {
    availabilityLabel =
      car.status === "sold" ? "Sold" : "Listing Not Available";
  } else if (car.sellerType === "dealer" && !sellerVerified) {
    availabilityLabel = "Dealer Not Verified";
  }

  return {
    key: `used-${car.id}`,
    id: car.id,
    slug: car.slug,
    title: car.title,
    image: car.images?.[0] || "",
    brand: car.brand,
    model: car.model,
    variant: car.variant,
    price: car.price,
    manufacturingYear: car.manufacturingYear,
    registrationYear: car.registrationYear,
    fuel: car.fuel,
    transmission: car.transmission,
    engineCC: car.engineCC,
    bodyType: car.bodyType,
    location: car.location,
    type: "used",
    mileage: car.mileage,
    condition: car.condition,
    negotiable: car.negotiable,
    ownership: car.ownership,
    accidentHistory: car.accidentHistory,
    registrationStatus: car.registrationStatus,
    verified: sellerVerified,
    verificationLabel: sellerVerified
      ? "Verified Seller"
      : "Seller Not Verified",
    available,
    availabilityLabel,
    sourceIsLive,
  };
}

function getWarrantyMonths(warranty?: string) {
  if (!warranty) return undefined;

  const value = warranty.toLowerCase();

  const yearMatch = value.match(/(\d+(?:\.\d+)?)\s*(?:year|yr)/);

  if (yearMatch) return Number(yearMatch[1]) * 12;

  const monthMatch = value.match(/(\d+(?:\.\d+)?)\s*month/);

  if (monthMatch) return Number(monthMatch[1]);

  return undefined;
}

function getWinner(
  cars: ComparisonCarView[],
  getValue: (car: ComparisonCarView) => number | undefined,
  direction: "low" | "high",
) {
  const validCars = cars.filter((car) => {
    const value = getValue(car);

    return value !== undefined && Number.isFinite(value);
  });

  if (!validCars.length) return "Not available";

  const values = validCars.map((car) => getValue(car)!);

  const bestValue =
    direction === "low" ? Math.min(...values) : Math.max(...values);

  return validCars
    .filter((car) => getValue(car) === bestValue)
    .map((car) => car.title)
    .join(" / ");
}

function getBestOverallValue(cars: ComparisonCarView[]) {
  if (cars.length < 2) return null;

  const criteria =
    cars[0].type === "new"
      ? [
          {
            getValue: (car: ComparisonCarView) => car.price,
            direction: "low" as const,
          },
          {
            getValue: (car: ComparisonCarView) =>
              car.modelYear ?? car.manufacturingYear,
            direction: "high" as const,
          },
          {
            getValue: (car: ComparisonCarView) =>
              getWarrantyMonths(car.warranty),
            direction: "high" as const,
          },
          {
            getValue: (car: ComparisonCarView) => (car.verified ? 1 : 0),
            direction: "high" as const,
          },
        ]
      : [
          {
            getValue: (car: ComparisonCarView) => car.price,
            direction: "low" as const,
          },
          {
            getValue: (car: ComparisonCarView) => car.mileage,
            direction: "low" as const,
          },
          {
            getValue: (car: ComparisonCarView) =>
              car.condition === "Excellent"
                ? 3
                : car.condition === "Good"
                  ? 2
                  : car.condition === "Fair"
                    ? 1
                    : undefined,
            direction: "high" as const,
          },
          {
            getValue: (car: ComparisonCarView) => car.ownership,
            direction: "low" as const,
          },
          {
            getValue: (car: ComparisonCarView) =>
              car.accidentHistory === undefined
                ? undefined
                : car.accidentHistory
                  ? 0
                  : 1,
            direction: "high" as const,
          },
        ];

  const scores = new Map<string, number>();

  cars.forEach((car) => {
    scores.set(car.key, 0);
  });

  let comparableCriteriaCount = 0;

  criteria.forEach((criterion) => {
    const values = cars.map((car) => criterion.getValue(car));

    // Compare only criteria available for every selected car.
    if (
      values.some((value) => value === undefined || !Number.isFinite(value))
    ) {
      return;
    }

    comparableCriteriaCount += 1;

    const numericValues = values as number[];

    const bestValue =
      criterion.direction === "low"
        ? Math.min(...numericValues)
        : Math.max(...numericValues);

    cars.forEach((car, index) => {
      if (numericValues[index] === bestValue) {
        scores.set(car.key, (scores.get(car.key) ?? 0) + 1);
      }
    });
  });

  if (comparableCriteriaCount === 0) return null;

  const results = cars.map((car) => ({
    car,
    score: scores.get(car.key) ?? 0,
    percentage: ((scores.get(car.key) ?? 0) / comparableCriteriaCount) * 100,
  }));

  const bestPercentage = Math.max(...results.map((item) => item.percentage));

  const winners = results.filter(
    (item) => Math.abs(item.percentage - bestPercentage) < 0.0001,
  );

  return {
    winner: winners.map((item) => item.car.title).join(" / "),
    score: Math.round(bestPercentage),
    total: 100,
    criteriaCount: comparableCriteriaCount,
  };
}

function ComparisonPage() {
  // Current account. A null customer ID represents the Guest list.
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const currentCustomerId = currentCustomer?.id ?? null;

  const allItems = useComparisonStore((state) => state.items);

  // Never display another customer's comparison items.
  // Legacy items without customerId remain in the Guest list.
  const items = useMemo(
    () =>
      allItems.filter(
        (item) => (item.customerId ?? null) === currentCustomerId,
      ),
    [allItems, currentCustomerId],
  );

  const removeFromComparison = useComparisonStore(
    (state) => state.removeFromComparison,
  );

  const clearComparison = useComparisonStore((state) => state.clearComparison);

  const liveNewCars = useNewCarStore((state) => state.cars);
  const deletedNewCars = useNewCarStore((state) => state.deletedCars);

  const liveUsedCars = useUsedCarStore((state) => state.cars);
  const deletedUsedCars = useUsedCarStore((state) => state.deletedCars);

  const dealers = useDealerAuthStore((state) => state.dealers);

  const [differencesOnly, setDifferencesOnly] = useState(false);

  const resolvedItems = useMemo(() => {
    return items.map((item): ComparisonCarView => {
      if (item.type === "new") {
        const liveCar = liveNewCars.find((car) => matchesItem(car, item));

        const deletedCar = deletedNewCars.find((car) => matchesItem(car, item));

        if (deletedCar) {
          return createUnavailableSnapshot(item, "Listing Deleted");
        }

        if (liveCar) {
          const dealerEligible = getDealerEligibility(
            liveCar.dealerId,
            dealers,
          );

          return mapNewCar(liveCar, true, dealerEligible);
        }

        const demoCar = demoNewCars.find((car) => matchesItem(car, item));

        if (demoCar) {
          return mapNewCar(
            demoCar,
            false,
            false,
            demoCar.status !== "available"
              ? "Listing Not Available"
              : undefined,
          );
        }

        return createUnavailableSnapshot(item, "Listing Not Found");
      }

      const liveCar = liveUsedCars.find((car) => matchesItem(car, item));

      const deletedCar = deletedUsedCars.find((car) => matchesItem(car, item));

      if (deletedCar) {
        return createUnavailableSnapshot(item, "Listing Deleted");
      }

      if (liveCar) {
        const dealerEligible =
          liveCar.sellerType === "dealer"
            ? getDealerEligibility(liveCar.sellerId, dealers)
            : false;

        return mapUsedCar(liveCar, true, dealerEligible);
      }

      const demoCar = demoUsedCars.find((car) => matchesItem(car, item));

      if (demoCar) {
        return mapUsedCar(demoCar, false, false);
      }

      return createUnavailableSnapshot(item, "Listing Not Found");
    });
  }, [
    items,
    liveNewCars,
    deletedNewCars,
    liveUsedCars,
    deletedUsedCars,
    dealers,
  ]);

  const availableItems = useMemo(
    () => resolvedItems.filter((item) => item.available),
    [resolvedItems],
  );

  const unavailableItems = useMemo(
    () => resolvedItems.filter((item) => !item.available),
    [resolvedItems],
  );

  const groups = useMemo(
    () => ({
      new: availableItems.filter((item) => item.type === "new"),
      used: availableItems.filter((item) => item.type === "used"),
    }),
    [availableItems],
  );

  const summaryGroups = useMemo(() => {
    const result: {
      title: string;
      cars: ComparisonCarView[];
      metrics: SummaryMetric[];
      overall: ReturnType<typeof getBestOverallValue>;
    }[] = [];

    if (groups.new.length) {
      const cars = groups.new;

      const metrics: SummaryMetric[] = [
        {
          label: "Best Price",
          winner: getWinner(cars, (car) => car.price, "low"),
          description: "Lowest listed price among selected new cars.",
          icon: Banknote,
        },
        {
          label: "Newest Model",
          winner: getWinner(
            cars,
            (car) => car.modelYear ?? car.manufacturingYear,
            "high",
          ),
          description: "Latest available model year.",
          icon: CalendarDays,
        },
        {
          label: "Best Warranty",
          winner: getWinner(
            cars,
            (car) => getWarrantyMonths(car.warranty),
            "high",
          ),
          description: "Based on warranty duration where provided.",
          icon: Award,
        },
        {
          label: "Verified Dealer",
          winner:
            cars.filter((car) => car.verified).length > 0
              ? cars
                  .filter((car) => car.verified)
                  .map((car) => car.title)
                  .join(" / ")
              : "No verified dealer",
          description: "Cars listed by eligible verified dealers.",
          icon: ShieldCheck,
        },
      ];

      result.push({
        title: "New Car Comparison",
        cars,
        metrics,
        overall: getBestOverallValue(cars),
      });
    }

    if (groups.used.length) {
      const cars = groups.used;

      const conditionRank = (car: ComparisonCarView) =>
        car.condition === "Excellent"
          ? 3
          : car.condition === "Good"
            ? 2
            : car.condition === "Fair"
              ? 1
              : undefined;

      const metrics: SummaryMetric[] = [
        {
          label: "Best Price",
          winner: getWinner(cars, (car) => car.price, "low"),
          description: "Lowest listed price among selected used cars.",
          icon: Banknote,
        },
        {
          label: "Lowest Mileage",
          winner: getWinner(cars, (car) => car.mileage, "low"),
          description: "Lowest recorded mileage.",
          icon: Gauge,
        },
        {
          label: "Best Condition",
          winner: getWinner(cars, conditionRank, "high"),
          description: "Based on the seller-reported vehicle condition.",
          icon: Award,
        },
        {
          label: "Accident-Free",
          winner: cars.some((car) => car.accidentHistory === false)
            ? cars
                .filter((car) => car.accidentHistory === false)
                .map((car) => car.title)
                .join(" / ")
            : "No confirmed accident-free listing",
          description: "Based on the available accident-history information.",
          icon: ShieldCheck,
        },
      ];

      result.push({
        title: "Used Car Comparison",
        cars,
        metrics,
        overall: getBestOverallValue(cars),
      });
    }

    return result;
  }, [groups]);

  const specifications: ComparisonSpecification[] = [
    { label: "Brand", value: (car) => car.brand || "N/A" },
    { label: "Model", value: (car) => car.model || "N/A" },
    { label: "Variant", value: (car) => car.variant || "N/A" },
    { label: "Price", value: (car) => formatPrice(car.price) },
    {
      label: "Manufacturing Year",
      value: (car) => formatValue(car.manufacturingYear),
    },
    {
      label: "Model Year",
      value: (car) =>
        car.modelYear ? formatValue(car.modelYear) : "Not applicable",
    },
    {
      label: "Registration Year",
      value: (car) =>
        car.registrationYear
          ? formatValue(car.registrationYear)
          : "Not applicable",
    },
    { label: "Fuel Type", value: (car) => car.fuel || "N/A" },
    { label: "Transmission", value: (car) => car.transmission || "N/A" },
    {
      label: "Engine Capacity",
      value: (car) => formatValue(car.engineCC, " CC"),
    },
    { label: "Body Type", value: (car) => car.bodyType || "N/A" },
    {
      label: "Mileage",
      value: (car) =>
        car.mileage !== undefined
          ? formatValue(car.mileage, " km")
          : "Not applicable",
    },
    {
      label: "Condition",
      value: (car) => car.condition || "Not applicable",
    },
    {
      label: "Ownership",
      value: (car) =>
        car.ownership !== undefined
          ? formatValue(car.ownership)
          : "Not applicable",
    },
    {
      label: "Accident History",
      value: (car) =>
        car.accidentHistory === undefined
          ? "Not applicable"
          : car.accidentHistory
            ? "Reported"
            : "No accident reported",
    },
    {
      label: "Registration Status",
      value: (car) => car.registrationStatus || "Not applicable",
    },
    {
      label: "Warranty",
      value: (car) => car.warranty || "Not applicable",
    },
    {
      label: "Stock",
      value: (car) =>
        car.type === "new" ? formatValue(car.stock) : "Not applicable",
    },
    {
      label: "Negotiable",
      value: (car) =>
        car.negotiable === undefined
          ? "Not applicable"
          : car.negotiable
            ? "Yes"
            : "No",
    },
    {
      label: "Seller / Dealer Verification",
      value: (car) => car.verificationLabel,
    },
    {
      label: "Location",
      value: (car) => (car.location ? `${car.location}, Bangladesh` : "N/A"),
    },
    {
      label: "Availability",
      value: (car) => car.availabilityLabel,
    },
    {
      label: "Car Type",
      value: (car) => (car.type === "new" ? "Brand New" : "Used"),
    },
  ];

  const comparisonGroups = useMemo(
    () =>
      [
        { title: "New Cars", cars: groups.new },
        { title: "Used Cars", cars: groups.used },
      ].filter((group) => group.cars.length > 0),
    [groups],
  );

  // Calculate differences independently within each car category.
  const getVisibleSpecifications = (cars: ComparisonCarView[]) => {
    if (!differencesOnly || cars.length < 2) {
      return specifications;
    }

    return specifications.filter((spec) => {
      const values = cars.map((car) => spec.value(car).trim());

      return new Set(values).size > 1;
    });
  };

  return (
    <main className="min-h-screen bg-[var(--background)]">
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
                Compare live vehicle information and discover the differences.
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
            <>
              {unavailableItems.length > 0 && (
                <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5">
                  <div className="flex items-start gap-3">
                    <AlertTriangle
                      size={21}
                      className="mt-0.5 shrink-0 text-amber-500"
                    />

                    <div className="min-w-0 flex-1">
                      <h2 className="font-bold text-[var(--text)]">
                        {unavailableItems.length} listing
                        {unavailableItems.length > 1 ? "s are" : " is"} no
                        longer available
                      </h2>

                      <p className="mt-1 text-sm text-[var(--muted)]">
                        These cars remain in your comparison list so you can
                        identify which listings have changed.
                      </p>

                      <div className="mt-4 space-y-2">
                        {unavailableItems.map((car) => (
                          <div
                            key={car.key}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[var(--text)]">
                                {car.title}
                              </p>

                              <p className="mt-1 text-xs text-amber-500">
                                {car.availabilityLabel}
                              </p>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                removeFromComparison(car.id, car.type)
                              }
                              className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-500/10"
                            >
                              <X size={15} />
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {summaryGroups.length > 0 && (
                <section className="mb-8">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
                      <Sparkles size={21} />
                    </div>

                    <div>
                      <h2 className="font-heading text-2xl font-bold text-[var(--text)]">
                        Smart Comparison Summary
                      </h2>

                      <p className="mt-1 text-sm text-[var(--muted)]">
                        Highlights based on currently available vehicle data.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {summaryGroups.map((group) => (
                      <div
                        key={group.title}
                        className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6"
                      >
                        <h3 className="mb-4 font-heading text-lg font-bold text-[var(--text)]">
                          {group.title}
                        </h3>

                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                          {group.metrics.map((metric) => {
                            const Icon = metric.icon;

                            return (
                              <div
                                key={metric.label}
                                className="rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] p-4"
                              >
                                <div className="flex items-center gap-2 text-[var(--accent)]">
                                  <Icon size={18} />
                                  <span className="text-xs font-bold uppercase tracking-wide">
                                    {metric.label}
                                  </span>
                                </div>

                                <p className="mt-3 break-words text-sm font-bold text-[var(--text)]">
                                  {metric.winner}
                                </p>

                                <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                                  {metric.description}
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        {group.overall && (
                          <div className="mt-4 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/5 p-4">
                            <div className="flex items-start gap-3">
                              <Trophy
                                size={21}
                                className="mt-0.5 shrink-0 text-[var(--accent)]"
                              />

                              <div>
                                <h4 className="font-bold text-[var(--text)]">
                                  Best Overall Value
                                </h4>

                                <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                                  {group.overall.winner}
                                </p>

                                <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                                  Normalized score: {group.overall.score}%.
                                  Based on up to {group.overall.criteriaCount}{" "}
                                  comparable criteria for the winning car.
                                  Missing information is excluded. Equal weight
                                  is assigned to each available criterion. This
                                  is an informational comparison, not a purchase
                                  guarantee.
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {groups.new.length > 0 && groups.used.length > 0 && (
                    <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-[var(--muted)]">
                      <Info size={15} className="mt-0.5 shrink-0" />
                      New and used cars are evaluated separately. Their summary
                      scores are not compared against each other.
                    </p>
                  )}
                </section>
              )}

              {availableItems.length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] p-5">
                    <div>
                      <h2 className="font-heading text-xl font-bold text-[var(--text)]">
                        Detailed Comparison
                      </h2>

                      <p className="mt-1 text-xs text-[var(--muted)]">
                        Showing {availableItems.length} available car
                        {availableItems.length > 1 ? "s" : ""}.
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={
                        availableItems.length < 2 ||
                        (groups.new.length < 2 && groups.used.length < 2)
                      }
                      onClick={() =>
                        setDifferencesOnly((previous) => !previous)
                      }
                      aria-pressed={differencesOnly}
                      className={`rounded-xl border px-4 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        differencesOnly
                          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "border-[var(--border)] text-[var(--text)] hover:border-[var(--accent)]"
                      }`}
                    >
                      {differencesOnly
                        ? "Show All Specifications"
                        : "Differences Only"}
                    </button>
                  </div>

                  <div className="space-y-8 p-4 md:p-5">
                    {comparisonGroups.map((group) => {
                      const visibleSpecifications = getVisibleSpecifications(
                        group.cars,
                      );

                      return (
                        <section
                          key={group.title}
                          className="overflow-hidden rounded-xl border border-[var(--border)]"
                        >
                          <div className="border-b border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3">
                            <h3 className="font-heading text-base font-bold text-[var(--text)]">
                              {group.title}
                            </h3>
                          </div>

                          <div className="overflow-x-auto">
                            <div
                              className="grid min-w-[850px]"
                              style={{
                                gridTemplateColumns: `190px repeat(${group.cars.length}, minmax(220px, 1fr))`,
                              }}
                            >
                              <div className="border-b border-r border-[var(--border)] bg-[var(--surface-secondary)] p-5">
                                <h3 className="font-heading text-lg font-bold text-[var(--text)]">
                                  Specifications
                                </h3>

                                <p className="mt-2 text-xs text-[var(--muted)]">
                                  Compare every detail
                                </p>
                              </div>

                              {group.cars.map((car) => (
                                <div
                                  key={car.key}
                                  className="relative border-b border-r border-[var(--border)] p-5"
                                >
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeFromComparison(car.id, car.type)
                                    }
                                    aria-label={`Remove ${car.title}`}
                                    className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted)] transition hover:bg-red-500/10 hover:text-red-500"
                                  >
                                    <X size={18} />
                                  </button>

                                  <div className="overflow-hidden rounded-xl bg-[var(--surface-secondary)]">
                                    {car.image ? (
                                      <img
                                        src={car.image}
                                        alt={car.title}
                                        loading="lazy"
                                        onError={(event) => {
                                          event.currentTarget.style.display =
                                            "none";
                                        }}
                                        className="h-36 w-full object-cover"
                                      />
                                    ) : (
                                      <div className="flex h-36 items-center justify-center text-[var(--muted)]">
                                        <CarFront size={40} />
                                      </div>
                                    )}
                                  </div>

                                  <span className="mt-4 inline-flex rounded-lg bg-[var(--accent)] px-2.5 py-1 text-[10px] font-bold text-[var(--accent-foreground)]">
                                    {car.type === "new"
                                      ? "NEW CAR"
                                      : "USED CAR"}
                                  </span>

                                  <h3 className="mt-2 pr-5 font-heading text-base font-bold text-[var(--text)]">
                                    {car.title}
                                  </h3>

                                  <p className="mt-2 font-heading text-lg font-extrabold text-[var(--accent)]">
                                    {formatPrice(car.price)}
                                  </p>

                                  <div className="mt-3 flex items-center gap-1.5 text-xs text-[var(--muted)]">
                                    <CheckCircle2
                                      size={14}
                                      className={
                                        car.verified
                                          ? "text-[var(--accent)]"
                                          : "text-amber-500"
                                      }
                                    />
                                    {car.verificationLabel}
                                  </div>

                                  <Link
                                    to={
                                      car.type === "new"
                                        ? `/new-cars/${car.slug}`
                                        : `/cars/${car.slug}`
                                    }
                                    className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-3 py-2.5 text-xs font-bold text-[var(--accent-foreground)] transition hover:opacity-90"
                                  >
                                    View Details
                                    <ArrowUpRight size={15} />
                                  </Link>
                                </div>
                              ))}

                              {visibleSpecifications.map((spec, index) => (
                                <div key={spec.label} className="contents">
                                  <div
                                    className={`flex items-center border-b border-r border-[var(--border)] px-5 py-4 ${
                                      index % 2 === 0
                                        ? "bg-[var(--surface-secondary)]"
                                        : ""
                                    }`}
                                  >
                                    <span className="text-sm font-semibold text-[var(--text)]">
                                      {spec.label}
                                    </span>
                                  </div>

                                  {group.cars.map((car) => (
                                    <div
                                      key={`${car.key}-${spec.label}`}
                                      className={`flex items-center border-b border-r border-[var(--border)] px-5 py-4 ${
                                        index % 2 === 0
                                          ? "bg-[var(--surface-secondary)]"
                                          : ""
                                      }`}
                                    >
                                      <span className="text-sm text-[var(--muted)]">
                                        {spec.value(car)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              ))}

                              {differencesOnly &&
                                group.cars.length > 1 &&
                                visibleSpecifications.length === 0 && (
                                  <div
                                    className="col-span-full border-b border-[var(--border)] px-5 py-8 text-center text-sm text-[var(--muted)]"
                                    style={{
                                      gridColumn: `1 / span ${group.cars.length + 1}`,
                                    }}
                                  >
                                    No differences found in the available
                                    specifications.
                                  </div>
                                )}
                            </div>
                          </div>
                        </section>
                      );
                    })}
                  </div>

                  {differencesOnly &&
                    groups.new.length < 2 &&
                    groups.used.length < 2 && (
                      <p className="px-5 pb-4 text-xs text-[var(--muted)]">
                        Select at least two cars of the same type to compare
                        their differences.
                      </p>
                    )}

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] p-5">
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

              {availableItems.length === 0 && (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
                  <AlertTriangle size={35} className="mx-auto text-amber-500" />

                  <h2 className="mt-4 font-heading text-xl font-bold text-[var(--text)]">
                    No Available Cars to Compare
                  </h2>

                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
                    All selected listings are currently unavailable. Remove them
                    or explore the marketplace to add available cars.
                  </p>
                </div>
              )}

              {items.length < 3 && (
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
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default ComparisonPage;
