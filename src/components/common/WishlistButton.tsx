import { Heart } from "lucide-react";
import { toast } from "react-hot-toast";

import { useWishlistStore } from "../../store/wishlistStore";
import { useCustomerAuthStore } from "../../store/customerAuthStore";

import type { WishlistItem } from "../../types/wishlist";

interface WishlistButtonProps {
  item: WishlistItem;
  className?: string;
}

function WishlistButton({ item, className = "" }: WishlistButtonProps) {
  const addToWishlist = useWishlistStore((state) => state.addToWishlist);

  const removeFromWishlist = useWishlistStore(
    (state) => state.removeFromWishlist,
  );

  // Subscribe to authentication changes.
  const currentCustomer = useCustomerAuthStore(
    (state) => state.currentCustomer,
  );

  const customers = useCustomerAuthStore((state) => state.customers);

  const isActiveCustomer = Boolean(
    currentCustomer &&
    customers.some(
      (customer) =>
        customer.id === currentCustomer.id &&
        customer.accountStatus === "active",
    ),
  );

  const isInWishlist = useWishlistStore((state) =>
    isActiveCustomer ? state.isInWishlist(item.carId, item.type) : false,
  );

  const handleWishlist = () => {
    // Recheck the latest authentication state before modifying data.
    const authState = useCustomerAuthStore.getState();

    if (!authState.isAuthenticated()) {
      toast.error("Please log in with your customer account to use wishlist.");
      return;
    }

    if (isInWishlist) {
      removeFromWishlist(item.carId, item.type);

      toast.success("Removed from wishlist");
      return;
    }

    const added = addToWishlist(item);

    if (added) {
      toast.success("Added to wishlist");
    } else {
      toast.error("This car is already in your wishlist or cannot be saved.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleWishlist}
      aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={isInWishlist}
      title={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
      className={`
        inline-flex items-center justify-center
        transition-colors duration-200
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
