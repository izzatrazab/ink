import { describe, expect, it, vi } from 'vitest';
import { GameSession, type GameSessionOptions, type GameStorage } from './gameSession.svelte';
import type { Sounds } from './sound';

// The shared life cycle, tested once through the smallest possible game: each
// finish is perfect or not, and a second clean finish unlocks 'hard'.

type Level = 'easy' | 'hard';

class CoinGame extends GameSession<number, { stars: number }, Level> {
	stars = 3;
	deals = 0;

	constructor(options: GameSessionOptions = {}) {
		super(
			{
				progressKey: 'coin-progress',
				mutedKey: 'coin-muted',
				parse: (raw) => Number(raw ?? 0),
				unlocked: (clean) => (clean >= 2 ? ['easy', 'hard'] : ['easy'])
			},
			options
		);
	}

	play(stars = 3) {
		this.stars = stars;
		this.extendRun();
		this.finish();
	}

	protected dealNew() {
		this.deals += 1;
	}
	protected clearAttempt() {}
	protected score() {
		return { stars: this.stars };
	}
	protected progressAfter({ stars }: { stars: number }) {
		return stars === 3 ? this.progress + 1 : this.progress;
	}
}

const memory = () => {
	const box = new Map<string, string>();
	const storage: GameStorage = {
		read: (key) => box.get(key) ?? null,
		write: (key, value) => void box.set(key, value)
	};
	return { box, storage };
};

const spy = () => ({ success: vi.fn(), wrong: vi.fn(), done: vi.fn() }) satisfies Sounds;

const make = (options: GameSessionOptions = {}) => {
	const g = new CoinGame({ storage: memory().storage, ...options });
	g.start();
	return g;
};

describe('GameSession', () => {
	it('saves progress on a finish and loads it on the next visit', () => {
		const { box, storage } = memory();
		make({ storage }).play();
		expect(box.get('coin-progress')).toBe('1');
		expect(make({ storage }).progress).toBe(1);
	});

	it('counts perfect finishes in a row', () => {
		const g = make();
		g.play();
		g.next();
		g.play();
		expect(g.streak).toBe(2);
		g.next();
		g.play(2);
		expect(g.streak).toBe(0);
	});

	it('announces an unlock until the next deal', () => {
		const g = make();
		g.play();
		expect(g.justUnlocked).toBeNull();
		g.next();
		g.play();
		expect(g.justUnlocked).toBe('hard');
		g.next();
		expect(g.justUnlocked).toBeNull();
	});

	it('never counts a Replay toward progress, unlocks or the streak', () => {
		const g = make();
		g.play();
		g.retry();
		expect(g.result).toBeNull();
		g.play();
		expect(g.result).toEqual({ stars: 3 });
		expect([g.progress, g.streak, g.justUnlocked]).toEqual([1, 1, null]);
		expect(g.deals).toBe(1);
	});

	it('starts each deal and Replay with an empty Run', () => {
		const g = make();
		g.play();
		expect(g.bestCombo).toBe(1);
		g.retry();
		expect([g.combo, g.bestCombo]).toEqual([0, 0]);
		g.next();
		expect(g.retrying).toBe(false);
	});

	it('is silent while muted, and remembers the setting', () => {
		const sounds = spy();
		const { storage } = memory();
		const g = make({ sounds, storage });
		g.toggleMute();
		g.play();
		expect(sounds.done).not.toHaveBeenCalled();
		expect(make({ storage }).muted).toBe(true);
	});

	it('carries on when storage is blocked', () => {
		const blocked = () => {
			throw new Error('blocked');
		};
		const g = make({ storage: { read: blocked, write: blocked } });
		expect(g.deals).toBe(1);
		g.toggleMute();
		g.play();
		expect(g.progress).toBe(1);
	});
});
