<script lang="ts">
	import LatihanShell from '#lib/transformasi/LatihanShell.svelte';
	import { startLatihan } from '#lib/transformasi/latihan.svelte.ts';
	import { choiceConfig, type ChoiceQuestion } from './choiceQuiz';
	import { wording } from './wording';

	let { questions }: { questions: ChoiceQuestion[] } = $props();
	// A page's deck is fixed, so reading it once is enough.
	// svelte-ignore state_referenced_locally
	const latihan = startLatihan(choiceConfig, questions);
</script>

<LatihanShell {latihan} {wording}>
	{#snippet stage()}
		<p class="ink-card p-6 text-center text-lg font-semibold">{latihan.pair.prompt}</p>
	{/snippet}

	{#snippet input(answered)}
		<div class="flex flex-wrap justify-center gap-3" role="group" aria-label="Pilihan jawapan">
			{#each latihan.pair.options as option (option)}
				<button
					class="btn {latihan.committed === option ? 'btn-primary' : 'btn-outline'}"
					aria-pressed={latihan.committed === option}
					disabled={answered && latihan.committed !== option}
					onclick={() => latihan.submit(option)}
				>
					{option}
				</button>
			{/each}
		</div>
	{/snippet}

	{#snippet feedback()}
		Jawapannya ialah <strong>{latihan.pair.answer}</strong>. {latihan.pair.why}
	{/snippet}
</LatihanShell>
