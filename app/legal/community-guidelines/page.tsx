import { LegalPageShell } from "../legal-shell";

export const metadata = { title: "Community Guidelines — AsceLearn" };

export default function CommunityGuidelinesPage() {
  return (
    <LegalPageShell title="Community Guidelines">
      <p>These guidelines apply to course reviews, discussion questions and replies, and any other content posted on AsceLearn.</p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Expected behavior</h2>
      <p>
        Be respectful of instructors and other learners. Keep discussion focused on course content. Give
        honest, specific feedback in reviews rather than personal attacks.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Not allowed</h2>
      <p>
        Harassment, hate speech, spam or promotional content unrelated to the course, sharing another
        student's private information, and attempts to circumvent course payment (e.g. sharing account
        credentials or paid content outside the platform).
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Reporting</h2>
      <p>
        Any discussion post can be reported using the flag icon next to it. Reported posts are hidden from
        public view pending administrator review, who may clear the report or remove the post entirely.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Enforcement</h2>
      <p>[To be decided: warning system, temporary suspension, permanent ban thresholds — not yet implemented beyond individual post removal and account suspension being available to admins.]</p>
    </LegalPageShell>
  );
}
