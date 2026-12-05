import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, PRACTICE_EXERCISES, REFERENCE_ENTRIES, TRACK_METADATA } from '../data/curriculumData';
import {
  calculateTrackProgress,
  evaluateDrillAnswer,
  evaluateLessonChallenge,
  evaluatePracticeExercise,
  evaluateQuizAnswer,
  filterLessons,
  filterReferences,
} from './curriculum';

test('filterLessons filters by track and search query across all 9 tracks', () => {
  for (const track of TRACK_METADATA) {
    const items = filterLessons(LESSONS, track.id, '');
    assert.ok(items.length >= 2, `Expected at least 2 lessons for track ${track.id}, got ${items.length}`);
  }

  const sqlOnly = filterLessons(LESSONS, 'sql', 'JOIN');
  assert.ok(sqlOnly.length >= 1);
  assert.ok(sqlOnly.every((l) => l.track === 'sql'));
});

test('filterReferences covers all 9 tracks and matches symbols cleanly', () => {
  for (const track of TRACK_METADATA) {
    const refs = filterReferences(REFERENCE_ENTRIES, track.id, '');
    assert.ok(refs.length >= 2, `Expected at least 2 reference specs for ${track.id}`);
  }
  const htmlRefs = filterReferences(REFERENCE_ENTRIES, 'html', 'dialog');
  assert.equal(htmlRefs.length, 1);
  assert.equal(htmlRefs[0].symbol, '<dialog>');
});

test('evaluateQuizAnswer, evaluatePracticeExercise, and evaluateDrillAnswer validate MCQ and fill drills', () => {
  const lesson = LESSONS[0];
  assert.equal(evaluateQuizAnswer(lesson, lesson.quiz.correctIndex).isCorrect, true);

  const mcq = PRACTICE_EXERCISES.find((e) => e.kind === 'mcq')!;
  assert.equal(evaluatePracticeExercise(mcq, mcq.correctIndex).isCorrect, true);
  assert.equal(evaluateDrillAnswer(mcq, mcq.correctIndex).isCorrect, true);

  const fill = PRACTICE_EXERCISES.find((e) => e.kind === 'fill')!;
  assert.equal(evaluateDrillAnswer(fill, fill.acceptedAnswers![0]).isCorrect, true);
  assert.equal(evaluateDrillAnswer(fill, 'wrong_answer').isCorrect, false);
});

test('evaluateLessonChallenge verifies required patterns and output counts', () => {
  const challenged = LESSONS.find((l) => l.challenge && l.challenge.requiredPatterns.length > 0)!;
  const code =
    challenged.displayCode ??
    `${challenged.tryItCode?.html ?? ''}\n${challenged.tryItCode?.css ?? ''}\n${challenged.tryItCode?.js ?? ''}`;
  const pass = evaluateLessonChallenge(challenged, code, 2);
  assert.equal(pass.passed, true);

  const fail = evaluateLessonChallenge(challenged, 'empty code', 0);
  assert.equal(fail.passed, false);
});

test('calculateTrackProgress computes totals across all 9 tracks', () => {
  const firstTwo = [LESSONS[0].id, LESSONS[3].id];
  const stats = calculateTrackProgress(LESSONS, firstTwo);
  assert.equal(stats.completedCount, 2);
  assert.equal(stats.totalCount, LESSONS.length);
  assert.equal(stats.byTrack.html.completed, 1);
  assert.equal(stats.byTrack.css.completed, 1);
  assert.ok(stats.byTrack.python.total >= 3);
});
