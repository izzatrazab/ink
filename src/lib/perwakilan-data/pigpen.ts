// Pigpen symbols as the textbook draws them (Jadual 2.2), in a 24×24 box: A–I are
// the cells of a noughts-and-crosses grid, J–R the same with a dot, S–V the four
// parts of a cross, W–Z the same with a dot.

import { ALPHABET } from './ciphers';

export interface PigpenSymbol {
	/** SVG path data for the lines. */
	path: string;
	/** Centre of the dot, if the letter has one. */
	dot?: [number, number];
}

const cells = [
	'M20 4V20H4', // A
	'M4 4V20H20V4', // B
	'M4 4V20H20', // C
	'M4 4H20V20H4', // D
	'M4 4H20V20H4Z', // E
	'M20 4H4V20H20', // F
	'M4 4H20V20', // G
	'M4 20V4H20V20', // H
	'M4 20V4H20' // I
];

const wedges: Required<PigpenSymbol>[] = [
	{ path: 'M4 7L12 17L20 7', dot: [12, 8] }, // S, W
	{ path: 'M7 4L17 12L7 20', dot: [8, 12] }, // T, X
	{ path: 'M17 4L7 12L17 20', dot: [16, 12] }, // U, Y
	{ path: 'M4 17L12 7L20 17', dot: [12, 16] } // V, Z
];

export function pigpen(letter: string): PigpenSymbol | undefined {
	const i = letter.length === 1 ? ALPHABET.indexOf(letter.toUpperCase()) : -1;
	if (i < 0) return undefined;
	if (i < 18) return { path: cells[i % 9], dot: i < 9 ? undefined : [12, 12] };
	const wedge = wedges[(i - 18) % 4];
	return { path: wedge.path, dot: i < 22 ? undefined : wedge.dot };
}
