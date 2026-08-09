import { LegalPageShell } from "../legal-shell";

export const metadata = { title: "Refund Policy — AsceLearn" };

export default function RefundPolicyPage() {
  return (
    <LegalPageShell title="Refund Policy">
      <p><strong>Last updated:</strong> [insert date on legal review]</p>
      <p>
        This describes the mechanism currently implemented, not a finalized commercial policy — the actual
        eligibility window, exceptions, and any restocking-style conditions should be decided by the business
        and reflected in code (currently: any paid order can be requested for refund and is manually approved
        by an administrator, with no automatic time window).
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">How refunds work</h2>
      <p>
        A student can request a refund from their purchase history. An administrator reviews the request. If
        approved: access to the affected course(s) is removed, the instructor's earnings from that sale are
        reversed, any coupon used on the order is credited back for reuse, and the order is marked refunded.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">What isn't yet decided</h2>
      <p>
        [Needs a business decision, not just code: a time window after purchase (e.g. 7 or 30 days), whether
        completing the course forfeits refund eligibility, and how partial refunds for multi-course orders
        should work — the current implementation refunds an entire order, not individual courses within it.]
      </p>
    </LegalPageShell>
  );
}
