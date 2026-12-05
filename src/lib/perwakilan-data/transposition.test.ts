import { describe, expect, it } from 'vitest';
import {
	columnarDecrypt,
	columnarEncrypt,
	keyOrder,
	railDecrypt,
	railEncrypt
} from './transposition';

// Every expected string here is printed in the textbook (Form 3, Bab 2).
describe('Columnar Transposition', () => {
	it('numbers the key letters alphabetically', () => {
		expect(keyOrder('BOLA')).toEqual([2, 4, 3, 1]);
		expect(keyOrder('PINTU')).toEqual([3, 1, 2, 4, 5]);
		expect(keyOrder('TIKAR')).toEqual([5, 2, 3, 1, 4]);
		expect(keyOrder('ABA')).toEqual([1, 3, 2]);
	});
	it('encrypts Contoh 2.3, with the book’s filler letters', () => {
		expect(columnarEncrypt('MAKLUMAT MESYUARAT AKADEMIK', 'BOLA', 'XTZ')).toBe(
			'LTYAAIZMUMUTDKKASRKMTAMEAAEX'
		);
	});
	it('encrypts Contoh 2.6, filling with X by default', () => {
		expect(columnarEncrypt('JAGA KEBERSIHAN KELAS', 'TIKAR')).toBe('ARNSABHLGEAAKSKXJEIE');
	});
	it('decrypts Contoh 2.4', () => {
		expect(columnarDecrypt('EIEALANPKIAKSADMOPAEPNSXRNEBEX', 'PINTU')).toBe(
			'SENARAIPENDEKPEMAINBOLASEPAKXX'
		);
	});
});

describe('Rail Fence', () => {
	it('encrypts Rajah 2.9, ignoring spaces and keeping digits', () => {
		expect(railEncrypt('JUMPA DI PINTU 1 PUKUL 1', 2)).toBe('JMAIIT1UU1UPDPNUPKL');
	});
	it('encrypts Contoh 2.6', () => {
		expect(railEncrypt('JAGA KEBERSIHAN KELAS', 4)).toBe('JBASAEEHNAGKRIKLASE');
	});
	it('decrypts Contoh 2.5', () => {
		expect(railDecrypt('KMDENAIUICMRAGMREL', 3)).toBe('KAMIMURIDCEMERLANG');
	});
});
