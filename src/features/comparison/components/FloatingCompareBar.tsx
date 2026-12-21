import {
  ArrowLeftRight,
  Bike,
  CarFront,
  Package,
  Wrench,
  X,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useComparisonStore } from "../../../store/comparisonStore";
import { useLanguage } from "../../../i18n/useLanguage";

import type {
  ComparisonCategory,
  ComparisonItem,
} from "../../../types/comparison";

const MAX_ITEMS_PER_CATEGORY = 3;

const CATEGORY_ORDER: ComparisonCategory[] = [
  "car",
  "motorcycle",
  "bicycle",
  "part",
  "service",
];

const getItemCategory = (item: ComparisonItem): ComparisonCategory => {
  if (item.category) return item.category;

  switch (item.type) {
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
};

const getItemId = (item: ComparisonItem): string =>
  item.itemId ??
  item.carId ??
  item.motorcycleId ??
  item.bicycleId ??
  item.partId ??
  item.serviceId ??
  "";

const getItemTitle = (item: ComparisonItem): string =>
  (item.itemTitle ??
    item.carTitle ??
    item.motorcycleTitle ??
    item.bicycleTitle ??
    item.partTitle ??
    item.serviceTitle ??
    [item.brand, item.model].filter(Boolean).join(" ")) ||
  "Comparison item";

const getCategoryLabel = (
  category: ComparisonCategory,
  isBangla: boolean,
): string => {
  const labels: Record<ComparisonCategory, [string, string]> = {
    car: ["Cars", "গাড়ি"],
    motorcycle: ["Motorcycles", "মোটরসাইকেল"],
    bicycle: ["Bicycles", "সাইকেল"],
    part: ["Parts", "পার্টস"],
    service: ["Services", "সার্ভিস"],
  };

  return labels[category][isBangla ? 1 : 0];
};

const getCategoryIcon = (category: ComparisonCategory) => {
  switch (category) {
    case "car":
      return CarFront;

    case "motorcycle":
    case "bicycle":
      return Bike;

    case "part":
      return Package;

    case "service":
      return Wrench;

    default:
      return CarFront;
  }
};

function FloatingCompareBar() {
  const navigate = useNavigate();
  const { language } = useLanguage();

  const isBangla = language === "bn";

  const items = useComparisonStore((state) => state.items);

  const removeFromComparison = useComparisonStore(
    (state) => state.removeFromComparison,
  );

  if (!items.length) return null;

  const categoryCounts = items.reduce<Record<ComparisonCategory, number>>(
    (counts, item) => {
      counts[getItemCategory(item)] += 1;
      return counts;
    },
    {
      car: 0,
      motorcycle: 0,
      bicycle: 0,
      part: 0,
      service: 0,
    },
  );

  const activeCategories = CATEGORY_ORDER.filter(
    (category) => categoryCounts[category] > 0,
  );

  const text = {
    title: isBangla ? "তুলনা করুন" : "Compare Items",
    compareNow: isBangla ? "এখনই তুলনা করুন" : "Compare Now",
    remove: isBangla ? "তুলনা থেকে সরান" : "Remove from comparison",
    selected: isBangla ? "নির্বাচিত" : "Selected",
    maximum: isBangla ? "সর্বোচ্চ" : "Max",
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-[60] px-3 sm:bottom-5 sm:px-5">
      <div className="pointer-events-auto mx-auto w-full max-w-6xl">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--background)]/95 p-3 shadow-2xl backdrop-blur-xl sm:p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
            {/* Comparison Summary */}
            <div className="flex min-w-0 items-center gap-3 lg:w-[210px] lg:shrink-0">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)] sm:size-11">
                <ArrowLeftRight size={21} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--text)] sm:text-base">
                  {text.title} ({items.length})
                </p>

                <p className="text-[11px] text-[var(--muted)]">
                  {text.selected}: {items.length}
                </p>
              </div>
            </div>

            {/* Category Counts */}
            <div className="flex min-w-0 flex-wrap items-center gap-1.5 lg:w-[190px] lg:shrink-0">
              {activeCategories.map((category) => {
                const Icon = getCategoryIcon(category);

                return (
                  <div
                    key={category}
                    className="flex items-center gap-1 rounded-lg bg-[var(--surface)] px-2 py-1.5 text-[10px] font-medium text-[var(--text)] sm:text-xs"
                  >
                    <Icon size={13} className="shrink-0" />

                    <span>{getCategoryLabel(category, isBangla)}</span>

                    <span className="font-bold">
                      {categoryCounts[category]}/{MAX_ITEMS_PER_CATEGORY}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Selected Items */}
            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]">
              {items.map((item, index) => {
                const category = getItemCategory(item);
                const Icon = getCategoryIcon(category);
                const itemId = getItemId(item);
                const title = getItemTitle(item);

                return (
                  <div
                    key={`${category}-${item.type}-${itemId || index}`}
                    className="flex min-w-[150px] max-w-[190px] shrink-0 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2"
                  >
                    <Icon size={15} className="shrink-0 text-[var(--muted)]" />

                    <span
                      title={title}
                      className="min-w-0 flex-1 truncate text-xs font-medium text-[var(--text)]"
                    >
                      {title}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        removeFromComparison(itemId, item.type, category)
                      }
                      aria-label={`${text.remove}: ${title}`}
                      title={text.remove}
                      className="flex size-6 shrink-0 items-center justify-center rounded-md text-[var(--muted)] transition hover:bg-red-500/10 hover:text-red-500"
                    >
                      <X size={14} />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Compare Action */}
            <button
              type="button"
              onClick={() => navigate("/compare")}
              className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-[var(--accent-foreground)] transition hover:brightness-95 sm:px-5 lg:w-auto"
            >
              <ArrowLeftRight size={17} />
              {text.compareNow}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FloatingCompareBar;
