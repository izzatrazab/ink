<script lang="ts">
	import LessonShell from '#lib/transformasi/LessonShell.svelte';
	import ChoiceLatihan from '#lib/perwakilan-data/ChoiceLatihan.svelte';
	import { situationQuestions } from '#lib/perwakilan-data/choiceQuiz.ts';
	import { caesarEncrypt, reverseMessage } from '#lib/perwakilan-data/ciphers.ts';
	import { railEncrypt } from '#lib/perwakilan-data/transposition.ts';

	const methods = [
		{
			name: 'Reverse cipher',
			key: 'Tiada',
			strength: 'Mudah dan cepat digunakan.',
			weakness: 'Mudah dinyahsulit: songsangkan sahaja.'
		},
		{
			name: 'Caesar Cipher',
			key: 'Nombor anjakan',
			strength: 'Berkunci; abjad diganti dengan abjad lain.',
			weakness: 'Kunci boleh diteka secara cuba-jaya.'
		},
		{
			name: 'Pigpen Cipher',
			key: 'Grid simbol',
			strength: 'Abjad diganti dengan simbol.',
			weakness: 'Mudah dibaca oleh sesiapa yang tahu grid simbol.'
		},
		{
			name: 'Rail Fence Cipher',
			key: 'Bilangan baris',
			strength: 'Berkunci; bilangan baris sukar diramal.',
			weakness: 'Abjad teks sifer sama dengan abjad teks biasa.'
		},
		{
			name: 'Columnar Transposition',
			key: 'Perkataan',
			strength: 'Berkunci; susunan lajur sukar diramal.',
			weakness: 'Abjad teks sifer sama dengan abjad teks biasa.'
		}
	];

	let message = $state('AKAUN KOPERASI');
	let shift = $state(3);
	let second = $state<'songsang' | 'zigzag'>('songsang');
	const step = $derived(caesarEncrypt(message, shift));
	const mixed = $derived(second === 'songsang' ? reverseMessage(step) : railEncrypt(step, 3));
</script>

<LessonShell
	chapter="perwakilan-data"
	number="2.1.4–2.1.6"
	description="Membanding kaedah sifer, memilih yang sesuai, dan mencipta kaedah sendiri."
	prev={{ href: '/perwakilan-data/2-1-3', label: '← 2.1.3 Kaedah Sifer' }}
>
	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Membanding kaedah sifer</h2>
		<ul class="grid gap-4 sm:grid-cols-2">
			{#each methods as method (method.name)}
				<li class="ink-card space-y-2 p-6">
					<h3 class="text-lg font-semibold">{method.name}</h3>
					<dl class="space-y-1">
						<div>
							<dt class="inline font-semibold">Kunci:</dt>
							<dd class="inline">{method.key}</dd>
						</div>
						<div>
							<dt class="inline font-semibold">Kekuatan:</dt>
							<dd class="inline">{method.strength}</dd>
						</div>
						<div>
							<dt class="inline font-semibold">Kelemahan:</dt>
							<dd class="inline">{method.weakness}</dd>
						</div>
					</dl>
				</li>
			{/each}
		</ul>
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Memilih kaedah terbaik</h2>
		<p class="leading-relaxed">
			Pilihan bergantung pada <strong>tahap kerahsiaan</strong> mesej. Untuk tahap
			<strong>rendah</strong>, Reverse cipher atau Pigpen Cipher memadai. Untuk tahap
			<strong>sederhana</strong> dan <strong>tinggi</strong>, pilih sifer berkunci: Caesar Cipher,
			Rail Fence Cipher atau Columnar Transposition.
		</p>
		<ChoiceLatihan questions={situationQuestions} />
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Cipta kaedah anda</h2>
		<p class="leading-relaxed">
			Anda boleh mereka sifer baharu, contohnya dengan simbol ciptaan sendiri atau dengan
			<strong>menggabungkan dua kaedah</strong>. Fikirkan kelebihan dan kelemahannya. Di bawah,
			mesej dianjak dengan Caesar Cipher, kemudian diubah sekali lagi.
		</p>
		<div class="ink-card space-y-4 p-6">
			<input
				class="input w-full font-mono uppercase"
				maxlength="30"
				aria-label="Teks biasa"
				bind:value={message}
			/>
			<label class="block">
				<span class="block text-sm font-semibold">Langkah 1: anjakan Caesar, K = {shift}</span>
				<input type="range" class="accent-primary w-full" min="1" max="25" bind:value={shift} />
			</label>
			<output class="bg-base-300 block rounded-xl p-3 font-mono break-all">{step}</output>
			<div class="flex flex-wrap items-center gap-2" role="group" aria-label="Langkah 2">
				<span class="text-sm font-semibold">Langkah 2:</span>
				<button
					class="btn btn-sm {second === 'songsang' ? 'btn-primary' : 'btn-outline'}"
					aria-pressed={second === 'songsang'}
					onclick={() => (second = 'songsang')}
				>
					Songsangkan mesej
				</button>
				<button
					class="btn btn-sm {second === 'zigzag' ? 'btn-primary' : 'btn-outline'}"
					aria-pressed={second === 'zigzag'}
					onclick={() => (second = 'zigzag')}
				>
					Zig-zag 3 baris
				</button>
			</div>
			<div aria-live="polite">
				<span class="block text-sm font-semibold">Teks sifer anda</span>
				<output class="bg-base-300 block rounded-xl p-3 font-mono text-lg break-all">
					{mixed}
				</output>
			</div>
		</div>
		<p class="ink-muted leading-relaxed">
			Cabaran: terangkan kepada rakan cara menyahsulitnya. Langkah mana yang perlu dibuat dahulu?
		</p>
	</section>
</LessonShell>
