import { prisma } from "@/lib/prisma";
import { PLATFORM_MAX_COURSE_PRICE } from "@/lib/constants";
import { SettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await prisma.platformSettings.findUnique({ where: { id: "default" } });

  return (
    <div className="mx-auto max-w-3xl px-4 py-9 sm:px-6">
      <h1 className="mb-1.5 font-display text-2xl font-semibold text-ink sm:text-3xl">Platform settings</h1>
      <p className="mb-7 text-inksoft">Every change here is written to the audit log.</p>
      <SettingsForm
        platformName={settings?.platformName ?? "AsceLearn"}
        maxCoursePrice={settings?.maxCoursePrice ?? PLATFORM_MAX_COURSE_PRICE}
        minCoursePrice={settings?.minCoursePrice ?? 0}
        defaultCommissionPercent={settings?.defaultCommissionPercent ?? 30}
        minWithdrawalAmount={settings?.minWithdrawalAmount ?? 20}
        hardCap={PLATFORM_MAX_COURSE_PRICE}
      />
    </div>
  );
}
