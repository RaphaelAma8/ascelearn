import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  const [courses, instructors] = await Promise.all([
    prisma.course.findMany({ where: { status: "APPROVED" }, select: { id: true, updatedAt: true } }),
    prisma.user.findMany({ where: { role: "INSTRUCTOR", verificationStatus: "VERIFIED" }, select: { id: true, updatedAt: true } }),
  ]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "daily", priority: 1 },
    { url: `${baseUrl}/courses`, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/signup`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/verify`, changeFrequency: "monthly", priority: 0.3 },
  ];

  const coursePages: MetadataRoute.Sitemap = courses.map((c) => ({
    url: `${baseUrl}/courses/${c.id}`,
    lastModified: c.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const instructorPages: MetadataRoute.Sitemap = instructors.map((i) => ({
    url: `${baseUrl}/instructors/${i.id}`,
    lastModified: i.updatedAt,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticPages, ...coursePages, ...instructorPages];
}
