// The rune adapter over Prime Breaker's rules (primeBreaker.ts): one live object
// per game that a page reads and drives. It holds the current Round and what has
// been tapped, so the rules stay framework-free.
// The shared life cycle and storage come from gameSession.svelte.ts; storage is
// injected so tests run without a browser.
//
// There is no Round until `start()` runs on mount: a random Round drawn during
// server rendering would not match the one the browser draws.

import { isDone, rowsOf, type Rejection } from './ladder';
import { GameSession, type GameSessionOptions, type GameStorage } from './gameSession.svelte';
import {
	KINDS,
	applyRound,
	freshPlay,
	makeRound,
	parseProgress,
	scoreRound,
	tapDivisor,
	unlockedKinds,
	type Kind,
	type Progress,
	type Random,
	type RoundPlay,
	type RoundResult
} from './primeBreaker';

export const PROGRESS_KEY = 'prime-breaker-progress';
export const MUTED_KEY = 'prime-breaker-muted';

export type PrimeBreakerStorage = GameStorage;

export interface PrimeBreakerOptions extends GameSessionOptions {
	rng?: Random;
}

/** The last refusal, until a prime is accepted: the row that was divided, the prime tried, and why not. */
export interface Refusal {
	before: number[];
	d: number;
	rejection: Rejection;
}

class PrimeBreakerGame extends GameSession<Progress, RoundResult, Kind> {
	#rng: Random;

	/** The kind being played. */
	kind = $state<Kind>(KINDS[0]);
	/** The Round's start row; empty until `start()`. */
	startRow = $state<number[]>([]);
	/** What has been tapped on this Round so far. */
	play = $state<RoundPlay>(freshPlay());
	/** The last refusal, cleared when a prime is accepted. */
	refusal = $state<Refusal | null>(null);
	/** Whether this Round is the student's own number: free play, never counted toward Progress. */
	own = $state(false);

	constructor({ rng = Math.random, ...session }: PrimeBreakerOptions) {
		super(
			{
				progressKey: PROGRESS_KEY,
				mutedKey: MUTED_KEY,
				parse: parseProgress,
				unlocked: unlockedKinds
			},
			session
		);
		this.#rng = rng;
	}

	/** Every row of the ladder so far, the start row first. */
	readonly rows = $derived(
		this.startRow.length ? rowsOf(this.startRow, this.play.divisors, this.kind) : []
	);
	/** The row to divide next. */
	readonly current = $derived(this.rows[this.rows.length - 1] ?? []);
	readonly divisors = $derived(this.play.divisors);
	readonly mistakes = $derived(this.play.mistakes.length);
	/** The kinds the student may play. */
	readonly unlocked = $derived(unlockedKinds(this.progress));
	/** Mistake-free Rounds finished in the current kind. */
	readonly clean = $derived(this.progress[this.kind] ?? 0);
	/** Whether the student has begun a Round they have not finished. */
	readonly inPlay = $derived(
		this.result === null && (this.play.divisors.length > 0 || this.play.mistakes.length > 0)
	);

	/** Judges a tap at once. */
	tap(d: number) {
		if (this.result || this.startRow.length === 0) return;
		const before = this.current;
		const t = tapDivisor(before, this.play, d, this.kind);
		if (t.outcome === 'ignored') return;
		this.play = t.play;
		if (t.outcome === 'refused') {
			this.refusal = { before, d, rejection: t.rejection };
			this.combo = 0;
			this.sound((s) => s.wrong());
			return;
		}
		this.refusal = null;
		this.extendRun();
		this.sound((s) => s.success(t.play.divisors.length - 1));
		if (isDone(t.next, this.kind)) this.finish();
	}

	/** Switches kind and deals a Round from it; a locked kind is ignored. */
	selectKind(kind: Kind) {
		if (!this.unlocked.includes(kind) || kind === this.kind) return;
		this.kind = kind;
		this.deal();
	}

	/** Deals a fresh Round of the same kind, abandoning the one in play. */
	skip() {
		this.deal();
	}

	/** Breaks the student's own number (already checked by `ownNumber`): prime factors, free play. */
	startOwn(n: number) {
		this.kind = 'single';
		this.startRow = [n];
		this.reset();
		this.own = true;
	}

	protected dealNew() {
		this.startRow = makeRound(this.kind, this.#rng, this.startRow);
		this.own = false;
	}

	protected clearAttempt() {
		this.play = freshPlay();
		this.refusal = null;
	}

	protected score() {
		return scoreRound(this.play.mistakes.length);
	}

	/** An Own number is free play. */
	protected counts() {
		return super.counts() && !this.own;
	}

	protected progressAfter(result: RoundResult) {
		return applyRound(this.progress, this.kind, result.mistakes);
	}
}

export type StartedPrimeBreaker = PrimeBreakerGame;

/** Starts a Prime Breaker game; call `start()` once mounted. */
export function startPrimeBreaker(options: PrimeBreakerOptions = {}): StartedPrimeBreaker {
	return new PrimeBreakerGame(options);
}
