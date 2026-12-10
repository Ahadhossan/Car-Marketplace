import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  CarFront,
  MapPin,
  Tag,
  Banknote,
  RotateCcw,
  Building2,
  LocateFixed,
} from "lucide-react";

import { newCars } from "../../../data/newCars";
import { usedCars } from "../../../data/usedCars";
import { useNewCarStore } from "../../../store/newCarStore";
import { useUsedCarStore } from "../../../store/usedCarStore";

import type { NewCar } from "../../../types/newCar";
import type { UsedCar } from "../../../types/usedCar";

type CarType = "used" | "new";
type MarketplaceCar = NewCar | UsedCar;

const budgetOptions = [
  { label: "Under ৳15 Lac", min: "0", max: "1500000" },
  { label: "৳15–30 Lac", min: "1500000", max: "3000000" },
  { label: "৳30–50 Lac", min: "3000000", max: "5000000" },
  { label: "৳50 Lac–1 Crore", min: "5000000", max: "10000000" },
  { label: "Above ৳1 Crore", min: "10000000", max: "999999999" },
];

function getCarDistrict(car: MarketplaceCar): string {
  return car.locationDetails?.district || car.location;
}

function getCarCity(car: MarketplaceCar): string {
  return (
    car.locationDetails?.city || car.locationDetails?.district || car.location
  );
}

function getCarArea(car: MarketplaceCar): string {
  return car.locationDetails?.area || "";
}

