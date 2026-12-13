import { useEffect, useMemo, useState } from "react";
import { Calculator, RotateCcw, Wallet } from "lucide-react";

interface EMICalculatorProps {
  carPrice?: number;
  className?: string;
}

const DEFAULT_CAR_PRICE = 3000000;

const formatBDT = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

const EMICalculator = ({
  carPrice = DEFAULT_CAR_PRICE,
  className = "",
}: EMICalculatorProps) => {
  const [vehiclePrice, setVehiclePrice] = useState(
    Number.isFinite(carPrice) && carPrice > 0 ? carPrice : DEFAULT_CAR_PRICE,
  );
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(10);
  const [loanTenure, setLoanTenure] = useState(5);

  useEffect(() => {
    if (Number.isFinite(carPrice) && carPrice > 0) {
      setVehiclePrice(carPrice);
    }
  }, [carPrice]);

  const calculations = useMemo(() => {
    const price = Math.max(0, vehiclePrice);
    const downPayment = price * (downPaymentPercent / 100);
    const loanAmount = Math.max(0, price - downPayment);

    const monthlyInterestRate = interestRate / 100 / 12;
    const totalMonths = loanTenure * 12;

    let monthlyEMI = 0;

    if (totalMonths > 0) {
      if (monthlyInterestRate === 0) {
        monthlyEMI = loanAmount / totalMonths;
      } else {
        const rateFactor = Math.pow(1 + monthlyInterestRate, totalMonths);

        monthlyEMI =
          (loanAmount * monthlyInterestRate * rateFactor) / (rateFactor - 1);
      }
    }

    const totalRepayment = monthlyEMI * totalMonths;
    const totalInterest = Math.max(0, totalRepayment - loanAmount);

    return {
      downPayment,
      loanAmount,
      monthlyEMI,
      totalRepayment,
      totalInterest,
      totalMonths,
    };
  }, [vehiclePrice, downPaymentPercent, interestRate, loanTenure]);

  const handleReset = () => {
    setVehiclePrice(
      Number.isFinite(carPrice) && carPrice > 0 ? carPrice : DEFAULT_CAR_PRICE,
    );
    setDownPaymentPercent(20);
    setInterestRate(10);
    setLoanTenure(5);
  };

  const isValid =
    Number.isFinite(vehiclePrice) &&
    vehiclePrice > 0 &&
    Number.isFinite(downPaymentPercent) &&
    downPaymentPercent >= 0 &&
    downPaymentPercent <= 90 &&
    Number.isFinite(interestRate) &&
    interestRate >= 0 &&
    interestRate <= 50 &&
    Number.isFinite(loanTenure) &&
    loanTenure >= 1 &&
    loanTenure <= 10;

  return (
    <section
      className={`rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm sm:p-6 ${className}`}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--foreground)]">
            <Calculator size={22} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-[var(--foreground)]">
              EMI Calculator
            </h2>
            <p className="text-sm text-[var(--muted-foreground)]">
              Estimate your monthly car loan payment
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm font-medium text-[var(--foreground)] transition hover:bg-[var(--muted)]"
        >
          <RotateCcw size={15} />
          Reset
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Loan Inputs */}
        <div className="space-y-5">
          <div>
            <label
              htmlFor="emi-vehicle-price"
              className="mb-2 block text-sm font-semibold text-[var(--foreground)]"
            >
              Vehicle Price (BDT)
            </label>

            <input
              id="emi-vehicle-price"
              type="number"
              min="1"
              step="10000"
              value={vehiclePrice}
              onChange={(event) => setVehiclePrice(Number(event.target.value))}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-[var(--foreground)] outline-none transition focus:border-[var(--accent)]"
              placeholder="Enter vehicle price"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="emi-down-payment"
                className="text-sm font-semibold text-[var(--foreground)]"
              >
                Down Payment
              </label>

              <span className="text-sm font-bold text-[var(--foreground)]">
                {downPaymentPercent}%
              </span>
            </div>

            <input
              id="emi-down-payment"
              type="range"
              min="0"
              max="90"
              step="5"
              value={downPaymentPercent}
              onChange={(event) =>
                setDownPaymentPercent(Number(event.target.value))
              }
              className="w-full cursor-pointer accent-[var(--accent)]"
            />

            <div className="mt-2 flex justify-between text-xs text-[var(--muted-foreground)]">
              <span>0%</span>
              <span>90%</span>
            </div>

            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Down Payment Amount:{" "}
              <strong className="text-[var(--foreground)]">
                {formatBDT(calculations.downPayment)}
              </strong>
            </p>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="emi-interest"
                className="text-sm font-semibold text-[var(--foreground)]"
              >
                Annual Interest Rate
              </label>

              <span className="text-sm font-bold text-[var(--foreground)]">
                {interestRate}%
              </span>
            </div>

            <input
              id="emi-interest"
              type="range"
              min="0"
              max="30"
              step="0.5"
              value={interestRate}
              onChange={(event) => setInterestRate(Number(event.target.value))}
              className="w-full cursor-pointer accent-[var(--accent)]"
            />

            <div className="mt-2 flex justify-between text-xs text-[var(--muted-foreground)]">
              <span>0%</span>
              <span>30%</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="emi-tenure"
              className="mb-2 block text-sm font-semibold text-[var(--foreground)]"
            >
              Loan Tenure
            </label>

            <select
              id="emi-tenure"
              value={loanTenure}
              onChange={(event) => setLoanTenure(Number(event.target.value))}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-[var(--foreground)] outline-none focus:border-[var(--accent)]"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((year) => (
                <option key={year} value={year}>
                  {year} {year === 1 ? "Year" : "Years"}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* EMI Results */}
        <div className="flex flex-col rounded-2xl bg-[var(--background)] p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-[var(--muted-foreground)]">
            <Wallet size={18} />
            Your Estimated Loan Summary
          </div>

          {!isValid ? (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-red-500/30 p-5 text-center text-sm text-red-500">
              Please enter valid vehicle price and loan details.
            </div>
          ) : (
            <>
              <div className="mb-5 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-5">
                <p className="mb-2 text-sm text-[var(--muted-foreground)]">
                  Estimated Monthly EMI
                </p>

                <h3 className="text-3xl font-extrabold text-[var(--foreground)] sm:text-4xl">
                  {formatBDT(calculations.monthlyEMI)}
                </h3>

                <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                  For {calculations.totalMonths} monthly installments
                </p>
              </div>

              <div className="space-y-4">
                {[
                  {
                    label: "Vehicle Price",
                    value: vehiclePrice,
                  },
                  {
                    label: "Down Payment",
                    value: calculations.downPayment,
                  },
                  {
                    label: "Loan Amount",
                    value: calculations.loanAmount,
                  },
                  {
                    label: "Total Interest",
                    value: calculations.totalInterest,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="text-[var(--muted-foreground)]">
                      {item.label}
                    </span>

                    <span className="font-semibold text-[var(--foreground)]">
                      {formatBDT(item.value)}
                    </span>
                  </div>
                ))}

                <div className="border-t border-[var(--border)] pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-[var(--foreground)]">
                      Total Repayment
                    </span>

                    <span className="text-lg font-extrabold text-[var(--foreground)]">
                      {formatBDT(calculations.totalRepayment)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <p className="mt-6 rounded-xl border border-[var(--border)] p-3 text-xs leading-relaxed text-[var(--muted-foreground)]">
        <strong className="text-[var(--foreground)]">Disclaimer:</strong> This
        EMI calculation is an estimate based on the entered interest rate and
        loan tenure. Actual loan terms, processing fees, insurance, taxes and
        eligibility depend on the bank or financial institution. AutoNest does
        not guarantee loan approval or financing rates.
      </p>
    </section>
  );
};

export default EMICalculator;
