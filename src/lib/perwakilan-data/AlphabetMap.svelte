<script lang="ts">
	import { ALPHABET } from './ciphers';

	// The substitution table: each plain letter above the cipher letter it becomes.
	// The pairs wrap as units, so the table reads the same on a narrow phone.
	let { encrypt, label }: { encrypt: (text: string) => string; label: string } = $props();
	const cipher = $derived(encrypt(ALPHABET));
</script>

<ul class="flex flex-wrap justify-center gap-1 font-mono" aria-label={label}>
	{#each ALPHABET as plain, i (plain)}
		<li class="border-base-300 w-8 overflow-hidden rounded-lg border text-center">
			<span class="bg-base-100 block py-1">{plain}</span>
			<span class="sr-only">→</span>
			<span class="bg-primary text-primary-content block py-1 font-bold">{cipher[i]}</span>
		</li>
	{/each}
</ul>
