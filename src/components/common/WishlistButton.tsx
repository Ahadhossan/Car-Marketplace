import { Heart } from "lucide-react";
import { toast } from "react-hot-toast";

import { useWishlistStore } from "../../store/wishlistStore";
import { useCustomerAuthStore } from "../../store/customerAuthStore";
import { useDealerAuthStore } from "../../store/dealerAuthStore";

import type { WishlistCategory, WishlistItem } from "../../types/wishlist";

interface WishlistButtonProps {
  item: WishlistItem;
  className?: string;
}

function getItemCategory(item: WishlistItem): WishlistCategory {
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
      return "parts";

    case "service":
      return "service";

    default:
      return item.category ?? "car";
  }
}

function getItemId(item: WishlistItem): string {
  const id =
    item.itemId ??
    item.carId ??
    item.motorcycleId ??
    item.bicycleId ??
    item.partId ??
    item.serviceId ??
    "";

  return id.trim();
}

function getItemLabel(category: WishlistCategory): string {
  switch (category) {
    case "car":
      return "car";

    case "motorcycle":
      return "motorcycle";

    case "bicycle":
      return "bicycle";

    case "parts":
      return "product";

    case "service":
      return "service";

    default:
      return "item";
  }
}

function isValidCategoryType(item: WishlistItem): boolean {
  switch (item.type) {
    case "new":
    case "used":
      return getItemCategory(item) === "car";

    case "new-motorcycle":
    case "used-motorcycle":
      return getItemCategory(item) === "motorcycle";

    case "new-bicycle":
    case "used-bicycle":
      return getItemCategory(item) === "bicycle";

    case "part":
      return getItemCategory(item) === "parts";

    case "service":
      return getItemCategory(item) === "service";

    default:
      return false;
  }
}

function WishlistButton({ item, className = "" }: WishlistButtonProps) {
  const addToWishlist = useWishlistStore((state) => state.addToWishlist);

  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist,
  );

  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const customers = useCustomerAuthStore((state) => state.customers);

  const isAuthenticated = useCustomerAuthStore((state) =>
    state.isAuthenticated(),
  );

  const currentDealer = useDealerAuthStore((state) => state.currentDealer);

  const category = getItemCategory(item);
  const itemId = getItemId(item);
  const itemLabel = getItemLabel(category);

  const isActiveCustomer = Boolean(
    isAuthenticated &&
    currentCustomer &&
    !currentDealer &&
    customers.some(
      (customer) =>
        customer.id === currentCustomer.id &&
        customer.accountStatus === "active",
    ),
  );

  const isValidItem = Boolean(
    itemId &&
    isValidCategoryType(item) &&
    (item.itemTitle?.trim() ||
      item.carTitle?.trim() ||
      item.motorcycleTitle?.trim() ||
      item.bicycleTitle?.trim() ||
      item.partTitle?.trim() ||
      item.serviceTitle?.trim()),
  );

  const isInWishlist = useWishlistStore((state) =>
    isActiveCustomer && isValidItem
      ? state.isInWishlist(itemId, item.type, category)
      : false,
  );

  const handleWishlist = () => {
    // Recheck the latest customer session before every action.
    const authState = useCustomerAuthStore.getState();
    const dealerState = useDealerAuthStore.getState();

    if (!authState.isAuthenticated()) {
      toast.error("Please log in with your customer account to use wishlist.");
      return;
    }

    if (dealerState.currentDealer) {
      toast.error("Wishlist is available for customer accounts only.");
      return;
    }

    const latestCustomer = authState.currentCustomer
      ? authState.customers.find(
          (customer) => customer.id === authState.currentCustomer?.id,
        )
      : undefined;

    if (!latestCustomer || latestCustomer.accountStatus !== "active") {
      toast.error("An active customer account is required.");
      return;
    }

    if (!isValidItem) {
      toast.error("This item cannot be saved right now.");
      return;
    }

    const wishlistStore = useWishlistStore.getState();

    const latestIsInWishlist = wishlistStore.isInWishlist(
      itemId,
      item.type,
      category,
    );

    if (latestIsInWishlist) {
      wishlistStore.removeFromWishlist(itemId, item.type, category);

      toast.success("Removed from wishlist");
      return;
    }

    const added = wishlistStore.addToWishlist({
      ...item,
      category,
      itemId,
      customerId: latestCustomer.id,
    });

    if (added) {
      toast.success("Added to wishlist");
    } else {
      toast.error(
        `This ${itemLabel} is already in your wishlist or cannot be saved.`,
      );
    }
  };

  return (
    <button
      type="button"
      onClick={handleWishlist}
      disabled={!isValidItem}
      aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={isInWishlist}
      title={
        !isValidItem
          ? "This item cannot be saved"
          : isInWishlist
            ? "Remove from wishlist"
            : "Add to wishlist"
      }
      className={`
        inline-flex items-center justify-center
        transition-colors duration-200
        disabled:cursor-not-allowed disabled:opacity-50
        ${className}
      `}
    >
      <Heart
        size={20}
        strokeWidth={2}
        className={isInWishlist ? "fill-red-500 text-red-500" : "text-current"}
      />
    </button>
  );
}

export default WishlistButton;
