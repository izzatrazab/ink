import type { LatihanWording } from '#lib/transformasi/latihanWording.ts';

/** The Latihan shell's wording for this chapter: "Soalan", not "Pasangan". */
export const wording: LatihanWording = {
	questionOf: (index, total) => `Soalan ${index + 1} daripada ${total}`,
	correct: 'Betul!',
	incorrect: 'Belum tepat.',
	nextQuestion: 'Soalan seterusnya',
	allDone: 'Tahniah — anda telah menjawab semua soalan.'
};
