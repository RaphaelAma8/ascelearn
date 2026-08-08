import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { CourseCard } from "@/components/ui";
import { CATEGORIES } from "@/lib/constants";
import { Users, GraduationCap, BookOpen, TrendingUp, Sparkles, ChevronRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const courses = await prisma.course.findMany({
    where: { status: "APPROVED" },
    include: { instructor: true },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  const cardCourses = courses.map((c) => ({
    id: c.id, title: c.title, country: c.country, category: c.category, level: c.level,
    rating: c.rating, reviewCount: c.reviewCount, price: c.price, spine: c.spine,
    instructorName: c.instructor.name,
  }));

  return (
    <div>
      <section className="relative overflow-hidden border-b border-appborder bg-gradient-to-b from-cobaltsoft to-appbg">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-goldsoft px-2.5 py-1 text-xs font-bold text-[#8C6A1E]">
            <Sparkles size={11} /> Built with instructors across 12 African countries
          </span>
          <h1 className="mt-4 max-w-xl font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
            Africa&rsquo;s knowledge, taught by Africans.
          </h1>
          <div className="mt-4 flex h-1 w-14 overflow-hidden rounded-full">
            <div className="flex-[2] bg-cobalt" />
            <div className="flex-1 bg-gold" />
          </div>
          <p className="mt-4 max-w-lg text-[17px] leading-relaxed text-inksoft">
            Courses built by verified instructors from Nigeria to South Africa, in the sectors that matter here —
            technology, agribusiness, health, and entrepreneurship.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/courses" className="rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white hover:bg-cobaltdark">I want to learn</Link>
            <Link href="/signup?role=instructor" className="rounded-lg border-[1.5px] border-appborder px-5 py-3 text-sm font-semibold text-ink hover:border-cobalt hover:bg-cobaltsoft">I want to teach</Link>
          </div>

          <div className="mt-11 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
            {[
              { icon: <Users size={17} />, k: "310K", l: "learners across Africa" },
              { icon: <GraduationCap size={17} />, k: "540", l: "verified instructors" },
              { icon: <BookOpen size={17} />, k: "1,200+", l: "courses & specializations" },
              { icon: <TrendingUp size={17} />, k: "88%", l: "report a career benefit" },
            ].map((s, i) => (
              <div key={i} className="rounded-xl border border-appborder bg-white p-4">
                <div className="mb-2 text-cobalt">{s.icon}</div>
                <div className="font-display text-xl font-semibold text-ink">{s.k}</div>
                <div className="text-xs font-semibold text-inksoft">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="flex flex-wrap gap-2.5">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/courses?category=${encodeURIComponent(c)}`} className="rounded-full border-[1.5px] border-appborder bg-white px-4 py-2 text-sm font-semibold text-ink hover:border-cobalt">
              {c}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="font-display text-2xl font-semibold text-ink">Featured this week</h2>
          <Link href="/courses" className="flex items-center gap-1 text-sm font-bold text-cobalt">View all <ChevronRight size={15} /></Link>
        </div>
        {cardCourses.length === 0 ? (
          <p className="text-inksoft">No courses have been approved yet — check back soon.</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cardCourses.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
        )}
      </section>

      <section className="bg-ink">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 px-4 py-12 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">Have expertise worth teaching?</h2>
            <p className="mt-2 max-w-md text-[15px] text-slate-300">Apply as an instructor, get verified, and publish courses to learners across the continent.</p>
          </div>
          <Link href="/signup?role=instructor" className="whitespace-nowrap rounded-lg bg-cobalt px-5 py-3 text-sm font-bold text-white hover:bg-cobaltdark">Apply to teach</Link>
        </div>
      </section>
    </div>
  );
}
