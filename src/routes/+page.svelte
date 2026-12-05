<script lang="ts">
	import { chapterHref, chapterLabel, chaptersByForm, subjectNames } from '$lib/chapters';
	import { reader } from '$lib/language.svelte';
</script>

<svelte:head>
	<title>InK — Pelajaran KSSM</title>
	<meta name="description" content="Pelajaran KSSM yang interaktif, bab demi bab." />
</svelte:head>

<div class="container mx-auto max-w-2xl space-y-10 px-8 py-16">
	<hgroup class="space-y-2">
		<h1 class="ink-linear-gradient text-5xl font-bold">Pelajaran KSSM</h1>
		<p class="opacity-80">Pilih bab untuk mula belajar.</p>
	</hgroup>

	{#each chaptersByForm() as group (group.form)}
		<section class="space-y-3" aria-label="Form {group.form}">
			<h2 class="text-sm font-semibold tracking-wide uppercase ink-muted">
				Form {group.form} · Tingkatan {group.form}
			</h2>
			<ul class="space-y-3">
				{#each group.chapters as base (base.slug)}
					{@const chapter = reader.view(base)}
					<li>
						<a href={chapterHref(chapter)} class="ink-card block space-y-1 p-6">
							<span class="ink-eyebrow"
								>{subjectNames[chapter.subject ?? 'matematik']} · {chapterLabel(chapter)}</span
							>
							<span class="font-display block text-xl font-bold">{chapter.title}</span>
							<span class="block opacity-70">{chapter.description}</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>
