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
    } else {
      addToWishlist({
        ...item,
        addedAt: new Date().toISOString(),
      });
      toast.success("Added to wishlist");
    }
  };

  return (
    <button
      type="button"
      onClick={handleWishlist}
      aria-label={isInWishlist ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={isInWishlist}
      className={`flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] shadow-sm transition hover:scale-105 ${
        isInWishlist ? "text-red-500" : "hover:text-red-500"
      } ${className}`}
    >
      <Heart
        size={19}
        fill={isInWishlist ? "currentColor" : "none"}
        strokeWidth={2}
      />
    </button>
  );
}

export default WishlistButton;
