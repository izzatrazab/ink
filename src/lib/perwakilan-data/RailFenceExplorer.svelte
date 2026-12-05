<script lang="ts">
	import { railEncrypt, zigzag } from './transposition';

	let text = $state('JUMPA DI PINTU 1');
	let rails = $state(2);

	const message = $derived(text.toUpperCase().replace(/\s/g, ''));
	const rail = $derived(zigzag(message.length, rails));
</script>

<div class="ink-card space-y-4 p-6">
	<label class="block space-y-1">
		<span class="block text-sm font-semibold">Teks biasa</span>
		<input class="input w-full font-mono uppercase" maxlength="30" bind:value={text} />
	</label>
	<label class="block space-y-1">
		<span class="block text-sm font-semibold">Kunci (bilangan baris) = {rails}</span>
		<input type="range" class="accent-primary w-full" min="2" max="5" bind:value={rails} />
	</label>

	<div class="overflow-x-auto">
		<table class="mx-auto border-collapse text-center font-mono">
			<caption class="sr-only">Corak zig-zag Rail Fence</caption>
			<tbody>
				{#each Array(rails).keys() as r (r)}
					<tr>
						{#each message as letter, i (i)}
							<td class="border-base-300 h-8 w-7 min-w-7 border" class:bg-base-300={rail[i] === r}
								>{rail[i] === r ? letter : ''}</td
							>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<div aria-live="polite">
		<span class="block text-sm font-semibold">Teks sifer (baris demi baris)</span>
		<output class="bg-base-300 block min-h-12 rounded-xl p-3 font-mono text-lg break-all"
			>{railEncrypt(text, rails)}</output
		>
	</div>
</div>
