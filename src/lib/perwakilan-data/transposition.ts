// The two Transposition ciphers: letters keep their identity and only change
// place. Spaces are dropped before encrypting, as the textbook does.

const letters = (text: string) => text.toUpperCase().replace(/\s/g, '');

/** The number written under each key letter: its place in alphabetical order,
 *  repeats numbered left to right. */
export function keyOrder(key: string): number[] {
	const sorted = [...letters(key)].map((c, i) => ({ c, i })).sort((a, b) => a.c.localeCompare(b.c));
	const order: number[] = [];
	sorted.forEach(({ i }, rank) => (order[i] = rank + 1));
	return order;
}

/** The table the message is written into, row by row; empty cells take `filler`. */
export function columnarRows(text: string, key: string, filler = 'X'): string[][] {
	const width = letters(key).length;
	if (!width) return [];
	let message = letters(text);
	const missing = (width - (message.length % width)) % width;
	message += filler.repeat(missing).slice(0, missing);
	return Array.from({ length: message.length / width }, (_, r) => [
		...message.slice(r * width, (r + 1) * width)
	]);
}

export function columnarEncrypt(text: string, key: string, filler = 'X'): string {
	const rows = columnarRows(text, key, filler);
	const order = keyOrder(key);
	return order
		.map((_, n) => {
			const column = order.indexOf(n + 1);
			return rows.map((row) => row[column]).join('');
		})
		.join('');
}

/** Undoes `columnarEncrypt`; the filler letters stay at the end of the result. */
export function columnarDecrypt(cipher: string, key: string): string {
	const text = letters(cipher);
	const order = keyOrder(key);
	const height = Math.ceil(text.length / order.length);
	let plain = '';
	for (let r = 0; r < height; r++) {
		for (const n of order) plain += text[(n - 1) * height + r] ?? '';
	}
	return plain;
}

/** The rail (row, from 0) each of `length` letters falls on, zig-zagging over `rails`. */
export function zigzag(length: number, rails: number): number[] {
	const period = Math.max(1, 2 * (rails - 1));
	return Array.from({ length }, (_, i) => Math.min(i % period, period - (i % period)));
}

/** The letter positions in the order they are read off: rail by rail. */
function railReading(length: number, rails: number): number[] {
	const rail = zigzag(length, rails);
	return rail.map((_, i) => i).sort((a, b) => rail[a] - rail[b] || a - b);
}

export function railEncrypt(text: string, rails: number): string {
	const message = letters(text);
	return railReading(message.length, rails)
		.map((i) => message[i])
		.join('');
}

export function railDecrypt(cipher: string, rails: number): string {
	const text = letters(cipher);
	const plain: string[] = [];
	railReading(text.length, rails).forEach((position, i) => (plain[position] = text[i]));
	return plain.join('');
}
