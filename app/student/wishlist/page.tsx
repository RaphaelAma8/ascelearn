import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CourseCard } from "@/components/ui";
import Link from "next/link";
import { Heart } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const session = await getServerSession(authOptions);
  const items = await prisma.wishlistItem.findMany({
    where: { studentId: session!.user.id },
    include: { course: { include: { instructor: true } } },
    orderBy: { addedAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-9 sm:px-6">
      <h1 className="mb-1.5 font-display text-2xl font-semibold text-ink sm:text-3xl">Your wishlist</h1>
      <p className="mb-7 text-inksoft">{items.length} course{items.length !== 1 ? "s" : ""} saved</p>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-appborder bg-white p-10 text-center">
          <Heart size={28} className="mx-auto mb-2.5 text-inksoft" />
          <p className="mb-1 font-bold text-ink">Your wishlist is empty</p>
          <p className="mb-4 text-sm text-inksoft">Save courses you&rsquo;re interested in to find them here later.</p>
          <Link href="/courses" className="inline-block rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white">Browse courses</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <CourseCard
              key={item.id}
              course={{
                id: item.course.id, title: item.course.title, country: item.course.country, category: item.course.category,
                level: item.course.level, rating: item.course.rating, reviewCount: item.course.reviewCount,
                price: item.course.price, spine: item.course.spine, instructorName: item.course.instructor.name,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
