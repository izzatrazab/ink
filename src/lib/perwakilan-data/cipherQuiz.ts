// The Latihan for 2.1.3: encrypt or decrypt a short message. The answer is always
// derived from the question by the cipher rules, never authored.

import type { LatihanConfig } from '#lib/transformasi/latihan.ts';
import {
	caesarDecrypt,
	caesarEncrypt,
	reverseKinds,
	sameMessage,
	type ReverseKind
} from './ciphers';
import { columnarDecrypt, columnarEncrypt, railDecrypt, railEncrypt } from './transposition';

export type Question =
	| { cipher: 'reverse'; kind: ReverseKind; text: string }
	| { cipher: 'caesar'; task: Task; key: number; text: string }
	// Pigpen is only decrypted here: its symbols cannot be typed. `text` is the
	// plaintext, shown to the student as symbols.
	| { cipher: 'pigpen'; text: string }
	| { cipher: 'rail'; task: Task; key: number; text: string }
	| { cipher: 'columnar'; task: Task; key: string; text: string };

export type Task = 'sulit' | 'nyahsulit';

export function correctAnswer(q: Question): string {
	// Every Reverse cipher undoes itself, so encrypting is the only task it needs.
	if (q.cipher === 'reverse') return reverseKinds[q.kind](q.text);
	if (q.cipher === 'pigpen') return q.text;
	const encrypt = q.task === 'sulit';
	if (q.cipher === 'caesar') return (encrypt ? caesarEncrypt : caesarDecrypt)(q.text, q.key);
	if (q.cipher === 'rail') return (encrypt ? railEncrypt : railDecrypt)(q.text, q.key);
	return encrypt ? columnarEncrypt(q.text, q.key) : columnarDecrypt(q.text, q.key);
}

export const questions: Question[] = [
	{ cipher: 'reverse', kind: 'mesej', text: 'SAYA TELAH BERJAYA' },
	{ cipher: 'reverse', kind: 'perkataan', text: 'JUARA IALAH KUMPULAN' },
	{ cipher: 'reverse', kind: 'abjad', text: 'SABTU PAGI' },
	{ cipher: 'caesar', task: 'sulit', key: 5, text: 'JAGA KEBERSIHAN' },
	{ cipher: 'caesar', task: 'nyahsulit', key: 3, text: 'GRJMX AF HXKQFK' },
	{ cipher: 'caesar', task: 'nyahsulit', key: 4, text: 'GQJYE ZE XWSWD' },
	{ cipher: 'pigpen', text: 'SERONOK BELAJAR' },
	{ cipher: 'rail', task: 'sulit', key: 2, text: 'SELAMAT DATANG' },
	{ cipher: 'rail', task: 'nyahsulit', key: 3, text: 'KMDENAIUICMRAGMREL' },
	// Both messages fill their tables exactly, so no filler letters are needed.
	{ cipher: 'columnar', task: 'sulit', key: 'BOLA', text: 'JUMPA DI BILIK' },
	{ cipher: 'columnar', task: 'nyahsulit', key: 'BOLA', text: 'AUSBBTWKKAUE' }
];

export const latihanConfig = {
	correctAnswer,
	answersEqual: sameMessage,
	blank: ''
} satisfies LatihanConfig<Question, string>;
