<script lang="ts">
	import LessonShell from '#lib/transformasi/LessonShell.svelte';
	import ChoiceLatihan from '#lib/perwakilan-data/ChoiceLatihan.svelte';
	import { serviceQuestions } from '#lib/perwakilan-data/choiceQuiz.ts';

	const services = [
		{
			name: 'Kerahsiaan',
			english: 'Confidentiality',
			meaning: 'Maklumat yang dihantar tidak diketahui oleh sesiapa selain penerima.',
			example: 'Mesej peribadi tidak dapat dibaca oleh orang yang memintasnya.'
		},
		{
			name: 'Pengesahan',
			english: 'Authentication',
			meaning: 'Pihak yang terlibat dalam komunikasi dikenal pasti sebagai pihak yang sah.',
			example: 'Nama pengguna dan kata laluan untuk perbankan Internet.'
		},
		{
			name: 'Integriti',
			english: 'Integrity',
			meaning: 'Sebarang perubahan pada maklumat oleh pihak lain dapat dikesan.',
			example: 'Jumlah wang dan nombor akaun dalam transaksi tidak boleh diubah diam-diam.'
		},
		{
			name: 'Tiada sangkalan',
			english: 'Non-repudiation',
			meaning: 'Penghantar dan penerima tidak boleh menafikan perbuatan mereka.',
			example: 'Rekod membuktikan siapa yang menghantar arahan pembayaran.'
		}
	];
	let chosen = $state(services[0]);
</script>

<LessonShell
	chapter="perwakilan-data"
	number="2.1.1"
	description="Maksud kriptografi dan empat kepentingannya dalam keselamatan data."
	next={{ href: '/perwakilan-data/2-1-2', label: '2.1.2 Proses Sifer →' }}
>
	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Apa itu kriptografi?</h2>
		<p class="leading-relaxed">
			Perkataan <strong>kriptografi</strong> (<em>cryptography</em>) datang daripada bahasa Yunani:
			<em>kriptos</em> bermaksud <strong>sembunyi</strong> dan <em>graphein</em> bermaksud
			<strong>tulis</strong>. Kriptografi ialah kajian tentang teknik kerahsiaan untuk melindungi
			komunikasi data daripada didedahkan atau dipintas oleh pihak lain.
		</p>
		<p class="leading-relaxed">
			Idea ini sudah lama: tulisan Hieroglif golongan elit Mesir Purba ialah satu contohnya. Hari
			ini banyak maklumat penting disimpan secara digital dan boleh dicapai melalui Internet, jadi
			risiko <strong>pencerobohan maklumat</strong> semakin besar.
		</p>
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Empat kepentingan</h2>
		<p class="leading-relaxed">Tekan setiap satu untuk melihat maksud dan contohnya.</p>
		<div class="grid grid-cols-2 gap-3" role="group" aria-label="Perkhidmatan keselamatan">
			{#each services as service (service.name)}
				<button
					class="btn h-auto flex-col py-3 {chosen === service ? 'btn-primary' : 'btn-outline'}"
					aria-pressed={chosen === service}
					onclick={() => (chosen = service)}
				>
					<span>{service.name}</span>
					<span class="text-xs font-normal" lang="en">{service.english}</span>
				</button>
			{/each}
		</div>
		<div class="ink-card space-y-2 p-6" aria-live="polite">
			<h3 class="text-xl font-semibold">{chosen.name}</h3>
			<p>{chosen.meaning}</p>
			<p class="ink-muted">Contoh: {chosen.example}</p>
		</div>
	</section>

	<section class="space-y-4">
		<h2 class="text-2xl font-semibold">Latihan: Kepentingan yang mana?</h2>
		<ChoiceLatihan questions={serviceQuestions} />
	</section>
</LessonShell>
