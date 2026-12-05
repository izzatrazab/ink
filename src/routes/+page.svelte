<script lang="ts">
	import {
		chapterHref,
		chapterLabel,
		chaptersBySubject,
		subjectNames,
		type Subject
	} from '#lib/chapters.ts';
	import { reader } from '#lib/language.svelte.ts';

	// Each subject wears its own design language (docs/design-language).
	const looks: Record<Subject, { theme: string; tagline: string }> = {
		matematik: { theme: 'home-math', tagline: 'Faham melalui penerokaan.' },
		'asas-sains-komputer': { theme: 'home-ask', tagline: 'Belajar dengan mencipta.' }
	};
	const subjects = chaptersBySubject();
</script>

<svelte:head>
	<title>InK — Pelajaran KSSM</title>
	<meta name="description" content="Pelajaran KSSM yang interaktif, bab demi bab." />
</svelte:head>

<div class="container mx-auto max-w-5xl space-y-10 px-4 py-12 sm:px-8 sm:py-16">
	<hgroup class="space-y-2">
		<h1 class="ink-linear-gradient text-5xl font-bold">Pelajaran KSSM</h1>
		<p class="opacity-80">Pilih subjek dan bab untuk mula belajar.</p>
	</hgroup>

	<nav aria-label="Subjek" class="flex flex-wrap gap-3">
		{#each subjects as { subject } (subject)}
			<a class="btn btn-outline" href="#{subject}">{subjectNames[subject]}</a>
		{/each}
	</nav>

	{#each subjects as { subject, forms } (subject)}
		<section
			id={subject}
			class="home-subject {looks[subject].theme} scroll-mt-24 space-y-8 p-5 sm:p-8"
			aria-labelledby="{subject}-heading"
		>
			<hgroup class="space-y-1">
				<h2 id="{subject}-heading" class="text-secondary text-3xl">{subjectNames[subject]}</h2>
				<p class="home-tagline">{looks[subject].tagline}</p>
			</hgroup>

			{#each forms as group (group.form)}
				<div class="space-y-3">
					<h3 class="home-tagline text-sm font-semibold tracking-wide uppercase">
						Form {group.form} · Tingkatan {group.form}
					</h3>
					<ul class="grid gap-4 md:grid-cols-2">
						{#each group.chapters as base (base.slug)}
							{@const chapter = reader.view(base)}
							<li>
								<a href={chapterHref(chapter)} class="ink-card block h-full space-y-1 p-6">
									<span class="ink-eyebrow">{chapterLabel(chapter)}</span>
									<span class="font-display block text-xl font-semibold">{chapter.title}</span>
									<span class="home-tagline block">{chapter.description}</span>
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</section>
	{/each}
</div>
