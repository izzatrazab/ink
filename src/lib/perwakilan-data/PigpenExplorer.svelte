<script lang="ts">
	import { ALPHABET } from './ciphers';
	import PigpenText from './PigpenText.svelte';

	let text = $state('SELAMAT PAGI');
</script>

<div class="ink-card space-y-4 p-6">
	<ul class="flex flex-wrap justify-center gap-1" aria-label="Jadual simbol Pigpen">
		{#each ALPHABET as letter (letter)}
			<li class="border-base-300 flex w-11 flex-col items-center rounded-lg border py-1">
				<span class="font-mono text-sm">{letter}</span>
				<PigpenText text={letter} label="simbol {letter}" />
			</li>
		{/each}
	</ul>
	<label class="block space-y-1">
		<span class="block text-sm font-semibold">Teks biasa</span>
		<input class="input w-full font-mono uppercase" maxlength="30" bind:value={text} />
	</label>
	<div aria-live="polite">
		<span class="block text-sm font-semibold">Teks sifer</span>
		<div class="bg-base-300 min-h-14 rounded-xl p-3">
			<PigpenText {text} label="Mesej dalam simbol Pigpen" />
		</div>
	</div>
</div>
