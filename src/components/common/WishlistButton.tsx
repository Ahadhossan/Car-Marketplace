import { Heart } from "lucide-react";
import { toast } from "react-hot-toast";

import { useWishlistStore } from "../../store/wishlistStore";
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

  const isInWishlist = useWishlistStore((state) =>
    state.isInWishlist(item.carId, item.type),
  );

  const handleWishlist = () => {
    if (isInWishlist) {
      removeFromWishlist(item.carId, item.type);

      toast.success("Removed from wishlist");
      return;
    }

    const added = addToWishlist(item);

    if (added) {
      toast.success("Added to wishlist");
    } else {
      toast("This car is already in your wishlist");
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
