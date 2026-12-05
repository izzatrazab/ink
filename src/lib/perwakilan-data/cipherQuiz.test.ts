import { describe, expect, it } from 'vitest';
import { correctAnswer, latihanConfig, questions } from './cipherQuiz';

describe('cipher latihan', () => {
	it('derives each answer from the question', () => {
		expect(questions.map(correctAnswer)).toEqual([
			'AYAJREB HALET AYAS',
			'ARAUJ HALAI NALUPMUK',
			'HZYGF KZTR',
			'EVBV FZWZMNDCVI',
			'JUMPA DI KANTIN',
			'KUNCI DI BAWAH',
			'SERONOK BELAJAR',
			'SLMTAAGEAADTN',
			'KAMIMURIDCEMERLANG',
			'PBKJAIMIIUDL',
			'BAWABUKUTEKS'
		]);
	});
	it('gives Columnar messages that need no filler letters', () => {
		for (const q of questions) {
			if (q.cipher === 'columnar') {
				expect(q.text.replace(/ /g, '').length % q.key.length).toBe(0);
			}
		}
	});
	it('accepts a lower-case answer', () => {
		expect(latihanConfig.answersEqual('jumpa di kantin', 'JUMPA DI KANTIN')).toBe(true);
	});
});
