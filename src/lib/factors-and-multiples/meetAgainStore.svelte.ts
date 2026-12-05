// The rune adapter over Meet Again's rules (meetAgain.ts): one live object per game
// that a page reads and drives. It holds the current Round and the beat clock, so
// the rules stay framework-free. The clock is the global setInterval, which tests
// fake.
// The shared life cycle and storage come from gameSession.svelte.ts; storage is
// injected so tests run without a browser.
//
// The clock is a student's choice: `slow` and `normal` tick by themselves, `step`
// waits for "Next beat", so nobody is shut out of the game by speed. There is no
// Round until `start()` runs on mount (a random Round drawn during server
// rendering would not match the browser's).

import { GameSession, type GameSessionOptions, type GameStorage } from './gameSession.svelte';
import {
	BEAT_MS,
	KINDS,
	advance,
	applyRound,
	dark,
	freshPlay,
	isLit,
	lastBeat,
	makeRound,
	parseProgress,
	parseTempo,
	scoreRound,
	tap,
	unlockedKinds,
	type Kind,
	type Mistake,
	type Progress,
	type Random,
	type Round,
	type RoundPlay,
	type RoundResult,
	type Tempo
} from './meetAgain';

export const PROGRESS_KEY = 'meet-again-progress';
export const MUTED_KEY = 'meet-again-muted';
export const TEMPO_KEY = 'meet-again-tempo';
export const MUSIC_KEY = 'meet-again-music';

export type MeetAgainStorage = GameStorage;

export interface MeetAgainOptions extends GameSessionOptions {
	rng?: Random;
}

class MeetAgainGame extends GameSession<Progress, RoundResult, Kind> {
	#rng: Random;
	#timer: ReturnType<typeof setInterval> | undefined;

	kind = $state<Kind>(KINDS[0]);
	tempo = $state<Tempo>('slow');
	/** The Round's lights; empty until `start()`. */
	round = $state<Round>({ periods: [], meetings: 0 });
	play = $state<RoundPlay>(freshPlay());
	/** Whether the student has pressed Start on this Round. */
	started = $state(false);
	/** Whether a timed Round is held. */
	paused = $state(false);
	/** The last mistake, until the next meeting is caught; the page explains it. */
	lastMistake = $state<Mistake | null>(null);
	/** Music mode: each light plays its own note when it blinks, so a meeting sounds as a chord. Opt-in. */
	music = $state(false);

	constructor({ rng = Math.random, ...session }: MeetAgainOptions) {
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

	readonly beat = $derived(this.play.beat);
	readonly end = $derived(this.round.periods.length ? lastBeat(this.round) : 0);
	/** Which lights are lit on this beat, one per period. */
	readonly lit = $derived(this.round.periods.map((p) => isLit(p, this.play.beat)));
	readonly mistakes = $derived(this.play.mistakes.length);
	readonly met = $derived(this.play.met);
	readonly unlocked = $derived(unlockedKinds(this.progress));
	/** Mistake-free Rounds finished in the current kind. */
	readonly clean = $derived(this.progress[this.kind] ?? 0);
	/** Whether a Round is under way: begun, not over. */
	readonly inPlay = $derived(this.started && this.result === null);
	/** Whether the beats come by themselves. */
	readonly timed = $derived(BEAT_MS[this.tempo] !== null);

	/** Starts the Round: the first beat lights at once, then the clock (if any) takes over. */
	begin() {
		if (this.started || this.round.periods.length === 0) return;
		this.started = true;
		this.paused = false;
		this.#tick();
		this.#run();
	}

	/** Step mode: on to the next beat. */
	step() {
		if (!this.started || this.timed || this.result) return;
		this.#tick();
	}

	/** The student taps "Together!": judged against the beat now lit. */
	tapTogether() {
		if (!this.inPlay || this.paused) return;
		const { play, outcome } = tap(this.round, this.play);
		if (outcome === 'ignored') return;
		this.play = play;
		if (outcome === 'met') {
			this.lastMistake = null;
			this.sound((s) => s.success(play.met.length - 1));
		} else {
			this.lastMistake = { beat: play.beat, kind: 'early' };
			this.sound((s) => s.wrong());
		}
		if (play.done) this.finish();
	}

	/** Holds a timed Round, e.g. when the tab is hidden. */
	pause() {
		if (!this.inPlay || !this.timed || this.paused) return;
		this.#halt();
		this.paused = true;
	}

	resume() {
		if (!this.paused) return;
		this.paused = false;
		this.#run();
	}

	selectKind(kind: Kind) {
		if (!this.unlocked.includes(kind) || kind === this.kind) return;
		this.kind = kind;
		this.deal();
	}

	/** Changes the clock; held while a Round is in play so a Round is never half one speed. */
	setTempo(tempo: Tempo) {
		if (this.inPlay || tempo === this.tempo) return;
		this.tempo = tempo;
		this.save(TEMPO_KEY, tempo);
	}

	/** Switches music mode; held while a Round is in play so a Round is never half one way. */
	setMusic(on: boolean) {
		if (this.inPlay || on === this.music) return;
		this.music = on;
		this.save(MUSIC_KEY, on ? '1' : '0');
	}

	/** Ends the clock; call when the page is destroyed. */
	stop() {
		this.#halt();
	}

	#run() {
		const ms = BEAT_MS[this.tempo];
		this.#halt();
		if (ms === null || this.result) return;
		this.#timer = setInterval(() => this.#tick(), ms);
	}

	#halt() {
		clearInterval(this.#timer);
		this.#timer = undefined;
	}

	#tick() {
		const before = this.play.mistakes.length;
		this.play = advance(this.round, this.play);
		if (this.play.mistakes.length > before) {
			this.lastMistake = this.play.mistakes[this.play.mistakes.length - 1];
			this.sound((s) => s.wrong());
		} else if (!this.play.done) {
			if (this.music) {
				this.lit.forEach((on, i) => on && this.sound((s) => s.note?.(i)));
			} else {
				this.sound((s) => s.tick?.());
			}
		}
		if (this.play.done) this.finish();
	}

	protected loadSettings() {
		this.tempo = parseTempo(this.read(TEMPO_KEY));
		this.music = this.read(MUSIC_KEY) === '1';
	}

	protected dealNew() {
		this.round = makeRound(this.kind, this.#rng, this.round.periods);
	}

	/** Also stops the clock, so no beat from the last attempt arrives in the next. */
	protected clearAttempt() {
		this.#halt();
		this.play = freshPlay();
		this.started = false;
		this.paused = false;
		this.lastMistake = null;
	}

	protected score() {
		return scoreRound(this.play.mistakes.length);
	}

	protected progressAfter(result: RoundResult) {
		return applyRound(this.progress, this.kind, result.mistakes);
	}

	protected finish() {
		this.#halt();
		super.finish();
	}
}

export type StartedMeetAgain = MeetAgainGame;

/** Starts a Meet Again game; call `start()` once mounted and `stop()` when destroyed. */
export function startMeetAgain(options: MeetAgainOptions = {}): StartedMeetAgain {
	return new MeetAgainGame(options);
}

/** Why a mistake was a mistake, in numbers the page can word: the dark light, or the meeting that passed. */
export function explainMistake(round: Round, m: Mistake) {
	return m.kind === 'early'
		? { kind: 'early' as const, beat: m.beat, off: dark(round.periods, m.beat) }
		: { kind: 'missed' as const, beat: m.beat, off: null };
}
