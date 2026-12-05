<script lang="ts">
	import { columnarRows, keyOrder } from './transposition';

	let text = $state('MAKLUMAT MESYUARAT AKADEMIK');
	let typedKey = $state('BOLA');

	const key = $derived(typedKey.toUpperCase().replace(/[^A-Z]/g, ''));
	const order = $derived(keyOrder(key));
	const rows = $derived(columnarRows(text, key));
	// The columns in reading order: number 1 first.
	const columns = $derived(
		order.map((_, n) => rows.map((row) => row[order.indexOf(n + 1)]).join(''))
	);

	/** The column number being read out, to light it up in the table. */
	let lit = $state(1);
</script>

<div class="ink-card space-y-4 p-6">
	<label class="block space-y-1">
		<span class="block text-sm font-semibold">Teks biasa</span>
		<input class="input w-full font-mono uppercase" maxlength="40" bind:value={text} />
	</label>
	<label class="block space-y-1">
		<span class="block text-sm font-semibold">Kunci (satu perkataan)</span>
		<input class="input font-mono uppercase" maxlength="8" bind:value={typedKey} />
	</label>

	{#if rows.length}
		<div class="overflow-x-auto">
			<table class="mx-auto border-collapse text-center font-mono">
				<caption class="sr-only">Jadual Columnar Transposition</caption>
				<thead>
					<tr>
						{#each key as letter, c (c)}
							<th class="border-base-300 size-9 border" scope="col">{letter}</th>
						{/each}
					</tr>
					<tr>
						{#each order as n, c (c)}
							<th class="border-base-300 border" class:bg-base-300={n === lit}>
								<button
									class="size-9 cursor-pointer font-bold underline"
									aria-pressed={n === lit}
									aria-label="Tunjuk lajur {n}"
									onclick={() => (lit = n)}>{n}</button
								>
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each rows as row, r (r)}
						<tr>
							{#each row as cell, c (c)}
								<td class="border-base-300 size-9 border" class:bg-base-300={order[c] === lit}
									>{cell}</td
								>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<p class="text-center text-sm ink-muted">
			Bilangan baris: {rows.length}. Petak kosong diisi dengan X. Tekan nombor untuk melihat
			lajurnya.
		</p>
		<div aria-live="polite">
			<span class="block text-sm font-semibold">Teks sifer (lajur 1, 2, 3, …)</span>
			<output class="bg-base-300 block rounded-xl p-3 font-mono text-lg break-all">
				{#each columns as column, n (n)}
					<span class={n + 1 === lit ? 'text-primary font-bold underline' : ''}>{column}</span>
				{/each}
			</output>
		</div>
	{:else}
		<p class="ink-muted">Taip teks dan kunci untuk membina jadual.</p>
	{/if}
</div>
