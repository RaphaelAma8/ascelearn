"use client";

import { useFormStatus } from "react-dom";
import { X } from "lucide-react";
import { removeFromCart } from "@/actions/cart";

function RemoveButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-label="Remove from cart"
      className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-appborder text-inksoft hover:border-danger hover:text-danger disabled:opacity-50"
    >
      <X size={16} />
    </button>
  );
}

export function RemoveFromCartButton({ courseId }: { courseId: string }) {
  const bound = removeFromCart.bind(null, courseId);
  return (
    <form action={bound}>
      <RemoveButton />
    </form>
  );
}
