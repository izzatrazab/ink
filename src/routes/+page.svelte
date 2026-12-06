<script lang="ts">
	import {
		chapterHref,
		chaptersBySubject,
		subjectNames,
		uiText,
		type Subject
	} from '#lib/chapters.ts';
	import { reader } from '#lib/language.svelte.ts';

	// Subjects in `subjectNames` order, then forms and chapters ascending.
	const groups = chaptersBySubject().map(({ subject, forms }) => ({
		subject,
		chapters: forms.flatMap((f) => f.chapters)
	}));
	const subjectFilters = [
		{ id: 'all' as const, label: 'Semua' },
		...groups.map((g) => ({ id: g.subject, label: subjectNames[g.subject] }))
	];
	const ms = uiText('ms');
	const total = groups.reduce((n, g) => n + g.chapters.length, 0);
	const subjectDot: Record<Subject, string> = {
		matematik: 'bg-primary',
		'asas-sains-komputer': 'bg-accent'
	};

	let subject = $state<'all' | Subject>('all');
	const shown = $derived(
		groups
			.filter((g) => subject === 'all' || g.subject === subject)
			.flatMap((g) => g.chapters.map((chapter) => ({ chapter, subject: g.subject })))
	);
</script>

<svelte:head>
	<title>InK — Pelajaran KSSM</title>
	<meta
		name="description"
		content="Pelajaran KSSM yang interaktif: Matematik dan Asas Sains Komputer, bab demi bab. Belajar dengan menggerakkan, bukan sekadar membaca."
	/>
</svelte:head>

<div class="w-full">
	<header class="px-4 pt-10 pb-4 text-center sm:px-8 sm:pt-14">
		<h1 class="font-display mx-auto max-w-2xl text-3xl leading-tight font-bold sm:text-5xl">
			Pelajaran KSSM yang <span class="text-primary">interaktif</span>.
		</h1>
		<p class="mx-auto mt-3 max-w-xl text-base opacity-70 sm:text-lg">
			Matematik dan Asas Sains Komputer, bab demi bab. Belajar dengan menggerakkan, bukan sekadar
			membaca.
		</p>
		<p class="mt-4 text-sm font-medium opacity-60">
			{total} bab · {groups.length} subjek
		</p>
	</header>

	<div class="flex justify-center px-4 pb-2 sm:px-8">
		<div class="flex max-w-full gap-2 overflow-x-auto py-1" role="group" aria-label="Tapis subjek">
			{#each subjectFilters as f (f.id)}
				<button
					type="button"
					class="shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors {subject ===
					f.id
						? 'bg-base-content text-base-100'
						: 'bg-base-100 border-base-300 hover:bg-base-300 border'}"
					aria-pressed={subject === f.id}
					onclick={() => (subject = f.id)}
				>
					{f.label}
				</button>
			{/each}
		</div>
	</div>

	<ul
		class="grid grid-cols-1 gap-x-4 gap-y-10 px-4 py-6 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 2xl:grid-cols-4"
	>
		{#each shown as { chapter: base, subject } (base.slug)}
			{@const chapter = reader.view(base)}
			<li>
				<a href={chapterHref(chapter)} class="group block space-y-3">
					<span
						class="bg-base-200 block aspect-[2/1] overflow-hidden rounded-xl transition-shadow duration-200 group-hover:shadow-lg"
					>
						{#if chapter.thumbnail}
							<img
								src={chapter.thumbnail}
								alt=""
								width="400"
								height="200"
								loading="lazy"
								class="size-full object-cover transition-transform duration-300 group-hover:scale-105"
							/>
						{/if}
					</span>
					<span class="block space-y-1">
						<span class="font-display block text-lg leading-snug font-semibold">
							{chapter.title}
						</span>
						<span class="block text-sm opacity-70">
							<span class="inline-flex items-center gap-1.5">
								<span class="size-2 rounded-full {subjectDot[subject]}" aria-hidden="true"></span>
								{subjectNames[subject]}
							</span>
							· {ms.form}
							{chapter.form} · {ms.chapter}
							{chapter.number}
						</span>
						<span class="line-clamp-2 min-h-[2lh] text-sm opacity-70">
							{chapter.description}
						</span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
</div>
