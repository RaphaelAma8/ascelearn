import { LegalPageShell } from "../legal-shell";

export const metadata = { title: "Privacy Policy — AsceLearn" };

export default function PrivacyPage() {
  return (
    <LegalPageShell title="Privacy Policy">
      <p><strong>Last updated:</strong> [insert date on legal review]</p>
      <p>
        This Privacy Policy describes what information AsceLearn collects and how it's used. It should be
        finalized against the actual data flows below before launch.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Information we collect</h2>
      <p>
        Account information (name, email, hashed password), instructor application details (country,
        expertise, credentials submitted for verification), course activity (enrollment, lesson progress,
        quiz attempts, assignment submissions), payment records (order totals and payment provider
        references — never raw card numbers, which go directly to the payment processor), and content you
        post (reviews, discussion questions and replies).
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">How we use it</h2>
      <p>
        To operate the platform (enrollment, progress tracking, certificates), process payments and
        instructor payouts, send transactional notifications, moderate content, and — in aggregate,
        de-identified form — improve course recommendations.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Data sharing</h2>
      <p>
        [To be specified: payment processor, email provider, and object storage provider once selected —
        each of these is a data processor under most privacy frameworks and needs its own disclosure.]
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Your rights</h2>
      <p>[To be drafted against the specific privacy regulations applicable to your user base — e.g. POPIA, GDPR, NDPR.]</p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Data retention</h2>
      <p>[To be specified.]</p>
    </LegalPageShell>
  );
}
