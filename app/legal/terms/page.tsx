import { LegalPageShell } from "../legal-shell";

export const metadata = { title: "Terms of Service — AsceLearn" };

export default function TermsPage() {
  return (
    <LegalPageShell title="Terms of Service">
      <p><strong>Last updated:</strong> [insert date on legal review]</p>
      <p>
        These Terms of Service ("Terms") govern access to and use of AsceLearn (the "Platform"), operated by
        [Company Legal Name] ("AsceLearn," "we," "us"). By creating an account, enrolling in a course, or
        publishing a course as an instructor, you agree to these Terms.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">1. Accounts</h2>
      <p>
        Users register as a Student, Instructor, or Administrator. Instructors must provide accurate
        credential and expertise information and are subject to a verification review before publishing
        courses. Accounts may be suspended for violations of these Terms or the Community Guidelines.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">2. Course purchases</h2>
      <p>
        Course prices are set by instructors within platform-defined limits (currently a maximum of $50 per
        course) and are subject to administrator approval. Payment processing, applicable taxes, and refund
        eligibility are described in the Refund Policy.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">3. Instructor content</h2>
      <p>
        Instructors retain ownership of the course content they upload but grant AsceLearn a license to host,
        display, and deliver that content to enrolled students. Content is subject to admin review before
        publication and may be removed for policy violations.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">4. Platform commission</h2>
      <p>
        AsceLearn retains a platform commission on paid enrollments, currently configured in the platform's
        settings. The remainder is payable to the instructor as described in the Instructor Agreement.
      </p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">5. Limitation of liability</h2>
      <p>[To be drafted by qualified legal counsel based on applicable jurisdiction.]</p>
      <h2 className="mt-2 font-display text-lg font-semibold text-ink">6. Governing law</h2>
      <p>[To be specified based on the company's country/state of incorporation.]</p>
    </LegalPageShell>
  );
}
