import { ArrowLeftRight } from "lucide-react";
import { toast } from "react-hot-toast";

import { useComparisonStore } from "../../store/comparisonStore";
import type {
  ComparisonCategory,
  ComparisonItem,
} from "../../types/comparison";

interface CompareButtonProps {
  item: ComparisonItem;
  className?: string;
}

function getItemCategory(item: ComparisonItem): ComparisonCategory {
  if (item.category) {
    return item.category;
  }

  switch (item.type) {
    case "new":
    case "used":
      return "car";

    case "new-motorcycle":
    case "used-motorcycle":
      return "motorcycle";

    case "new-bicycle":
    case "used-bicycle":
      return "bicycle";

    case "part":
      return "part";

    case "service":
      return "service";

    default:
      return "car";
  }
}

function getItemId(item: ComparisonItem): string {
  if (item.itemId) return item.itemId;

  switch (item.type) {
    case "new":
    case "used":
      return item.carId ?? "";

    case "new-motorcycle":
    case "used-motorcycle":
      return item.motorcycleId ?? "";

    case "new-bicycle":
    case "used-bicycle":
      return item.bicycleId ?? "";

    case "part":
      return item.partId ?? "";

    case "service":
      return item.serviceId ?? "";

    default:
      return "";
  }
}

function getItemLabel(category: ComparisonCategory): string {
  switch (category) {
    case "car":
      return "car";
    case "motorcycle":
      return "motorcycle";
    case "bicycle":
      return "bicycle";
    case "part":
      return "product";
    case "service":
      return "service";
    default:
      return "item";
  }
}

function CompareButton({ item, className = "" }: CompareButtonProps) {
  const category = getItemCategory(item);
  const itemId = getItemId(item);
  const itemLabel = getItemLabel(category);

  const addToComparison = useComparisonStore((state) => state.addToComparison);

  const removeFromComparison = useComparisonStore(
    (state) => state.removeFromComparison,
  );

  const isInComparison = useComparisonStore((state) =>
    itemId ? state.isInComparison(itemId, item.type, category) : false,
  );

  const handleCompare = () => {
    if (!itemId) {
      toast.error("This item cannot be added to comparison");
      return;
    }

    const currentState = useComparisonStore.getState();

    const alreadyAdded = currentState.isInComparison(
      itemId,
      item.type,
      category,
    );

    if (alreadyAdded) {
      removeFromComparison(itemId, item.type, category);
      toast.success(`Removed ${itemLabel} from comparison`);
      return;
    }

    const added = addToComparison({
      ...item,
      category,
      itemId,
    });

    if (added) {
      toast.success(`Added ${itemLabel} to comparison`);
      return;
    }

    const latestState = useComparisonStore.getState();

    const isDuplicate = latestState.isInComparison(itemId, item.type, category);

    if (isDuplicate) {
      toast(`This ${itemLabel} is already in comparison`);
      return;
    }

    toast.error(`You can compare up to 3 ${itemLabel}s at a time`);
  };

  return (
    <button
      type="button"
      onClick={handleCompare}
      aria-label={
        isInComparison ? "Remove from comparison" : "Add to comparison"
      }
      aria-pressed={isInComparison}
      disabled={!itemId}
      className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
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
