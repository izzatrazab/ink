// The Mini-game session (see CONTEXT.md): the life cycle Prime Hunt, Prime
// Breaker, Multiples Hunt and Meet Again share. A game is dealt, finished with
// stars, then followed by a new one or a Replay. The streak, unlocks, Run, sound
// setting and saved progress live here, once. Each game extends this with its
// own rules and what a tap means.

import { silent, type Sounds } from './sound';

/** Where progress and settings are kept. Both calls may throw (blocked storage); the game carries on. */
export interface GameStorage {
	read(key: string): string | null;
	write(key: string, value: string): void;
}

const browserStorage: GameStorage = {
	read: (key) => localStorage.getItem(key),
	write: (key, value) => localStorage.setItem(key, value)
};

export interface GameSessionOptions {
	storage?: GameStorage;
	/** What plays during the game. Silent unless the page passes real sounds. */
	sounds?: Sounds;
}

/** What differs between games in how progress is kept. */
export interface ProgressRules<P, U> {
	progressKey: string;
	mutedKey: string;
	parse(raw: string | null): P;
	/** What the student may play with this progress, e.g. kinds or tiers. */
	unlocked(progress: P): U[];
}

export abstract class GameSession<P, R extends { stars: number }, U> {
	#rules: ProgressRules<P, U>;
	#storage: GameStorage;
	#sounds: Sounds;

	progress = $state() as P;
	/** The score of the finished game; null while it is in play. */
	result = $state<R | null>(null);
	/** Perfect finishes in a row this visit. */
	streak = $state(0);
	/** What the last finish unlocked, until the next deal. */
	justUnlocked = $state<U | null>(null);
	/** Whether the sounds are off. */
	muted = $state(false);
	/** Correct taps in a row; a slip ends the Run. */
	combo = $state(0);
	/** The longest Run of this game. */
	bestCombo = $state(0);
	/** Whether this is a Replay: it earns stars but does not count toward progress or the streak. */
	retrying = $state(false);

	constructor(
		rules: ProgressRules<P, U>,
		{ storage = browserStorage, sounds = silent }: GameSessionOptions
	) {
		this.#rules = rules;
		this.#storage = storage;
		this.#sounds = sounds;
		this.progress = rules.parse(null);
	}

	/** Draws something new to play. */
	protected abstract dealNew(): void;
	/** Forgets what the student has done on the current deal. */
	protected abstract clearAttempt(): void;
	protected abstract score(): R;
	/** The progress after the game just finished. */
	protected abstract progressAfter(result: R): P;

	/** Reads settings of the game's own, while `start()` reads the shared ones. */
	protected loadSettings() {}

	/** Whether this finish counts toward progress, unlocks and the streak. */
	protected counts() {
		return !this.retrying;
	}

	/** Loads saved progress and settings, and deals the first game. Call from onMount. */
	start() {
		try {
			this.progress = this.#rules.parse(this.#storage.read(this.#rules.progressKey));
			this.muted = this.#storage.read(this.#rules.mutedKey) === '1';
			this.loadSettings();
		} catch {
			// storage blocked — progress and the settings just will not persist
		}
		this.deal();
	}

	next() {
		this.deal();
	}

	/** Plays the same deal again, as a Replay. */
	retry() {
		this.reset();
		this.retrying = true;
	}

	toggleMute() {
		this.muted = !this.muted;
		this.save(this.#rules.mutedKey, this.muted ? '1' : '0');
	}

	protected deal() {
		this.dealNew();
		this.reset();
	}

	/** A clean slate for whatever is now dealt. */
	protected reset() {
		this.clearAttempt();
		this.result = null;
		this.justUnlocked = null;
		this.combo = 0;
		this.bestCombo = 0;
		this.retrying = false;
	}

	protected finish() {
		const result = this.score();
		this.result = result;
		if (this.counts()) {
			const before = this.#rules.unlocked(this.progress);
			this.progress = this.progressAfter(result);
			this.streak = result.stars === 3 ? this.streak + 1 : 0;
			this.justUnlocked =
				this.#rules.unlocked(this.progress).find((u) => !before.includes(u)) ?? null;
			this.save(this.#rules.progressKey, JSON.stringify(this.progress));
		}
		this.sound((s) => s.done());
	}

	protected extendRun() {
		this.combo += 1;
		this.bestCombo = Math.max(this.bestCombo, this.combo);
	}

	protected sound(play: (sounds: Sounds) => void) {
		if (!this.muted) play(this.#sounds);
	}

	protected save(key: string, value: string) {
		try {
			this.#storage.write(key, value);
		} catch {
			// ignore
		}
	}

	protected read(key: string) {
		return this.#storage.read(key);
	}
}
