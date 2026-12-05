<script lang="ts">
	import { ALPHABET, caesarDecrypt, caesarEncrypt } from './ciphers';

	// The Caesar disk: the fixed outer ring is the plain alphabet, the inner ring
	// turns K places clockwise (the textbook's "ke kanan"), so the letter under each
	// plain letter is its cipher letter. The view slot frames one such pair, and can
	// spell out the message as the student dials each letter in turn.
	let {
		key,
		decrypting = false,
		text
	}: { key: number; decrypting?: boolean; text: string } = $props();

	const STEP = 360 / 26;
	const cipher = $derived(caesarEncrypt(ALPHABET, key));

	// Counted without wrapping, so the slot turns the short way from Z to A.
	let turn = $state(0);
	const at = $derived(((turn % 26) + 26) % 26);
	const from = $derived(decrypting ? cipher[at] : ALPHABET[at]);
	const to = $derived(decrypting ? ALPHABET[at] : cipher[at]);

	function moveTo(i: number) {
		turn += ((((i - at) % 26) + 39) % 26) - 13;
	}

	const message = $derived(text.toUpperCase());
	const result = $derived((decrypting ? caesarDecrypt : caesarEncrypt)(message, key));
	/** Where the message's letters are; spaces and digits are not stepped through. */
	const letterAt = $derived([...message.matchAll(/[A-Z]/g)].map((m) => m.index));

	/** Words are laid out whole, so a line never breaks inside one. */
	const words = $derived([...message.matchAll(/\S+/g)]);

	// Steps taken count only for the message, key and process they were taken on.
	const walking = $derived(`${decrypting} ${key} ${message}`);
	let walk = $state({ of: '', steps: 0 });
	const steps = $derived(walk.of === walking ? walk.steps : 0);

	/** The slot sits on the plain letter, which is the result when decrypting. */
	const target = $derived(
		steps < letterAt.length
			? ALPHABET.indexOf((decrypting ? result : message)[letterAt[steps]])
			: -1
	);

	/** When decrypting, the full answer is offered only after a few letters. */
	const mayReveal = $derived(!decrypting || steps >= 3);

	/** Fills in the next letter if the student has dialled the slot to it. */
	function check() {
		if (at === target) walk = { of: walking, steps: steps + 1 };
	}

	function hint() {
		moveTo(target);
		check();
	}

	/** The result letter at `i`, once its step has been taken. */
	function revealed(i: number) {
		const n = letterAt.indexOf(i);
		return n < steps ? result[i] : '_';
	}

	let dragging = $state(false);

	/** Moves the slot to the letter nearest the pointer. */
	function point(event: PointerEvent & { currentTarget: SVGSVGElement }) {
		const box = event.currentTarget.getBoundingClientRect();
		const x = event.clientX - box.left - box.width / 2;
		const y = event.clientY - box.top - box.height / 2;
		const degrees = (Math.atan2(x, -y) * 180) / Math.PI;
		moveTo((Math.round(degrees / STEP) + 26) % 26);
	}
</script>

