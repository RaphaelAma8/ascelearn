import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Thumb, VerifiedMark, Badge, CourseCard } from "@/components/ui";
import { SyllabusAccordion } from "./course-detail-client";
import { WishlistButton } from "@/components/wishlist-button";
import { ReviewsSection } from "./reviews-client";
import { DiscussionSection } from "./discussion-client";
import { getRelatedCourses } from "@/lib/recommendations";
import { addToCartAndCheckout } from "@/actions/cart";
import { Star, MapPin, Clock, PlayCircle, CheckCircle2, ShieldCheck } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const course = await prisma.course.findUnique({
    where: { id: params.id },
    include: { instructor: true },
  });
  if (!course || course.status !== "APPROVED") return { title: "Course not found — AsceLearn" };

  const description = course.description.length > 155 ? `${course.description.slice(0, 152)}...` : course.description;

  return {
    title: `${course.title} — AsceLearn`,
    description,
    openGraph: {
      title: course.title,
      description,
      type: "website",
      siteName: "AsceLearn",
    },
    twitter: {
      card: "summary",
      title: course.title,
      description,
    },
    alternates: { canonical: `/courses/${course.id}` },
  };
}

export default async function CourseDetailPage({ params }: { params: { id: string } }) {
  const course = await prisma.course.findUnique({
    where: { id: params.id },
    include: { instructor: true, outcomes: { orderBy: { order: "asc" } }, sections: { include: { lessons: { orderBy: { order: "asc" } } }, orderBy: { order: "asc" } } },
  });
  if (!course || course.status !== "APPROVED") notFound();

  const session = await getServerSession(authOptions);
  let enrolled = false;
  let wishlisted = false;
  if (session?.user?.role === "STUDENT") {
    const e = await prisma.enrollment.findUnique({ where: { studentId_courseId: { studentId: session.user.id, courseId: course.id } } });
    enrolled = !!e;
    const w = await prisma.wishlistItem.findUnique({ where: { studentId_courseId: { studentId: session.user.id, courseId: course.id } } });
    wishlisted = !!w;
  }
  const canEnroll = !session?.user || session.user.role === "STUDENT";
  const enrollAction = addToCartAndCheckout.bind(null, course.id);
  const inCart = session?.user?.role === "STUDENT"
    ? !!(await prisma.cartItem.findUnique({ where: { studentId_courseId: { studentId: session.user.id, courseId: course.id } } }))
    : false;

  const reviews = await prisma.review.findMany({
    where: { courseId: course.id, isHidden: false },
    include: { student: true },
    orderBy: { createdAt: "desc" },
  });
  const myReview = session?.user?.role === "STUDENT" ? reviews.find((r) => r.studentId === session.user.id) : undefined;

  const discussions = await prisma.discussion.findMany({
    where: { courseId: course.id, isReported: false },
    include: { student: true, replies: { include: { user: true }, orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  const relatedCourses = await getRelatedCourses(course.id, course.category);

  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description,
    provider: { "@type": "Organization", name: "AsceLearn", sameAs: "https://ascelearn.africa" },
    ...(course.rating > 0
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: course.rating, reviewCount: course.reviewCount } }
      : {}),
    offers: { "@type": "Offer", price: course.price, priceCurrency: "USD", availability: "https://schema.org/InStock" },
    instructor: { "@type": "Person", name: course.instructor.name },
  };

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(courseJsonLd) }} />
      <div className="bg-ink">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-7 sm:px-6">
          <div className="max-w-2xl">
            <div className="mb-2.5 text-xs font-bold uppercase tracking-wide text-[#8FB3E0]">{course.category}</div>
            <h1 className="font-display text-3xl font-semibold leading-tight text-white sm:text-4xl">{course.title}</h1>
            <p className="mt-3.5 text-[15.5px] leading-relaxed text-slate-300">{course.description}</p>
            <div className="mt-4.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-300">
              <span className="flex items-center gap-1.5"><Star size={15} className="text-gold" fill="#D9A441" /> <span className="font-bold text-white">{course.rating ? course.rating.toFixed(1) : "—"}</span> {course.reviewCount > 0 && `(${course.reviewCount.toLocaleString()} reviews)`}</span>
              <span className="flex items-center gap-1.5"><MapPin size={15} /> {course.instructor.name} · {course.country}</span>
              <span className="flex items-center gap-1.5"><Clock size={15} /> {course.sections.length} section{course.sections.length !== 1 ? "s" : ""}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 lg:grid-cols-[1.6fr_1fr] sm:px-6">
        <div>
          <div className="relative -mt-14 flex aspect-video items-center justify-center overflow-hidden rounded-xl shadow-2xl">
            <Thumb spine={course.spine} category={course.category} className="absolute inset-0 h-full rounded-none" />
            <button aria-label="Play preview video" className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full bg-white/95">
              <PlayCircle size={34} className="text-ink" />
            </button>
          </div>

          <section className="py-9">
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">What you&rsquo;ll learn</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {course.outcomes.map((o) => (
                <div key={o.id} className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="mt-0.5 flex-shrink-0 text-green" />
                  <span className="text-[14.5px] leading-relaxed text-ink">{o.text}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="pb-10">
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">Course content</h2>
            <SyllabusAccordion sections={course.sections} enrolled={enrolled} courseId={course.id} />
          </section>

          <section className="border-t border-appborder py-8">
            <h2 className="mb-4 font-display text-xl font-semibold text-ink">Instructor</h2>
            <Link href={`/instructors/${course.instructor.id}`} className="flex items-center gap-3.5 hover:opacity-80">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-cobaltsoft font-bold text-lg text-cobaltdark">
                {course.instructor.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
              </div>
              <div>
                <div className="flex items-center gap-2 text-[15.5px] font-bold text-ink">{course.instructor.name} <VerifiedMark /></div>
                <div className="text-[13.5px] text-inksoft">{course.country}</div>
              </div>
            </Link>
          </section>

          <ReviewsSection
            courseId={course.id}
            canReview={session?.user?.role === "STUDENT" && enrolled}
            existingRating={myReview?.rating || 0}
            existingComment={myReview?.comment || ""}
            reviews={reviews.map((r) => ({
              id: r.id, rating: r.rating, comment: r.comment, createdAt: r.createdAt.toISOString(),
              studentName: r.studentId === session?.user?.id ? `${r.student.name} (you)` : r.student.name,
            }))}
          />

          <DiscussionSection
            courseId={course.id}
            canPost={!!session?.user}
            questions={discussions.map((d) => ({
              id: d.id, body: d.body, createdAt: d.createdAt.toISOString(), authorName: d.student.name,
              replies: d.replies.map((r) => ({
                id: r.id, body: r.body, createdAt: r.createdAt.toISOString(),
                authorName: r.user.name, isInstructor: r.userId === course.instructorId,
              })),
            }))}
          />
        </div>

        <div>
          <div className="sticky top-24 -mt-14 rounded-xl border border-appborder bg-white p-5.5 shadow-lg">
            {enrolled ? (
              <>
                <Badge tone="green">You&rsquo;re enrolled</Badge>
                <p className="my-3.5 text-sm leading-relaxed text-inksoft">Pick up where you left off, or revisit the full syllabus.</p>
                <Link href={`/learn/${course.id}`} className="block w-full rounded-lg bg-cobalt px-5 py-3 text-center text-sm font-bold text-white hover:bg-cobaltdark">Continue learning</Link>
              </>
            ) : canEnroll ? (
              <>
                <div className="font-display text-3xl font-bold text-ink">${course.price}</div>
                <div className="mb-4 mt-1 text-xs text-inksoft">One-time payment · lifetime access</div>
                <div className="flex gap-2.5">
                  {inCart ? (
                    <Link href="/checkout" className="flex-1 rounded-lg bg-cobalt px-5 py-3 text-center text-sm font-bold text-white hover:bg-cobaltdark">
                      Go to checkout
                    </Link>
                  ) : (
                    <form action={enrollAction} className="flex-1">
                      <button type="submit" className="w-full rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white hover:bg-cobaltdark">
                        {session?.user ? "Buy now" : "Log in to buy"}
                      </button>
                    </form>
                  )}
                  {session?.user?.role === "STUDENT" && <WishlistButton courseId={course.id} initialWishlisted={wishlisted} />}
                </div>
                <div className="mt-3.5 flex flex-col gap-2">
                  {["Lifetime access on web and mobile", "Certificate of completion", "Downloadable resources", "30-day money-back guarantee"].map((f) => (
                    <div key={f} className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="text-green" />
                      <span className="text-[13px] text-ink">{f}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-[13.5px] leading-relaxed text-inksoft">Instructor accounts can preview courses but can&rsquo;t enroll.</p>
            )}
          </div>
        </div>
      </div>

      {relatedCourses.length > 0 && (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <h2 className="mb-5 font-display text-xl font-semibold text-ink">Related courses</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedCourses.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
        </div>
      )}
    </div>
  );
}
