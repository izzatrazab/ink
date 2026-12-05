<script lang="ts">
	import LessonShell from '#lib/transformasi/LessonShell.svelte';
	import LatihanShell from '#lib/transformasi/LatihanShell.svelte';
	import AlphabetMap from '#lib/perwakilan-data/AlphabetMap.svelte';
	import CaesarChallenge from '#lib/perwakilan-data/CaesarChallenge.svelte';
	import CaesarDisk from '#lib/perwakilan-data/CaesarDisk.svelte';
	import CaesarReel from '#lib/perwakilan-data/CaesarReel.svelte';
	import ColumnarExplorer from '#lib/perwakilan-data/ColumnarExplorer.svelte';
	import PigpenExplorer from '#lib/perwakilan-data/PigpenExplorer.svelte';
	import PigpenText from '#lib/perwakilan-data/PigpenText.svelte';
	import RailFenceExplorer from '#lib/perwakilan-data/RailFenceExplorer.svelte';
	import {
		atbash,
		caesarEncrypt,
		reverseKinds,
		type ReverseKind
	} from '#lib/perwakilan-data/ciphers.ts';
	import { correctAnswer, latihanConfig, questions } from '#lib/perwakilan-data/cipherQuiz.ts';
	import { startLatihan } from '#lib/transformasi/latihan.svelte.ts';
	import { wording } from '#lib/perwakilan-data/wording.ts';

	// The chapter is Malay only for now; an English version would move this wording
	// into a copy table read through `chapterCopy`.
	const kindNames: Record<ReverseKind, string> = {
		abjad: 'Berdasarkan abjad',
		perkataan: 'Berdasarkan perkataan',
		mesej: 'Seluruh mesej'
	};
	const cipherNames = {
		caesar: 'Caesar Cipher',
		rail: 'Rail Fence Cipher',
		columnar: 'Columnar Transposition'
	};
	const kinds = Object.keys(kindNames) as ReverseKind[];

	let reverseText = $state('MESEJ SULIT ANDA');
	let kind = $state<ReverseKind>('abjad');

	let caesarText = $state('JUMPA DI KANTIN');
	let key = $state(5);

	const latihan = startLatihan(latihanConfig, questions);
	const answer = $derived(correctAnswer(latihan.pair));
</script>

<LessonShell
	chapter="perwakilan-data"
	number="2.1.3"
	description="Hasilkan dan terjemah mesej rahsia menggunakan Reverse, Substitution dan Transposition cipher."
	prev={{ href: '/perwakilan-data/2-1-2', label: '← 2.1.2 Proses Sifer' }}
	next={{ href: '/perwakilan-data/2-1-4', label: '2.1.4 Banding dan Pilih →' }}
