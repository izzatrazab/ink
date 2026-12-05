// The chapter's cipher rules, pure and framework-free. Messages are upper-cased;
// anything that is not A–Z (spaces, digits) is left as it is.
//
// Caesar follows the textbook's lesson pages: with key K the cipher alphabet is
// the plain alphabet shifted K places to the right, so for K = 5, A becomes V
// (Rajah 2.7). This is the opposite of the common convention (A → F).

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Replaces every letter by `swap(its position 0–25)`. */
function mapLetters(text: string, swap: (i: number) => number): string {
	return text.toUpperCase().replace(/[A-Z]/g, (c) => ALPHABET[swap(ALPHABET.indexOf(c))]);
}

const wrap = (i: number) => ((i % 26) + 26) % 26;

export function caesarEncrypt(text: string, key: number): string {
	return mapLetters(text, (i) => wrap(i - key));
}

export function caesarDecrypt(text: string, key: number): string {
	return mapLetters(text, (i) => wrap(i + key));
}

/** Reverse cipher by alphabet (A ↔ Z, B ↔ Y, …). Its own inverse. */
export function atbash(text: string): string {
	return mapLetters(text, (i) => 25 - i);
}

const backwards = (text: string) => [...text].reverse().join('');

/** Reverse cipher by word: each word is spelled backwards, in place. Its own inverse. */
export function reverseEachWord(text: string): string {
	return text.toUpperCase().split(' ').map(backwards).join(' ');
}

/** Reverse cipher over the whole message. Its own inverse. */
export function reverseMessage(text: string): string {
	return backwards(text.toUpperCase());
}

export const reverseKinds = {
	abjad: atbash,
	perkataan: reverseEachWord,
	mesej: reverseMessage
} as const;

export type ReverseKind = keyof typeof reverseKinds;

/** Whether `typed` is the `expected` message: case and surplus spaces do not
 *  matter. Where the expected message has no spaces at all (the transposition
 *  ciphers drop them), any spaces the student types are ignored too. */
export function sameMessage(typed: string, expected: string): boolean {
	const tidy = (s: string) => s.trim().replace(/\s+/g, ' ').toUpperCase();
	const want = tidy(expected);
	const got = tidy(typed);
	return (want.includes(' ') ? got : got.replace(/ /g, '')) === want;
}
