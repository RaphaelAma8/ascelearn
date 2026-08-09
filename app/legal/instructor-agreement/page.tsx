import { LegalPageShell } from "../legal-shell";

export const metadata = { title: "Instructor Agreement — AsceLearn" };

export default function InstructorAgreementPage() {
  return (
    <LegalPageShell title="Instructor Agreement">
      <p><strong>Last updated:</strong> [insert date on legal review]</p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Verification</h2>
      <p>
        Instructor accounts must be approved by an administrator before any course can be published. Approval
        is based on the country, area of expertise, and credentials/experience submitted at signup.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Course review</h2>
      <p>
        Every course, and every subsequent edit to a published course's pricing, is subject to administrator
        review before it's visible in the public catalog.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Pricing</h2>
      <p>
        Instructors propose a price at or below the platform maximum (currently $50 USD). Administrators may
        override pricing, run promotions, or apply coupons.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Payouts</h2>
      <p>
        AsceLearn retains a platform commission (currently configured in platform settings) on each sale. The
        remainder is available for withdrawal once it meets the platform minimum withdrawal amount, subject
        to admin approval of each withdrawal request.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Refund clawback</h2>
      <p>
        If a student is refunded, the instructor's earning from that sale is reversed. If the earning was
        already included in a paid-out withdrawal, [needs a policy decision: does this create a negative
        balance / recoverable debt, or is it absorbed by the platform? Not yet decided or implemented.]
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">Content ownership & license</h2>
      <p>[To be drafted by qualified legal counsel.]</p>
    </LegalPageShell>
  );
}
