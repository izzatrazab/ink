import { describe, expect, it } from 'vitest';
import {
	atbash,
	caesarDecrypt,
	caesarEncrypt,
	reverseEachWord,
	reverseMessage,
	sameMessage
} from './ciphers';

// Every expected string here is printed in the textbook (Form 3, Bab 2).
describe('Reverse cipher (Jadual 2.1)', () => {
	it('reverses the alphabet', () => {
		expect(atbash('MESEJ SULIT ANDA')).toBe('NVHVQ HFORG ZMWZ');
		expect(atbash(atbash('MESEJ SULIT ANDA'))).toBe('MESEJ SULIT ANDA');
	});
	it('reverses each word', () => {
		expect(reverseEachWord('MESEJ SULIT ANDA')).toBe('JESEM TILUS ADNA');
	});
	it('reverses the whole message', () => {
		expect(reverseMessage('MESEJ SULIT ANDA')).toBe('ADNA TILUS JESEM');
		expect(reverseMessage('JAGA KEBERSIHAN KELAS')).toBe('SALEK NAHISREBEK AGAJ');
	});
});

describe('Caesar cipher, in the textbook’s direction', () => {
	it('turns A into V with key 5 (Rajah 2.7)', () => {
		expect(caesarEncrypt('ABCDEFGHI', 5)).toBe('VWXYZABCD');
	});
	it('encrypts Contoh 2.6', () => {
		expect(caesarEncrypt('JAGA KEBERSIHAN KELAS', 5)).toBe('EVBV FZWZMNDCVI FZGVN');
	});
	it('decrypts Contoh 2.1', () => {
		expect(caesarDecrypt('GRJMX AF HXKQFK', 3)).toBe('JUMPA DI KANTIN');
	});
	it('upper-cases and leaves digits and spaces alone', () => {
		expect(caesarEncrypt('pintu 1', 0)).toBe('PINTU 1');
	});
});

describe('sameMessage', () => {
	it('ignores case and extra spaces, not word breaks', () => {
		expect(sameMessage('  jumpa  di kantin ', 'JUMPA DI KANTIN')).toBe(true);
		expect(sameMessage('JUMPADI KANTIN', 'JUMPA DI KANTIN')).toBe(false);
	});
	it('ignores typed spaces when the expected message has none', () => {
		expect(sameMessage('kami murid', 'KAMIMURID')).toBe(true);
	});
});
