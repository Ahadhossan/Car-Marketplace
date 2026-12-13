import { useMemo, useState } from "react";
import { Calculator, TrendingDown, AlertCircle, RotateCcw } from "lucide-react";

type CarCondition = "excellent" | "good" | "fair" | "poor";

const CONDITION_FACTORS: Record<CarCondition, number> = {
  excellent: 1,
  good: 0.92,
  fair: 0.82,
  poor: 0.68,
};

const formatBDT = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

function PriceEstimator() {
  const [originalPrice, setOriginalPrice] = useState("3000000");
  const [manufacturingYear, setManufacturingYear] = useState(
    String(new Date().getFullYear() - 5),
  );
  const [mileage, setMileage] = useState("50000");
  const [condition, setCondition] = useState<CarCondition>("good");
  const [accidentHistory, setAccidentHistory] = useState("no");
  const [ownership, setOwnership] = useState("1");
  const [estimated, setEstimated] = useState(false);

  const currentYear = new Date().getFullYear();

  const result = useMemo(() => {
    const price = Number(originalPrice);
    const year = Number(manufacturingYear);
    const km = Number(mileage);
    const owners = Number(ownership);

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(year) ||
      !Number.isFinite(km) ||
      !Number.isFinite(owners) ||
      price <= 0 ||
      year < 1980 ||
      year > currentYear ||
      km < 0 ||
      owners < 1
    ) {
      return null;
    }

    const age = currentYear - year;

    // Illustrative depreciation model, not live market pricing.
    const ageFactor = Math.max(0.2, Math.pow(0.88, age));
    const mileageFactor = Math.max(
      0.65,
      Math.min(1, 1 - Math.max(0, km - age * 10000) / 250000),
    );
    const conditionFactor = CONDITION_FACTORS[condition];
    const accidentFactor = accidentHistory === "yes" ? 0.85 : 1;
    const ownershipFactor =
      owners >= 4 ? 0.9 : owners === 3 ? 0.94 : owners === 2 ? 0.97 : 1;

    const estimatedValue =
      price *
      ageFactor *
      mileageFactor *
      conditionFactor *
      accidentFactor *
      ownershipFactor;

    return {
      low: estimatedValue * 0.9,
      high: estimatedValue * 1.1,
      midpoint: estimatedValue,
    };
  }, [
    originalPrice,
    manufacturingYear,
    mileage,
    condition,
    accidentHistory,
    ownership,
    currentYear,
  ]);

  const handleEstimate = () => {
    if (!result) return;
    setEstimated(true);
  };

  const handleReset = () => {
    setOriginalPrice("3000000");
    setManufacturingYear(String(currentYear - 5));
    setMileage("50000");
    setCondition("good");
    setAccidentHistory("no");
    setOwnership("1");
    setEstimated(false);
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-secondary)] px-4 py-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)]";

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
            <Calculator size={23} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[var(--text)]">
              Used Car Price Estimator
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Estimate a possible resale price range.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--muted)] transition hover:text-[var(--text)]"
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="text-sm font-semibold text-[var(--text)]">
            Original Purchase Price (BDT)
          </label>
          <input
            type="number"
            min="1"
            value={originalPrice}
            onChange={(event) => {
              setOriginalPrice(event.target.value);
              setEstimated(false);
            }}
            className={inputClass}
            placeholder="e.g. 3000000"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-[var(--text)]">
            Manufacturing Year
          </label>
          <input
            type="number"
            min="1980"
            max={currentYear}
            value={manufacturingYear}
            onChange={(event) => {
              setManufacturingYear(event.target.value);
              setEstimated(false);
            }}
            className={inputClass}
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-[var(--text)]">
            Mileage (KM)
          </label>
          <input
            type="number"
            min="0"
            value={mileage}
            onChange={(event) => {
              setMileage(event.target.value);
              setEstimated(false);
            }}
            className={inputClass}
            placeholder="e.g. 50000"
          />
        </div>

        <div>
          <label className="text-sm font-semibold text-[var(--text)]">
            Overall Condition
          </label>
          <select
            value={condition}
            onChange={(event) => {
              setCondition(event.target.value as CarCondition);
              setEstimated(false);
            }}
            className={inputClass}
          >
            <option value="excellent">Excellent</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="poor">Needs Repair</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold text-[var(--text)]">
            Accident History
          </label>
          <select
            value={accidentHistory}
            onChange={(event) => {
              setAccidentHistory(event.target.value);
              setEstimated(false);
            }}
            className={inputClass}
          >
            <option value="no">No Known Accident</option>
            <option value="yes">Accident History</option>
          </select>
        </div>

        <div>
          <label className="text-sm font-semibold text-[var(--text)]">
            Previous Owners
          </label>
          <select
            value={ownership}
            onChange={(event) => {
              setOwnership(event.target.value);
              setEstimated(false);
            }}
            className={inputClass}
          >
            <option value="1">1 Owner</option>
            <option value="2">2 Owners</option>
            <option value="3">3 Owners</option>
            <option value="4">4 or More Owners</option>
          </select>
        </div>
      </div>

      <button
        type="button"
        onClick={handleEstimate}
        disabled={!result}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3.5 text-sm font-bold text-[var(--accent-foreground)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Calculator size={18} />
        Calculate Estimated Price
      </button>

      {!result && (
        <p className="mt-3 flex items-center gap-2 text-sm text-red-500">
          <AlertCircle size={16} />
          Please enter valid price, year, mileage and ownership details.
        </p>
      )}

      {estimated && result && (
        <div className="mt-6 rounded-2xl border border-[var(--accent)] bg-[var(--surface-secondary)] p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--muted)]">
            <TrendingDown size={17} />
            Estimated Resale Price Range
          </div>

          <p className="mt-3 text-2xl font-bold text-[var(--text)] sm:text-3xl">
            {formatBDT(result.low)} – {formatBDT(result.high)}
          </p>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Indicative midpoint: {formatBDT(result.midpoint)}
          </p>
        </div>
      )}

      <div className="mt-5 flex items-start gap-2 rounded-xl bg-[var(--surface-secondary)] p-4 text-xs leading-5 text-[var(--muted)]">
        <AlertCircle size={16} className="mt-0.5 shrink-0" />
        <p>
          This is an illustrative depreciation-based estimate, not a verified
          Bangladesh market valuation. Actual resale prices depend on brand,
          model, variant, import status, service records, documentation,
          location and current market demand. Inspect the vehicle and compare
          similar listings before deciding on a price.
        </p>
      </div>
    </section>
  );
}

export default PriceEstimator;
