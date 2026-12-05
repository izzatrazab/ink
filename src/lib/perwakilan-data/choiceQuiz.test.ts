import { describe, expect, it } from 'vitest';
import { processQuestions, serviceQuestions, situationQuestions } from './choiceQuiz';

describe('multiple-choice latihan', () => {
	it('always offers the correct answer, once', () => {
		for (const q of [...serviceQuestions, ...processQuestions, ...situationQuestions]) {
			expect(q.options.filter((o) => o === q.answer)).toHaveLength(1);
		}
	});
});
