import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";

function CarSearch() {
  const navigate = useNavigate();

  const [brand, setBrand] = useState("");
  const [location, setLocation] = useState("");
  const [budget, setBudget] = useState("");

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const params = new URLSearchParams();

    if (brand) params.set("brand", brand);
    if (location) params.set("location", location);
    if (budget) params.set("budget", budget);

    navigate(`/cars?${params.toString()}`);
  };

  const selectClass =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3.5 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]";

  return (
    <section className="relative z-10 -mt-10 px-5 lg:px-8">
      <div className="mx-auto max-w-6xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl md:p-7">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-extrabold text-[var(--text)]">
              Find Your Perfect Car
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Search vehicles based on your preferences.
            </p>
          </div>

          <SlidersHorizontal size={22} className="text-[var(--accent)]" />
        </div>

        <form
          onSubmit={handleSearch}
          className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label
              htmlFor="car-brand"
              className="mb-2 block text-xs font-semibold text-[var(--muted)]"
            >
              Select Brand
            </label>

            <select
              id="car-brand"
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              className={selectClass}
            >
              <option value="">All Brands</option>
              {[
                "Toyota",
                "Honda",
                "BMW",
                "Mercedes-Benz",
                "Nissan",
                "Hyundai",
                "Mitsubishi",
              ].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="car-location"
              className="mb-2 block text-xs font-semibold text-[var(--muted)]"
            >
              Location
            </label>

            <select
              id="car-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className={selectClass}
            >
              <option value="">All Locations</option>
              {["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"].map(
                (item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ),
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="car-budget"
              className="mb-2 block text-xs font-semibold text-[var(--muted)]"
            >
              Price Range
            </label>

            <select
              id="car-budget"
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              className={selectClass}
            >
              <option value="">Any Budget</option>
              <option value="0-1500000">Under ৳15 Lac</option>
              <option value="1500000-3000000">৳15–30 Lac</option>
              <option value="3000000-5000000">৳30–50 Lac</option>
              <option value="5000000-10000000">৳50 Lac–1 Crore</option>
              <option value="10000000-999999999">Above ৳1 Crore</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-85"
            >
              <Search size={18} />
              Search Cars
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default CarSearch;
