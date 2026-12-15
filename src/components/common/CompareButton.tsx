import { ArrowLeftRight } from "lucide-react";
import { toast } from "react-hot-toast";

import { useComparisonStore } from "../../store/comparisonStore";
import type { ComparisonItem } from "../../types/comparison";

interface CompareButtonProps {
  item: ComparisonItem;
  className?: string;
}

function CompareButton({ item, className = "" }: CompareButtonProps) {
  const addToComparison = useComparisonStore((state) => state.addToComparison);

  const removeFromComparison = useComparisonStore(
    (state) => state.removeFromComparison,
  );

  const isInComparison = useComparisonStore((state) =>
    state.isInComparison(item.carId, item.type),
  );

  const handleCompare = () => {
    if (isInComparison) {
      removeFromComparison(item.carId, item.type);
      toast.success("Removed from comparison");
      return;
    }

    const added = addToComparison(item);

    if (added) {
      toast.success("Added to comparison");
      return;
    }

    // The store returns false for either a duplicate or the 3-car limit.
    const alreadyAdded = useComparisonStore
      .getState()
      .isInComparison(item.carId, item.type);

    if (alreadyAdded) {
      toast("This car is already in comparison");
      return;
    }

    toast.error("You can compare up to 3 cars only");
  };

  return (
    <button
      type="button"
      onClick={handleCompare}
      aria-label={
        isInComparison ? "Remove from comparison" : "Add to comparison"
      }
      aria-pressed={isInComparison}
      className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
        isInComparison
          ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
          : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
      } ${className}`}
    >
      <ArrowLeftRight size={17} />
      {isInComparison ? "Added to Compare" : "Compare"}
    </button>
  );
}

export default CompareButton;
