import { ArrowLeftRight, CarFront, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useComparisonStore } from "../../../store/comparisonStore";

function FloatingCompareBar() {
  const navigate = useNavigate();

  const items = useComparisonStore((state) => state.items);
  const removeFromComparison = useComparisonStore(
    (state) => state.removeFromComparison,
  );

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-2xl">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
            <ArrowLeftRight size={21} />
          </div>

          <div className="min-w-0">
            <p className="font-semibold text-[var(--text)]">
              Compare Cars ({items.length}/3)
            </p>
            <p className="text-xs text-[var(--muted)]">
              Select up to 3 cars to compare
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {items.map((item) => (
            <div
              key={`${item.type}-${item.carId}`}
              className="flex max-w-[150px] items-center gap-2 rounded-lg border border-[var(--border)] px-2 py-2"
            >
              <CarFront size={15} className="shrink-0 text-[var(--muted)]" />
              <span className="truncate text-xs text-[var(--text)]">
                {item.brand} {item.model}
              </span>
              <button
                type="button"
                onClick={() => removeFromComparison(item.carId, item.type)}
                aria-label={`Remove ${item.carTitle}`}
                className="shrink-0 text-[var(--muted)] transition hover:text-red-500"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate("/compare")}
          className="flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[var(--accent-foreground)] transition hover:opacity-90"
        >
          Compare Now
          <ArrowLeftRight size={16} />
        </button>
      </div>
    </div>
  );
}

export default FloatingCompareBar;
