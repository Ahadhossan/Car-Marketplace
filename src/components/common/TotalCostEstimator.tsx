import { useMemo, useState } from "react";
import {
  Calculator,
  RotateCcw,
  Wallet,
  Receipt,
  ShieldCheck,
  ClipboardCheck,
  Plus,
} from "lucide-react";

interface TotalCostEstimatorProps {
  carPrice?: number;
  className?: string;
}

function formatBDT(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

function TotalCostEstimator({
  carPrice = 3000000,
  className = "",
}: TotalCostEstimatorProps) {
  const initialPrice =
    Number.isFinite(carPrice) && carPrice > 0 ? carPrice : 3000000;

  const [vehiclePrice, setVehiclePrice] = useState(String(initialPrice));
  const [registrationCost, setRegistrationCost] = useState("50000");
  const [insuranceCost, setInsuranceCost] = useState("25000");
  const [inspectionCost, setInspectionCost] = useState("5000");
  const [additionalCost, setAdditionalCost] = useState("0");

  const [errors, setErrors] = useState<string[]>([]);

  const values = {
    vehiclePrice,
    registrationCost,
    insuranceCost,
    inspectionCost,
    additionalCost,
  };

  const parsed = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, Number(value)]),
  ) as Record<keyof typeof values, number>;

  const invalidFields = Object.entries(parsed)
    .filter(([, value]) => !Number.isFinite(value) || value < 0)
    .map(([key]) => key);

  const isValid = invalidFields.length === 0 && parsed.vehiclePrice > 0;

  const totals = useMemo(() => {
    const vehicle = Number(vehiclePrice);
    const registration = Number(registrationCost);
    const insurance = Number(insuranceCost);
    const inspection = Number(inspectionCost);
    const additional = Number(additionalCost);

    const inputs = [vehicle, registration, insurance, inspection, additional];

    if (
      inputs.some((value) => !Number.isFinite(value) || value < 0) ||
      vehicle <= 0
    ) {
      return null;
    }

    const extras = registration + insurance + inspection + additional;

    return {
      vehicle,
      registration,
      insurance,
      inspection,
      additional,
      extras,
      total: vehicle + extras,
    };
  }, [
    vehiclePrice,
    registrationCost,
    insuranceCost,
    inspectionCost,
    additionalCost,
  ]);

  const handleReset = () => {
    setVehiclePrice(String(initialPrice));
    setRegistrationCost("50000");
    setInsuranceCost("25000");
    setInspectionCost("5000");
    setAdditionalCost("0");
    setErrors([]);
  };

  const handleNumberChange = (
    setter: (value: string) => void,
    value: string,
  ) => {
    setter(value);
    setErrors([]);
  };

  const fields = [
    {
      label: "Car Purchase Price",
      value: vehiclePrice,
      setter: setVehiclePrice,
      icon: Wallet,
      required: true,
    },
    {
      label: "Registration & Ownership Transfer",
      value: registrationCost,
      setter: setRegistrationCost,
      icon: Receipt,
    },
    {
      label: "Insurance Cost",
      value: insuranceCost,
      setter: setInsuranceCost,
      icon: ShieldCheck,
    },
    {
      label: "Vehicle Inspection Cost",
      value: inspectionCost,
      setter: setInspectionCost,
      icon: ClipboardCheck,
    },
    {
      label: "Other Additional Costs",
      value: additionalCost,
      setter: setAdditionalCost,
      icon: Plus,
    },
  ];

  return (
    <section
      className={`rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-7 ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
              <Calculator size={23} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-[var(--text)]">
                Total Cost Estimator
              </h2>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Estimate your total car purchasing cost.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--text)] transition hover:border-[var(--accent)]"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const Icon = field.icon;
          const invalid = invalidFields.includes(
            Object.entries(values).find(
              ([, value]) => value === field.value,
            )?.[0] || "",
          );

          return (
            <div key={field.label}>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <Icon size={16} className="text-[var(--accent)]" />
                {field.label}
                {field.required && <span className="text-red-500">*</span>}
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-[var(--muted)]">
                  ৳
                </span>

                <input
                  type="number"
                  min="0"
                  step="1"
                  value={field.value}
                  onChange={(event) =>
                    handleNumberChange(field.setter, event.target.value)
                  }
                  className={`w-full rounded-xl border bg-[var(--surface-secondary)] py-3 pl-9 pr-4 text-sm text-[var(--text)] outline-none transition focus:border-[var(--accent)] ${
                    invalid ? "border-red-500" : "border-[var(--border)]"
                  }`}
                  placeholder="Enter amount"
                />
              </div>
            </div>
          );
        })}
      </div>

      {!isValid && (
        <p className="mt-4 text-sm text-red-500">
          Enter a valid car price and non-negative costs.
        </p>
      )}

      {totals && (
        <div className="mt-7 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[var(--muted)]">
                Total Estimated Cost
              </p>
              <p className="mt-2 text-3xl font-bold text-[var(--accent)]">
                {formatBDT(totals.total)}
              </p>
            </div>

            <Wallet size={30} className="text-[var(--accent)]" />
          </div>

          <div className="mt-5 space-y-3 border-t border-[var(--border)] pt-4">
            {[
              ["Car Purchase Price", totals.vehicle],
              ["Registration & Transfer", totals.registration],
              ["Insurance", totals.insurance],
              ["Inspection", totals.inspection],
              ["Other Costs", totals.additional],
            ].map(([label, amount]) => (
              <div
                key={String(label)}
                className="flex justify-between gap-3 text-sm"
              >
                <span className="text-[var(--muted)]">{label}</span>
                <span className="font-semibold text-[var(--text)]">
                  {formatBDT(Number(amount))}
                </span>
              </div>
            ))}

            <div className="flex justify-between gap-3 border-t border-[var(--border)] pt-3 text-sm">
              <span className="font-bold text-[var(--text)]">
                Additional Costs
              </span>
              <span className="font-bold text-[var(--text)]">
                {formatBDT(totals.extras)}
              </span>
            </div>
          </div>
        </div>
      )}

      <p className="mt-5 rounded-xl bg-[var(--surface-secondary)] p-4 text-xs leading-6 text-[var(--muted)]">
        Disclaimer: This calculator provides an illustrative estimate only.
        Actual registration, ownership transfer, insurance, inspection and other
        fees may vary depending on vehicle specifications, applicable BRTA
        charges, insurer and service provider. Confirm all costs with the
        relevant authorities and providers before purchasing.
      </p>
    </section>
  );
}

export default TotalCostEstimator;
