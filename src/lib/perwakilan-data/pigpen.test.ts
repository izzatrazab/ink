import { describe, expect, it } from 'vitest';
import { ALPHABET } from './ciphers';
import { pigpen } from './pigpen';

describe('Pigpen symbols (Jadual 2.2)', () => {
	it('gives every letter its own symbol', () => {
		const symbols = [...ALPHABET].map((c) => JSON.stringify(pigpen(c)));
		expect(new Set(symbols).size).toBe(26);
	});
	it('draws the grid cells and the crosses', () => {
		expect(pigpen('A')).toEqual({ path: 'M20 4V20H4', dot: undefined });
		expect(pigpen('E')?.path).toBe('M4 4H20V20H4Z');
		expect(pigpen('J')).toEqual({ path: 'M20 4V20H4', dot: [12, 12] });
		expect(pigpen('S')?.path).toBe('M4 7L12 17L20 7');
		expect(pigpen('W')?.dot).toBeDefined();
	});
	it('has no symbol for a space or digit', () => {
		expect(pigpen(' ')).toBeUndefined();
		expect(pigpen('1')).toBeUndefined();
	});
});
