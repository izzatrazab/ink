<script lang="ts">
	import ChapterLanding from '#lib/transformasi/ChapterLanding.svelte';
	import { getChapter } from '#lib/chapters.ts';
</script>

<ChapterLanding chapter={getChapter('factors-and-multiples')} />
