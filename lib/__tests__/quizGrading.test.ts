import { describe, it, expect } from "vitest";
import { gradeQuiz } from "../quizGrading";

describe("gradeQuiz", () => {
  it("scores a correct multiple-choice answer as 100% and passing", () => {
    const result = gradeQuiz([{ id: "q1", correctAnswer: ["optA"] }], { q1: ["optA"] }, 70);
    expect(result.score).toBe(100);
    expect(result.passed).toBe(true);
  });

  it("scores a wrong multiple-choice answer as 0% and failing", () => {
    const result = gradeQuiz([{ id: "q1", correctAnswer: ["optA"] }], { q1: ["optB"] }, 70);
    expect(result.score).toBe(0);
    expect(result.passed).toBe(false);
  });

  it("requires an exact set match for multiple-select — all correct options selected", () => {
    const result = gradeQuiz([{ id: "q1", correctAnswer: ["optA", "optC"] }], { q1: ["optA", "optC"] }, 70);
    expect(result.correctCount).toBe(1);
  });

  it("does not count a multiple-select answer correct if one correct option is missing", () => {
    const result = gradeQuiz([{ id: "q1", correctAnswer: ["optA", "optC"] }], { q1: ["optA"] }, 70);
    expect(result.correctCount).toBe(0);
  });

  it("does not count a multiple-select answer correct if an extra wrong option is included", () => {
    const result = gradeQuiz([{ id: "q1", correctAnswer: ["optA", "optC"] }], { q1: ["optA", "optC", "optB"] }, 70);
    expect(result.correctCount).toBe(0);
  });

  it("matches short answers via caller-normalized comparison", () => {
    const result = gradeQuiz([{ id: "q1", correctAnswer: ["paris"] }], { q1: ["paris"] }, 70);
    expect(result.correctCount).toBe(1);
  });

  it("passes when the score exactly equals the passing threshold", () => {
    const result = gradeQuiz(
      [{ id: "q1", correctAnswer: ["a"] }, { id: "q2", correctAnswer: ["b"] }],
      { q1: ["a"], q2: ["wrong"] },
      50
    );
    expect(result.score).toBe(50);
    expect(result.passed).toBe(true);
  });

  it("fails when the score is one point below the passing threshold", () => {
    const result = gradeQuiz(
      [{ id: "q1", correctAnswer: ["a"] }, { id: "q2", correctAnswer: ["b"] }],
      { q1: ["a"], q2: ["wrong"] },
      51
    );
    expect(result.score).toBe(50);
    expect(result.passed).toBe(false);
  });

  it("treats a missing answer as wrong rather than throwing", () => {
    const result = gradeQuiz([{ id: "q1", correctAnswer: ["a"] }], {}, 70);
    expect(result.score).toBe(0);
    expect(result.correctCount).toBe(0);
  });

  it("returns a 0% score for a quiz with zero questions rather than dividing by zero", () => {
    const result = gradeQuiz([], {}, 70);
    expect(result.score).toBe(0);
    expect(result.totalQuestions).toBe(0);
  });
});
