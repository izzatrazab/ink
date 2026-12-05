<script lang="ts">
	import LessonShell from '#lib/transformasi/LessonShell.svelte';
	import ChoiceLatihan from '#lib/perwakilan-data/ChoiceLatihan.svelte';
	import { processQuestions } from '#lib/perwakilan-data/choiceQuiz.ts';
	import { caesarDecrypt, caesarEncrypt } from '#lib/perwakilan-data/ciphers.ts';

	let message = $state('SELAMAT DATANG');
	let senderKey = $state(3);
	let receiverKey = $state(3);
	const sent = $derived(caesarEncrypt(message, senderKey));
	const received = $derived(caesarDecrypt(sent, receiverKey));
</script>

<LessonShell
	chapter="perwakilan-data"
	number="2.1.2"
	description="Teks biasa, teks sifer, kunci, penyulitan dan nyahsulit."
	prev={{ href: '/perwakilan-data/2-1-1', label: '← 2.1.1' }}
	next={{ href: '/perwakilan-data/2-1-3', label: '2.1.3 Kaedah Sifer →' }}
>
	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Penyulitan dan nyahsulit</h2>
		<p class="leading-relaxed">
			<strong>Penyulitan</strong> (<em>encryption</em>) menukar <strong>teks biasa</strong>
			(<em>plaintext</em>) kepada <strong>teks sifer</strong> (<em>ciphertext</em>) yang tidak
			bermakna. <strong>Nyahsulit</strong> (<em>decryption</em>) menukarnya semula. Pasangan
			algoritma yang melakukan kedua-duanya dipanggil <strong>sifer</strong> (<em>cipher</em>), dan
			ia menggunakan <strong>kunci</strong> (<em>key</em>) yang hanya diketahui oleh penghantar dan
			penerima.
		</p>
		<p class="leading-relaxed">
			Cuba di bawah (menggunakan Caesar Cipher). Apa yang berlaku jika kunci penerima salah?
		</p>
		<p class="ink-muted leading-relaxed">
			Mengikut buku teks (Rajah 2.7), susunan abjad dianjakkan ke kanan, jadi dengan kunci 3, huruf
			D menjadi A. Penerangan lanjut ada di 2.1.3.
		</p>

		<ol class="space-y-3">
			<li class="ink-card space-y-3 p-6">
				<h3 class="font-semibold">1. Pengirim menulis teks biasa dan memilih kunci</h3>
				<input
					class="input w-full font-mono uppercase"
					maxlength="30"
					aria-label="Teks biasa"
					bind:value={message}
				/>
				<label class="block">
					<span class="block text-sm">Kunci pengirim = {senderKey}</span>
					<input
						type="range"
						class="accent-primary w-full"
						min="1"
						max="25"
						bind:value={senderKey}
					/>
				</label>
			</li>
			<li class="ink-card space-y-2 p-6">
				<h3 class="font-semibold">2. Teks sifer dihantar</h3>
				<output class="bg-base-300 block rounded-xl p-3 font-mono text-lg break-all">{sent}</output>
			</li>
			<li class="ink-card space-y-3 p-6">
				<h3 class="font-semibold">3. Penerima menyahsulit dengan kuncinya</h3>
				<label class="block">
					<span class="block text-sm">Kunci penerima = {receiverKey}</span>
					<input
						type="range"
						class="accent-primary w-full"
						min="1"
						max="25"
						bind:value={receiverKey}
					/>
				</label>
				<div aria-live="polite" class="space-y-2">
					<output class="bg-base-300 block rounded-xl p-3 font-mono text-lg break-all">
						{received}
					</output>
					<p class="text-sm font-semibold">
						{receiverKey === senderKey
							? '✓ Kunci sepadan: mesej asal diperoleh.'
							: '✗ Kunci tidak sepadan: mesej tidak dapat difahami.'}
					</p>
				</div>
			</li>
		</ol>
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Dua jenis sifer</h2>
		<div class="grid gap-4 sm:grid-cols-2">
			<div class="ink-card space-y-2 p-6">
				<h3 class="text-lg font-semibold">Sifer kunci simetri</h3>
				<ul class="list-disc pl-5">
					<li>Kunci yang sama untuk menyulit dan menyahsulit.</li>
					<li>Termasuk semua sifer klasik.</li>
					<li>Kunci boleh berupa nombor, huruf, perkataan atau simbol.</li>
					<li>Kunci mesti dirahsiakan.</li>
				</ul>
			</div>
			<div class="ink-card space-y-2 p-6">
				<h3 class="text-lg font-semibold">Sifer kunci tidak simetri</h3>
				<ul class="list-disc pl-5">
					<li>Dua kunci: kunci awam dan kunci persendirian.</li>
					<li>Digunakan dalam sifer moden, dengan pengiraan matematik yang kompleks.</li>
					<li>Sesiapa boleh menyulit dengan kunci awam.</li>
					<li>Hanya penerima menyimpan kunci persendirian untuk menyahsulit.</li>
				</ul>
			</div>
		</div>
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Latihan: Istilah proses sifer</h2>
		<ChoiceLatihan questions={processQuestions} />
	</section>
</LessonShell>