<div class="space-y-3 text-center">
	<div class="space-y-3">
		<h3 class="font-semibold">
			Pusing kotak untuk {decrypting ? 'nyahsulit' : 'menyulitkan'} mesej
		</h3>
		<p aria-live="polite">
			{#if target >= 0}
				Cari <strong class="font-mono text-xl">{message[letterAt[steps]]}</strong> pada gelang
				{decrypting ? 'dalam' : 'luar'}.
			{:else if letterAt.length}
				✓ Siap! Anda telah {decrypting ? 'menyahsulit' : 'menyulitkan'} mesej.
			{/if}
		</p>
		{#if !decrypting && target < 0 && letterAt.length}
			<p class="text-sm">Salin teks sifer ini dan beri kepada rakan, bersama K = {key}:</p>
			<output class="bg-base-300 block rounded-xl p-3 font-mono text-lg break-words">
				{result}
			</output>
		{/if}
		<ol
			class="flex flex-wrap justify-center gap-x-4 gap-y-2 font-mono text-lg"
			aria-label="Kemajuan mesej"
		>
			{#each words as word (word.index)}
				<li class="flex gap-1">
					{#each word[0] as letter, j (j)}
						{@const i = word.index + j}
						<span
							class="w-8 rounded-lg border {letterAt[steps] === i
								? 'border-base-content border-2'
								: 'border-base-300'}"
						>
							<span class="block">{letter}</span>
							<span class="bg-base-300 block font-bold">{revealed(i)}</span>
						</span>
					{/each}
				</li>
			{/each}
		</ol>
		<div class="flex justify-center gap-2">
			<button class="btn btn-sm btn-link" disabled={target < 0} onclick={hint}> Tunjukkan </button>
			{#if mayReveal}
				<button
					class="btn btn-sm btn-outline"
					disabled={target < 0}
					onclick={() => (walk = { of: walking, steps: letterAt.length })}
				>
					Jawapan penuh
				</button>
			{/if}
			<button
				class="btn btn-sm btn-outline"
				disabled={steps === 0}
				onclick={() => (walk = { of: walking, steps: 0 })}
			>
				Mula semula
			</button>
		</div>
	</div>
	<svg
		viewBox="-160 -160 320 320"
		class="mx-auto w-full max-w-sm cursor-pointer touch-none font-mono font-bold select-none"
		role="img"
		aria-label="Cakera Caesar: {from} menjadi {to}"
		onpointerdown={(event) => {
			dragging = true;
			event.currentTarget.setPointerCapture(event.pointerId);
			point(event);
		}}
		onpointermove={(event) => dragging && point(event)}
		onpointerup={() => {
			dragging = false;
			check();
		}}
		onpointercancel={() => (dragging = false)}
	>
		<circle r="154" class="fill-base-100 stroke-base-300" />
		<circle r="122" class="fill-primary" />
		<circle r="90" class="fill-base-200" />

		{#each ALPHABET as letter, i (letter)}
			<text
				transform="rotate({i * STEP}) translate(0 -138)"
				class="fill-base-content"
				text-anchor="middle"
				dominant-baseline="central"
				font-size="17"
			>
				{letter}
			</text>
		{/each}

		<g class="turns" style:transform="rotate({key * STEP}deg)">
			{#each ALPHABET as letter, i (letter)}
				<text
					transform="rotate({i * STEP}) translate(0 -106)"
					class="fill-primary-content"
					text-anchor="middle"
					dominant-baseline="central"
					font-size="17"
				>
					{letter}
				</text>
			{/each}
		</g>

		<!-- The view slot -->
		<g class="turns" style:transform="rotate({turn * STEP}deg)">
			<rect
				x="-16"
				y="-158"
				width="32"
				height="70"
				rx="7"
				fill="none"
				class="stroke-base-content"
				stroke-width="3.5"
			/>
		</g>

		<text y="-22" text-anchor="middle" class="fill-base-content" font-size="13">K = {key}</text>
		<text y="14" text-anchor="middle" class="fill-base-content" font-size="32">{from} → {to}</text>
		<text y="40" text-anchor="middle" class="fill-base-content" font-size="11">
			{decrypting ? 'sifer → biasa' : 'biasa → sifer'}
		</text>
	</svg>

	<div class="flex justify-center gap-2">
		<button
			class="btn btn-sm btn-outline"
			onclick={() => {
				turn--;
				check();
			}}
		>
			← Huruf sebelum
		</button>
		<button
			class="btn btn-sm btn-outline"
			onclick={() => {
				turn++;
				check();
			}}
		>
			Huruf seterusnya →
		</button>
	</div>
	<p class="ink-muted text-sm">
		Gelang luar: teks biasa. Gelang dalam: teks sifer. Seret kotak atau tekan mana-mana huruf.
	</p>
	<p class="sr-only" aria-live="polite">{from} menjadi {to}</p>
</div>

<style>
	.turns {
		transition: transform 0.3s ease;
	}
	@media (prefers-reduced-motion: reduce) {
		.turns {
			transition: none;
		}
	}
</style>