function CarSearch() {
  const navigate = useNavigate();

  const newStoreCars = useNewCarStore((state) => state.cars);
  const customerCars = useUsedCarStore((state) => state.cars);

  const [carType, setCarType] = useState<CarType>("used");
  const [keyword, setKeyword] = useState("");
  const [brand, setBrand] = useState("");
  const [district, setDistrict] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [budget, setBudget] = useState("");

  // Combine demo and dealer-added new cars.
  const availableNewCars = useMemo(() => {
    const carMap = new Map<string, NewCar>();

    newCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    newStoreCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    return Array.from(carMap.values()).filter(
      (car) => car.status === "available" && car.stock > 0,
    );
  }, [newStoreCars]);

  // Combine demo and customer-added used cars.
  const availableUsedCars = useMemo(() => {
    const carMap = new Map<string, UsedCar>();

    usedCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    customerCars.forEach((car) => {
      carMap.set(car.slug, car);
    });

    return Array.from(carMap.values()).filter(
      (car) => car.status === "available",
    );
  }, [customerCars]);

  // Active marketplace inventory.
  const availableCars = useMemo<MarketplaceCar[]>(
    () => (carType === "new" ? availableNewCars : availableUsedCars),
    [carType, availableNewCars, availableUsedCars],
  );

  // Dynamic brand options.
  const brands = useMemo(
    () =>
      [...new Set(availableCars.map((car) => car.brand))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [availableCars],
  );

  // Dynamic district options.
  const districts = useMemo(
    () =>
      [...new Set(availableCars.map(getCarDistrict))]
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    [availableCars],
  );

  // City options depend on selected district.
  const cities = useMemo(() => {
    if (!district) return [];

    return [
      ...new Set(
        availableCars
          .filter((car) => getCarDistrict(car) === district)
          .map(getCarCity),
      ),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [availableCars, district]);

  // Area options depend on selected district and city.
  const areas = useMemo(() => {
    if (!district || !city) return [];

    return [
      ...new Set(
        availableCars
          .filter(
            (car) =>
              getCarDistrict(car) === district && getCarCity(car) === city,
          )
          .map(getCarArea),
      ),
    ]
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));
  }, [availableCars, district, city]);

  // Submit marketplace search with URL query parameters.
  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams();

    if (keyword.trim()) {
      params.set("search", keyword.trim());
    }

    if (brand) {
      params.set("brand", brand);
    }

    if (district) {
      params.set("district", district);

      // Backward compatibility with the existing NewCarsPage location filter.
      if (carType === "new") {
        params.set("location", district);
      }
    }

    if (city) {
      params.set("city", city);
    }

    if (area) {
      params.set("area", area);
    }

    if (budget) {
      const selectedBudget = budgetOptions.find(
        (option) => `${option.min}-${option.max}` === budget,
      );

      if (selectedBudget) {
        params.set("minPrice", selectedBudget.min);
        params.set("maxPrice", selectedBudget.max);
      }
    }

    const destination = carType === "new" ? "/new-cars" : "/cars";

    const queryString = params.toString();

    navigate(queryString ? `${destination}?${queryString}` : destination);
  };

  const clearFilters = () => {
    setKeyword("");
    setBrand("");
    setDistrict("");
    setCity("");
    setArea("");
    setBudget("");
  };

  const handleCarTypeChange = (type: CarType) => {
    setCarType(type);
    clearFilters();
  };

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setCity("");
    setArea("");
  };

  const handleCityChange = (value: string) => {
    setCity(value);
    setArea("");
  };

  const selectClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--text)] outline-none transition hover:border-[var(--accent)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/10 disabled:cursor-not-allowed disabled:opacity-50";

  const inputClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--muted)] hover:border-[var(--accent)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/10";

  const hasFilters = Boolean(
    keyword.trim() || brand || district || city || area || budget,
  );

  return (
    <section className="relative z-10 -mt-10 px-5 lg:px-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 p-5 pb-0 sm:flex-row sm:items-center md:px-7 md:pt-7">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)]/10 text-[var(--accent)]">
                <CarFront size={20} />
              </span>

              <span className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--accent)]">
                AutoNest Marketplace
              </span>
            </div>

            <h2 className="mt-3 font-heading text-xl font-extrabold text-[var(--text)] md:text-2xl">
              Find Your Perfect Car
            </h2>

            <p className="mt-1 text-xs leading-6 text-[var(--muted)] sm:text-sm">
              Discover new and pre-owned vehicles across Bangladesh.
            </p>
          </div>

          <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)]/10 text-[var(--accent)] sm:flex">
            <SlidersHorizontal size={23} />
          </div>
        </div>

        {/* Car Type Selector */}
        <div className="px-5 pt-6 md:px-7">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleCarTypeChange("used")}
              aria-pressed={carType === "used"}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-bold transition ${
                carType === "used"
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-md shadow-[var(--accent)]/10"
                  : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
              }`}
            >
              <CarFront size={18} />
              Used Cars
            </button>

            <button
              type="button"
              onClick={() => handleCarTypeChange("new")}
              aria-pressed={carType === "new"}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-bold transition ${
                carType === "new"
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)] shadow-md shadow-[var(--accent)]/10"
                  : "border-[var(--border)] bg-[var(--background)] text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--text)]"
              }`}
            >
              <CarFront size={18} />
              New Cars
            </button>
          </div>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="p-5 md:p-7">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Keyword */}
            <div className="sm:col-span-2">
              <label
                htmlFor="car-keyword"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
              >
                <Search size={15} className="text-[var(--accent)]" />
                Search Cars
              </label>

              <input
                id="car-keyword"
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Search by brand, model or keyword..."
                className={inputClass}
              />
            </div>

            {/* Brand */}
            <div>
              <label
                htmlFor="car-brand"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
              >
                <Tag size={15} className="text-[var(--accent)]" />
                Select Brand
              </label>

              <select
                id="car-brand"
                value={brand}
                onChange={(event) => setBrand(event.target.value)}
                className={selectClass}
              >
                <option value="">All Brands</option>

                {brands.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* District */}
            <div>
              <label
                htmlFor="car-district"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
              >
                <MapPin size={15} className="text-[var(--accent)]" />
                District
              </label>

              <select
                id="car-district"
                value={district}
                onChange={(event) => handleDistrictChange(event.target.value)}
                className={selectClass}
              >
                <option value="">All Districts</option>

                {districts.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* City */}
            <div>
              <label
                htmlFor="car-city"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
              >
                <Building2 size={15} className="text-[var(--accent)]" />
                City
              </label>

              <select
                id="car-city"
                value={city}
                onChange={(event) => handleCityChange(event.target.value)}
                disabled={!district || cities.length === 0}
                className={selectClass}
              >
                <option value="">All Cities</option>

                {cities.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Area */}
            <div>
              <label
                htmlFor="car-area"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
              >
                <LocateFixed size={15} className="text-[var(--accent)]" />
                Area
              </label>

              <select
                id="car-area"
                value={area}
                onChange={(event) => setArea(event.target.value)}
                disabled={!city || areas.length === 0}
                className={selectClass}
              >
                <option value="">All Areas</option>

                {areas.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Budget */}
            <div>
              <label
                htmlFor="car-budget"
                className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text)]"
              >
                <Banknote size={15} className="text-[var(--accent)]" />
                Price Range
              </label>

              <select
                id="car-budget"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                className={selectClass}
              >
                <option value="">Any Budget</option>

                {budgetOptions.map((option) => (
                  <option
                    key={option.label}
                    value={`${option.min}-${option.max}`}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Button */}
            <div className="flex items-end">
              <button
                type="submit"
                className="group flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-[var(--accent-foreground)] shadow-lg shadow-[var(--accent)]/10 transition hover:-translate-y-0.5 hover:opacity-90 hover:shadow-xl active:translate-y-0"
              >
                <Search
                  size={18}
                  className="transition-transform group-hover:scale-110"
                />
                Search {carType === "new" ? "New" : "Used"} Cars
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
            <p className="text-xs text-[var(--muted)]">
              Searching in{" "}
              <span className="font-bold text-[var(--text)]">
                {carType === "new"
                  ? "New Cars Marketplace"
                  : "Used Cars Marketplace"}
              </span>
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--muted)] transition hover:bg-[var(--background)] hover:text-[var(--accent)]"
              >
                <RotateCcw size={14} />
                Clear Filters
              </button>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

export default CarSearch;
