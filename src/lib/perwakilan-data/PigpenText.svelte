<script lang="ts">
	import { pigpen } from './pigpen';

	// A message drawn in Pigpen symbols, one group per word. `label` is what a
	// screen reader hears; it must not give the letters away in a question.
	let { text, label }: { text: string; label: string } = $props();
	const words = $derived(text.trim().split(/\s+/));
</script>

<span class="flex flex-wrap justify-center gap-x-6 gap-y-2" role="img" aria-label={label}>
	{#each words as word, w (w)}
		<span class="flex flex-wrap gap-1">
			{#each word as letter, i (i)}
				{@const symbol = pigpen(letter)}
				{#if symbol}
					<svg viewBox="0 0 24 24" class="size-8" aria-hidden="true">
						<path d={symbol.path} fill="none" stroke="currentColor" stroke-width="2.5" />
						{#if symbol.dot}
							<circle cx={symbol.dot[0]} cy={symbol.dot[1]} r="2.2" fill="currentColor" />
						{/if}
					</svg>
				{:else}
					<span class="font-mono text-2xl">{letter}</span>
				{/if}
			{/each}
		</span>
	{/each}
</span>
