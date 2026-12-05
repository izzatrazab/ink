// The rune adapter over Prime Hunt's rules (primeHunt.ts): one live object per
// game that a page reads and drives. It holds the current Board and what has been
// tapped, so the rules stay framework-free.
// The shared life cycle and storage come from gameSession.svelte.ts; storage is
// injected so tests run without a browser.
//
// There is no Board until `start()` runs on mount: a random Board drawn during
// server rendering would not match the one the browser draws.

import { isPrime } from './numbers';
import { GameSession, type GameSessionOptions, type GameStorage } from './gameSession.svelte';
import {
	TIERS,
	applyBoard,
	freshPlay,
	isComplete,
	isKnown,
	makeBoard,
	parseProgress,
	scoreBoard,
	tapNumber,
	tierPrimes,
	unlockedTiers,
	type BoardPlay,
	type BoardResult,
	type Progress,
	type Random,
	type Tier
} from './primeHunt';

export const PROGRESS_KEY = 'prime-hunt-progress';
export const MUTED_KEY = 'prime-hunt-muted';

export type PrimeHuntStorage = GameStorage;

export interface PrimeHuntOptions extends GameSessionOptions {
	rng?: Random;
}

class PrimeHuntGame extends GameSession<Progress, BoardResult, Tier> {
	#rng: Random;

	/** The tier being played, as its largest number. */
	tier = $state<Tier>(TIERS[0]);
	/** The Board's numbers; empty until `start()`. */
	board = $state<number[]>([]);
	/** What has been tapped on this Board so far. */
	play = $state<BoardPlay>(freshPlay());
	/** The non-prime tapped last, until the next prime is found; the page explains it. */
	lastWrong = $state<number | null>(null);

	constructor({ rng = Math.random, ...session }: PrimeHuntOptions) {
		super(
			{
				progressKey: PROGRESS_KEY,
				mutedKey: MUTED_KEY,
				parse: parseProgress,
				unlocked: unlockedTiers
			},
			session
		);
		this.#rng = rng;
	}

	/** Primes found on this Board, in the order tapped. */
	readonly found = $derived(this.play.found);
	/** Non-primes tapped by mistake on this Board. */
	readonly wrong = $derived(this.play.wrong);
	/** The tiers the student may play. */
	readonly unlocked = $derived(unlockedTiers(this.progress));
	/** Primes in the current tier. */
	readonly tierTotal = $derived(tierPrimes(this.tier).length);
	/** Primes in the current tier the student already knows. */
	readonly knownCount = $derived(
		tierPrimes(this.tier).filter((p) => isKnown(this.progress, p)).length
	);
	/** Primes on the current Board. */
	readonly primesOnBoard = $derived(this.board.filter(isPrime).length);
	/** Primes still to find on this Board. */
	readonly left = $derived(this.primesOnBoard - this.play.found.length);
	/** Whether the student has begun tapping a Board they have not finished. */
	readonly inPlay = $derived(
		this.result === null && this.play.found.length + this.play.wrong.length > 0
	);

	/** Judges a tap at once. */
	tap(n: number) {
		if (this.result || this.board.length === 0) return;
		const { play, outcome } = tapNumber(this.board, this.play, n);
		if (outcome === 'ignored') return;
		this.play = play;
		if (outcome === 'found') {
			this.lastWrong = null;
			this.extendRun();
			this.sound((s) => s.success(play.found.length - 1));
		} else {
			this.lastWrong = n;
			this.combo = 0;
			this.sound((s) => s.wrong());
		}
		if (isComplete(this.board, play)) this.finish();
	}

	/** Switches tier and deals a Board from it; a locked tier is ignored. */
	selectTier(max: Tier) {
		if (!this.unlocked.includes(max) || max === this.tier) return;
		this.tier = max;
		this.deal();
	}

	protected dealNew() {
		this.board = makeBoard(this.tier, this.progress, this.#rng);
	}

	protected clearAttempt() {
		this.play = freshPlay();
		this.lastWrong = null;
	}

	protected score() {
		return scoreBoard(this.play.wrong.length);
	}

	protected progressAfter() {
		return applyBoard(this.progress, this.play.clean);
	}
}

export type StartedPrimeHunt = PrimeHuntGame;

/** Starts a Prime Hunt game; call `start()` once mounted. */
export function startPrimeHunt(options: PrimeHuntOptions = {}): StartedPrimeHunt {
	return new PrimeHuntGame(options);
}