>
	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Reverse cipher</h2>
		<p class="leading-relaxed">
			<strong>Reverse cipher</strong> menyulitkan mesej dengan cara songsangan. Ia tidak memerlukan
			kunci. <strong>Teks biasa</strong> ialah mesej asal; <strong>teks sifer</strong> ialah mesej yang
			sudah disulitkan. Cuba taip mesej anda dan pilih satu daripada tiga jenis songsangan.
		</p>

		<div class="ink-card space-y-4 p-6">
			<label class="block space-y-1">
				<span class="block text-sm font-semibold">Teks biasa</span>
				<input class="input w-full font-mono uppercase" maxlength="40" bind:value={reverseText} />
			</label>
			<div class="flex flex-wrap gap-2" role="group" aria-label="Jenis songsangan">
				{#each kinds as k (k)}
					<button
						class="btn btn-sm {kind === k ? 'btn-primary' : 'btn-outline'}"
						aria-pressed={kind === k}
						onclick={() => (kind = k)}
					>
						{kindNames[k]}
					</button>
				{/each}
			</div>
			<div aria-live="polite">
				<span class="block text-sm font-semibold">Teks sifer</span>
				<output class="bg-base-300 block min-h-12 rounded-xl p-3 font-mono text-lg break-words">
					{reverseKinds[kind](reverseText)}
				</output>
			</div>
			{#if kind === 'abjad'}
				<AlphabetMap encrypt={atbash} label="Abjad biasa dan abjad songsang" />
			{/if}
		</div>
		<p class="ink-muted leading-relaxed">
			Untuk menyahsulit, songsangkan sekali lagi: cara yang sama mengembalikan teks biasa.
		</p>
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Caesar Cipher</h2>
		<p class="leading-relaxed">
			<strong>Caesar Cipher</strong> (sifer anjakan) ialah sejenis
			<em>Substitution cipher</em>: setiap abjad diganti dengan abjad lain. Bilangan anjakan ialah
			<strong>kunci, K</strong>. Susunan abjad dianjakkan K tempat ke kanan, jadi apabila K = 5, A
			menjadi V. Ubah kunci dan perhatikan cakera serta jadualnya.
		</p>

		<div class="ink-card space-y-4 p-6">
			<h3 class="text-lg font-semibold">Aktiviti 1: Hantar mesej rahsia (penyulitan)</h3>
			<label class="block space-y-1">
				<span class="block text-sm font-semibold">Kunci, K = {key}</span>
				<input type="range" class="accent-primary w-full" min="0" max="25" bind:value={key} />
			</label>
			<AlphabetMap
				encrypt={(text) => caesarEncrypt(text, key)}
				label="Abjad teks biasa dan abjad teks sifer"
			/>
			<p class="ink-muted text-center text-sm">Atas: teks biasa. Bawah: teks sifer.</p>
			<label class="block space-y-1">
				<span class="block text-sm font-semibold">Teks biasa</span>
				<input class="input w-full font-mono uppercase" maxlength="40" bind:value={caesarText} />
			</label>
			<CaesarDisk {key} text={caesarText} />
		</div>

		<div class="ink-card space-y-4 p-6">
			<h3 class="text-lg font-semibold">Aktiviti 2: Pecahkan mesej rahsia (nyahsulit)</h3>
			<p>
				Mesej apakah yang tersembunyi? Nyahsulit membaca cakera dari dalam ke luar: cari huruf sifer
				pada gelang dalam, dan huruf asalnya ada di gelang luar.
			</p>
			<CaesarChallenge />
		</div>

		<div class="ink-card space-y-4 p-6">
			<h3 class="text-lg font-semibold">Aktiviti 3: Gelendong sifer</h3>
			<p>
				Pilih kunci, kemudian gerakkan setiap lajur sehingga huruf di tengah menjadi huruf sifer.
				Ingat arah buku teks: dengan K = 3, D menjadi A.
			</p>
			<CaesarReel />
		</div>
		<p class="ink-muted leading-relaxed">
			Perhatian: sesetengah soalan (termasuk dalam buku teks) menganjak ke arah bertentangan, iaitu
			A menjadi F apabila K = 5. Semak jadual abjad yang diberikan dalam soalan.
		</p>
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Pigpen Cipher</h2>
		<p class="leading-relaxed">
			<strong>Pigpen Cipher</strong> juga sejenis <em>Substitution cipher</em>, tetapi setiap abjad
			diganti dengan <strong>simbol</strong>. Bentuk simbol datang daripada garisan di sekeliling
			abjad dalam grid atau pangkah; titik membezakan kumpulan kedua.
		</p>
		<PigpenExplorer />
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Columnar Transposition</h2>
		<p class="leading-relaxed">
			<strong>Transposition cipher</strong> tidak mengganti abjad; ia hanya mengubah
			<strong>kedudukan</strong> abjad. Dalam <strong>Columnar Transposition</strong>, mesej ditulis
			baris demi baris di bawah sebuah perkataan kunci. Abjad kunci dinomborkan mengikut susunan
			A–Z, kemudian lajur dibaca dari atas ke bawah mengikut nombor itu.
		</p>
		<ColumnarExplorer />
		<p class="ink-muted leading-relaxed">
			Untuk menyahsulit: bahagi bilangan abjad dengan panjang kunci untuk mendapat bilangan baris,
			isi lajur 1, 2, 3, … secara menegak, kemudian baca secara mendatar.
		</p>
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Rail Fence Cipher</h2>
		<p class="leading-relaxed">
			<strong>Rail Fence Cipher</strong> (sifer zig-zag) menulis mesej turun naik seperti pagar. Kuncinya
			ialah bilangan baris. Ruang kosong diabaikan, dan teks sifer dibaca baris demi baris.
		</p>
		<RailFenceExplorer />
		<p class="ink-muted leading-relaxed">
			Untuk menyahsulit: tandakan corak zig-zag dahulu, isi tanda baris demi baris dengan teks
			sifer, kemudian baca mengikut zig-zag.
		</p>
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Latihan: Sulit dan nyahsulit</h2>

		<LatihanShell {latihan} {wording}>
			{#snippet stage()}
				{@const q = latihan.pair}
				<div class="ink-card space-y-2 p-6 text-center">
					<p class="font-semibold">
						{#if q.cipher === 'reverse'}
							Sulitkan dengan Reverse cipher: {kindNames[q.kind].toLowerCase()}.
						{:else if q.cipher === 'pigpen'}
							Nyahsulitkan mesej Pigpen ini. Rujuk jadual simbol di atas.
						{:else}
							{q.task === 'sulit' ? 'Sulitkan' : 'Nyahsulitkan'} dengan {cipherNames[q.cipher]},
							kunci = {q.key}.
						{/if}
					</p>
					{#if q.cipher === 'pigpen'}
						<PigpenText text={q.text} label="Mesej dalam simbol Pigpen" />
					{:else}
						<p class="font-mono text-2xl font-bold break-all">{q.text}</p>
					{/if}
				</div>
			{/snippet}

			{#snippet input(answered)}
				<form
					class="flex flex-wrap justify-center gap-3"
					onsubmit={(event) => {
						event.preventDefault();
						if (latihan.draft.trim()) latihan.submit();
					}}
				>
					<input
						class="input font-mono uppercase"
						aria-label="Jawapan anda"
						placeholder="Jawapan anda"
						autocomplete="off"
						autocapitalize="characters"
						spellcheck="false"
						readonly={answered}
						bind:value={latihan.draft}
					/>
					{#if !answered}
						<button class="btn btn-primary" disabled={!latihan.draft.trim()}>Sahkan jawapan</button>
					{/if}
				</form>
			{/snippet}

			{#snippet feedback()}
				Jawapannya ialah <span class="font-mono font-bold">{answer}</span>.
			{/snippet}
		</LatihanShell>
	</section>
</LessonShell>
