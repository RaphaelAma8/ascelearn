"use server";

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notify } from "@/lib/notify";
import { revalidatePath } from "next/cache";

export type DiscussionFormState = { error?: string };

export async function postQuestion(courseId: string, _prevState: DiscussionFormState | null, formData: FormData): Promise<DiscussionFormState> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "You must be logged in to ask a question." };

  const body = String(formData.get("body") || "").trim();
  if (!body) return { error: "Write a question before submitting." };
  if (body.length > 2000) return { error: "Keep questions under 2000 characters." };

  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) return { error: "Course not found." };

  const discussion = await prisma.discussion.create({
    data: { courseId, studentId: session.user.id, body },
  });

  if (session.user.id !== course.instructorId) {
    await notify(
      course.instructorId,
      "new_question",
      "New question on your course",
      `${session.user.name} asked a question on "${course.title}".`,
      `/courses/${courseId}#discussion-${discussion.id}`
    );
  }

  revalidatePath(`/courses/${courseId}`);
  return {};
}

export async function postReply(discussionId: string, _prevState: DiscussionFormState | null, formData: FormData): Promise<DiscussionFormState> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return { error: "You must be logged in to reply." };

  const body = String(formData.get("body") || "").trim();
  if (!body) return { error: "Write a reply before submitting." };
  if (body.length > 2000) return { error: "Keep replies under 2000 characters." };

  const discussion = await prisma.discussion.findUnique({ where: { id: discussionId }, include: { course: true } });
  if (!discussion) return { error: "Question not found." };

  await prisma.discussionReply.create({
    data: { discussionId, userId: session.user.id, body },
  });

  // Notify the original asker (if someone else replied) and the instructor (if they didn't write this reply)
  const recipients = new Set<string>();
  if (discussion.studentId !== session.user.id) recipients.add(discussion.studentId);
  if (discussion.course.instructorId !== session.user.id) recipients.add(discussion.course.instructorId);

  for (const userId of recipients) {
    await notify(
      userId,
      "new_reply",
      "New reply to a question",
      `${session.user.name} replied on "${discussion.course.title}".`,
      `/courses/${discussion.courseId}#discussion-${discussionId}`
    );
  }

  revalidatePath(`/courses/${discussion.courseId}`);
  return {};
}

export async function reportDiscussion(discussionId: string): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("You must be logged in to report a post.");
  await prisma.discussion.update({ where: { id: discussionId }, data: { isReported: true } });
  revalidatePath("/admin/discussions");
}

export async function moderateDiscussion(discussionId: string, action: "clear" | "delete"): Promise<void> {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") throw new Error("Admin access required.");

  if (action === "delete") {
    const discussion = await prisma.discussion.delete({ where: { id: discussionId } });
    revalidatePath(`/courses/${discussion.courseId}`);
  } else {
    await prisma.discussion.update({ where: { id: discussionId }, data: { isReported: false } });
  }
  revalidatePath("/admin/discussions");
}
