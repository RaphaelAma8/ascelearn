/**
 * Pure grading logic, deliberately separated from actions/learning.ts (which has
 * "use server" and requires a real request/session context). Keeping this pure
 * and dependency-free means it can be unit-tested directly, without spinning up
 * a server action or a database.
 *
 * For MULTIPLE_CHOICE / MULTIPLE_SELECT / TRUE_FALSE: correctAnswer is the array
 * of correct option IDs, and the student's answer is the array of selected
 * option IDs — compared for exact set equality.
 *
 * For SHORT_ANSWER: correctAnswer is a single-item array with the accepted answer
 * text, normalized (trimmed + lowercased) by the caller — the student's answer
 * must be normalized the same way before being passed in.
 */

export type GradableQuestion = {
  id: string;
  correctAnswer: string[]; // normalized by the caller before grading
};

export function gradeQuiz(
  questions: GradableQuestion[],
  studentAnswers: Record<string, string[]>,
  passingScore: number
): { score: number; passed: boolean; correctCount: number; totalQuestions: number } {
  let correctCount = 0;

  for (const q of questions) {
    const submitted = (studentAnswers[q.id] || []).slice().sort();
    const correct = q.correctAnswer.slice().sort();
    const isCorrect = correct.length === submitted.length && correct.every((val, i) => val === submitted[i]);
    if (isCorrect) correctCount++;
  }

  const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const passed = score >= passingScore;

  return { score, passed, correctCount, totalQuestions: questions.length };
}
