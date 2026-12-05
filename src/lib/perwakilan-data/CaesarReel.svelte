<script lang="ts">
	import { caesarEncrypt } from './ciphers';

	// The cipher reel: one column per letter of a short word. The student rolls each
	// column until its middle letter is the cipher letter. The number above counts
	// the places rolled, so the key shows up as the same number on every column.
	let typed = $state('SEKOLAH');
	let key = $state(3);

	const MAX = 7;
	/** Pixels of dragging that roll a column by one letter. */
	const NOTCH = 32;

	const word = $derived(
		typed
			.toUpperCase()
			.replace(/[^A-Z]/g, '')
			.slice(0, MAX)
	);
	const answer = $derived(caesarEncrypt(word, key));

	// Rolls count only for the word and key they were made on.
	const rolling = $derived(`${key} ${word}`);
	let rolled = $state<{ of: string; places: number[] }>({ of: '', places: [] });
	const places = $derived(
		[...word].map((_, i) => (rolled.of === rolling && rolled.places[i]) || 0)
	);

	/** The letter `n` places below `letter` on the reel (above, when negative). */
	const along = (letter: string, n: number) => caesarEncrypt(letter, -n);
	const solved = $derived([...word].map((letter, i) => along(letter, places[i]) === answer[i]));
	const done = $derived(word.length > 0 && solved.every(Boolean));

	function set(i: number, n: number) {
		rolled = { of: rolling, places: places.with(i, n % 26) };
	}
	/** Height of one letter on the reel, matching the `h-10` rows. */
	const ROW = 40;
	let strips = $state<HTMLElement[]>([]);

	/** Moves a column by one or more letters, sliding the letters into place. */
	function roll(i: number, by: number) {
		set(i, places[i] + by);
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		strips[i]?.animate(
			[{ transform: `translateY(${Math.sign(by) * ROW}px)` }, { transform: 'translateY(0)' }],
			{ duration: 160, easing: 'ease-out' }
		);
	}

	let spinning: ReturnType<typeof setInterval> | undefined;
	const stop = () => clearInterval(spinning);

	/** Spins every unfinished column, a letter at a time, until each is right. */
	function reveal() {
		stop();
		spinning = setInterval(() => {
			solved.forEach((right, i) => right || roll(i, -1));
			if (done) stop();
		}, 170);
	}

	// A new word or key, or leaving the page, ends the spin.
	$effect(() => {
		void rolling;
		return stop;
	});

	let columns = $state<HTMLElement[]>([]);

	function press(event: KeyboardEvent, i: number) {
		const moves: Record<string, () => void> = {
			ArrowUp: () => roll(i, -1),
			ArrowDown: () => roll(i, 1),
			ArrowLeft: () => columns[i - 1]?.focus(),
			ArrowRight: () => columns[i + 1]?.focus()
		};
		if (!(event.key in moves)) return;
		event.preventDefault();
		moves[event.key]();
	}

	let dragFrom: number | null = null;

	/** Dragging down pulls the letter above into the middle, like a real reel. */
	function drag(event: PointerEvent, i: number) {
		if (dragFrom === null) return;
		const notches = Math.trunc((event.clientY - dragFrom) / NOTCH);
		if (notches === 0) return;
		dragFrom += notches * NOTCH;
		roll(i, -notches);
	}
</script>

<div class="flex flex-wrap items-end gap-4">
	<label class="block space-y-1">
		<span class="block text-sm font-semibold">Perkataan (maksimum {MAX} huruf)</span>
		<input class="input w-44 font-mono uppercase" maxlength={MAX} bind:value={typed} />
	</label>
	<div class="space-y-1" role="group" aria-label="Kunci">
		<span class="block text-sm font-semibold">Kunci, K</span>
		<div class="flex items-center gap-2">
			<button
				class="btn btn-sm btn-outline"
				aria-label="Kurangkan kunci"
				disabled={key <= 1}
				onclick={() => key--}
			>
				−
			</button>
			<span class="w-8 text-center font-mono text-xl font-bold">{key}</span>
			<button
				class="btn btn-sm btn-outline"
				aria-label="Tambahkan kunci"
				disabled={key >= 25}
				onclick={() => key++}
			>
				+
			</button>
		</div>
	</div>
</div>

<div class="flex justify-center gap-1 font-mono select-none">
	{#each word as letter, i (i)}
		<div class="flex w-11 min-w-0 flex-col items-center">
			<span class="ink-muted text-sm" aria-hidden="true">
				{places[i] > 0 ? `+${places[i]}` : places[i]}
			</span>
			<button
				class="btn btn-sm btn-ghost w-full"
				tabindex="-1"
				aria-label="Lajur {i + 1}: huruf di atas"
				onclick={() => roll(i, -1)}
			>
				▲
			</button>
			<div
				bind:this={columns[i]}
				class="w-full cursor-grab touch-none rounded-lg text-center"
				role="spinbutton"
				tabindex="0"
				aria-label="Lajur {i + 1}, huruf asal {letter}"
				aria-valuenow={places[i]}
				aria-valuetext={along(letter, places[i])}
				onkeydown={(event) => press(event, i)}
				onpointerdown={(event) => {
					stop();
					dragFrom = event.clientY;
					event.currentTarget.setPointerCapture(event.pointerId);
					event.currentTarget.focus();
				}}
				onpointermove={(event) => drag(event, i)}
				onpointerup={() => (dragFrom = null)}
				onpointercancel={() => (dragFrom = null)}
			>
				<div class="relative h-50 overflow-hidden">
					<!-- The band stays put while the letters slide through it. -->
					<div
						class="border-primary absolute inset-x-0 top-20 h-10 border-y-2 {solved[i]
							? 'bg-primary'
							: ''}"
					></div>
					<!-- One spare letter at each end fills the gap during a slide. -->
					<div bind:this={strips[i]} class="relative -mt-10">
						{#each [-3, -2, -1, 0, 1, 2, 3] as n (n)}
							<span
								class="block h-10 leading-10 {n === 0
									? `text-3xl font-bold ${solved[i] ? 'text-primary-content' : ''}`
									: `text-2xl ${Math.abs(n) === 1 ? 'opacity-60' : 'opacity-25'}`}"
							>
								{along(letter, places[i] + n)}
							</span>
						{/each}
					</div>
				</div>
			</div>
			<button
				class="btn btn-sm btn-ghost w-full"
				tabindex="-1"
				aria-label="Lajur {i + 1}: huruf di bawah"
				onclick={() => roll(i, 1)}
			>
				▼
			</button>
		</div>
	{/each}
</div>

<div class="space-y-1 text-center font-mono" aria-live="polite">
	<p class="text-sm font-semibold">Teks biasa → teks sifer (K = {key})</p>
	<p class="text-2xl font-bold tracking-widest break-all">
		{word} → {[...answer].map((c, i) => (solved[i] ? c : '?')).join('')}
	</p>
	{#if done}
		<p class="font-semibold">✓ Siap! Perhatikan nombor di atas setiap lajur. Apakah polanya?</p>
	{/if}
</div>

<div class="flex justify-center gap-2">
	<button class="btn btn-sm btn-outline" disabled={done || !word} onclick={reveal}>
		Tunjuk jawapan
	</button>
	<button
		class="btn btn-sm btn-outline"
		onclick={() => {
			stop();
			rolled = { of: '', places: [] };
		}}
	>
		Mula semula
	</button>
</div>
<p class="ink-muted text-center text-sm">
	Seret lajur atau tekan ▲ ▼. Papan kekunci: ↑ ↓ menggerakkan lajur, ← → menukar lajur.
</p>
