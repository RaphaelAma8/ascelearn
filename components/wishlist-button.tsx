"use client";

import { useFormStatus } from "react-dom";
import { Heart } from "lucide-react";
import { toggleWishlist } from "@/actions/wishlist";

function HeartButton({ wishlisted }: { wishlisted: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
      title={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
      className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg border-[1.5px] border-appborder bg-white transition-colors hover:border-danger disabled:opacity-60"
    >
      <Heart size={18} className={wishlisted ? "fill-danger text-danger" : "text-inksoft"} />
    </button>
  );
}

export function WishlistButton({ courseId, initialWishlisted }: { courseId: string; initialWishlisted: boolean }) {
  const boundToggle = toggleWishlist.bind(null, courseId);
  return (
    <form action={boundToggle}>
      <HeartButton wishlisted={initialWishlisted} />
    </form>
  );
}
