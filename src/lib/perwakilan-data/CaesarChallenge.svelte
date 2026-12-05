<script lang="ts">
	import CaesarDisk from './CaesarDisk.svelte';
	import { caesarEncrypt } from './ciphers';

	// Decryption as discovery: the plaintext stays unseen until the student dials it
	// out. A classmate's ciphertext can be typed in instead of a prepared one.
	const secrets = [
		{ text: 'TAHNIAH ANDA BERJAYA', key: 3 },
		{ text: 'CIKGU BELANJA AIS KRIM', key: 5 },
		{ text: 'CUTI SEKOLAH BERMULA ESOK', key: 7 }
	].map((secret) => ({ key: secret.key, cipher: caesarEncrypt(secret.text, secret.key) }));

	/** An index into `secrets`, or `secrets.length` for the student's own entry. */
	let chosen = $state(0);
	let ownText = $state('');
	let ownKey = $state(3);

	const own = $derived(chosen === secrets.length);
	const cipher = $derived(own ? ownText : secrets[chosen].cipher);
	const key = $derived(own ? ownKey : secrets[chosen].key);
</script>

<div class="flex flex-wrap gap-2" role="group" aria-label="Pilih mesej">
	{#each [...secrets.map((_, i) => `Mesej ${i + 1}`), 'Mesej rakan'] as name, i (name)}
		<button
			class="btn btn-sm {chosen === i ? 'btn-primary' : 'btn-outline'}"
			aria-pressed={chosen === i}
			onclick={() => (chosen = i)}
		>
			{name}
		</button>
	{/each}
</div>

{#if own}
	<label class="block space-y-1">
		<span class="block text-sm font-semibold">Teks sifer daripada rakan</span>
		<input class="input w-full font-mono uppercase" maxlength="40" bind:value={ownText} />
	</label>
	<label class="block space-y-1">
		<span class="block text-sm font-semibold">Kunci, K = {ownKey}</span>
		<input type="range" class="accent-primary w-full" min="1" max="25" bind:value={ownKey} />
	</label>
{:else}
	<div>
		<span class="block text-sm font-semibold">Teks sifer, kunci K = {key}</span>
		<output class="bg-base-300 block rounded-xl p-3 font-mono text-lg break-words">{cipher}</output>
	</div>
{/if}

<CaesarDisk {key} text={cipher} decrypting />
