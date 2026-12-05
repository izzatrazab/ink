// The rune adapter over Multiples Hunt's rules (multiplesHunt.ts): one live object
// per game that a page reads and drives. It holds the current Board and what has
// been tapped, so the rules stay framework-free.
// The shared life cycle and storage come from gameSession.svelte.ts; storage is
// injected so tests run without a browser.
//
// There is no Board until `start()` runs on mount: a random Board drawn during
// server rendering would not match the one the browser draws.

import { GameSession, type GameSessionOptions, type GameStorage } from './gameSession.svelte';
import {
	KINDS,
	applyBoard,
	freshPlay,
	isComplete,
	makeRound,
	multiplesOn,
	parseProgress,
	scoreBoard,
	tapNumber,
	unlockedKinds,
	type BoardPlay,
	type BoardResult,
	type Kind,
	type Progress,
	type Random,
	type Round
} from './multiplesHunt';

export const PROGRESS_KEY = 'multiples-hunt-progress';
export const MUTED_KEY = 'multiples-hunt-muted';

export type MultiplesHuntStorage = GameStorage;

export interface MultiplesHuntOptions extends GameSessionOptions {
	rng?: Random;
}

class MultiplesHuntGame extends GameSession<Progress, BoardResult, Kind> {
	#rng: Random;

	/** The kind being played. */
	kind = $state<Kind>(KINDS[0]);
	/** The numbers to be a multiple of; empty until `start()`. */
	set = $state<number[]>([]);
	/** The Board's numbers; empty until `start()`. */
	board = $state<number[]>([]);
	/** What has been tapped on this Board so far. */
	play = $state<BoardPlay>(freshPlay());
	/** The number tapped wrongly last, until the next multiple is found; the page explains it. */
	lastWrong = $state<number | null>(null);

	constructor({ rng = Math.random, ...session }: MultiplesHuntOptions) {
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

	readonly #round = $derived<Round>({ set: this.set, board: this.board });
	/** Multiples found on this Board, in the order tapped. */
	readonly found = $derived(this.play.found);
	/** Numbers tapped by mistake on this Board. */
	readonly wrong = $derived(this.play.wrong);
	/** The kinds the student may play. */
	readonly unlocked = $derived(unlockedKinds(this.progress));
	/** Mistake-free Boards finished in the current kind. */
	readonly clean = $derived(this.progress[this.kind] ?? 0);
	/** Multiples on the current Board. */
	readonly multiples = $derived(multiplesOn(this.#round));
	/** Multiples still to find on this Board. */
	readonly left = $derived(this.multiples.length - this.play.found.length);
	/** Whether the student has begun tapping a Board they have not finished. */
	readonly inPlay = $derived(
		this.result === null && this.play.found.length + this.play.wrong.length > 0
	);

	/** Judges a tap at once. */
	tap(n: number) {
		if (this.result || this.board.length === 0) return;
		const { play, outcome } = tapNumber(this.#round, this.play, n);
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
		if (isComplete(this.#round, play)) this.finish();
	}

	/** Switches kind and deals a Board from it; a locked kind is ignored. */
	selectKind(kind: Kind) {
		if (!this.unlocked.includes(kind) || kind === this.kind) return;
		this.kind = kind;
		this.deal();
	}

	protected dealNew() {
		const round = makeRound(this.kind, this.#rng, this.set);
		this.set = round.set;
		this.board = round.board;
	}

	protected clearAttempt() {
		this.play = freshPlay();
		this.lastWrong = null;
	}

	protected score() {
		return scoreBoard(this.play.wrong.length);
	}

	protected progressAfter(result: BoardResult) {
		return applyBoard(this.progress, this.kind, result.mistakes);
	}
}

export type StartedMultiplesHunt = MultiplesHuntGame;

/** Starts a Multiples Hunt game; call `start()` once mounted. */
export function startMultiplesHunt(options: MultiplesHuntOptions = {}): StartedMultiplesHunt {
	return new MultiplesHuntGame(options);
}
