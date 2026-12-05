// The multiple-choice Latihan of 2.1.1, 2.1.2 and 2.1.4–2.1.6. These are
// questions about ideas and situations, so unlike the cipher questions the
// answer cannot be derived and is authored beside the question (ADR-0013).

import type { LatihanConfig } from '#lib/transformasi/latihan.ts';

export interface ChoiceQuestion {
	prompt: string;
	options: string[];
	answer: string;
	why: string;
}

export const choiceConfig = {
	correctAnswer: (q) => q.answer
} satisfies LatihanConfig<ChoiceQuestion, string>;

const services = ['Kerahsiaan', 'Pengesahan', 'Integriti', 'Tiada sangkalan'];

export const serviceQuestions: ChoiceQuestion[] = [
	{
		prompt: 'Hanya pengguna yang sah boleh log masuk ke perbankan Internet dengan kata laluan.',
		options: services,
		answer: 'Pengesahan',
		why: 'Sistem mengenal pasti siapa yang terlibat.'
	},
	{
		prompt: 'Mesej yang dihantar melalui rangkaian tidak dapat dibaca oleh orang lain.',
		options: services,
		answer: 'Kerahsiaan',
		why: 'Isi mesej dilindungi daripada diketahui pihak lain.'
	},
	{
		prompt: 'Sistem dapat mengesan jika jumlah wang dalam transaksi telah diubah.',
		options: services,
		answer: 'Integriti',
		why: 'Sebarang perubahan pada maklumat dikenal pasti.'
	},
	{
		prompt: 'Pengirim tidak boleh menafikan bahawa dia yang menghantar arahan pembayaran itu.',
		options: services,
		answer: 'Tiada sangkalan',
		why: 'Ada bukti tentang siapa yang menghantar dan menerima.'
	}
];

const terms = ['Teks biasa', 'Teks sifer', 'Kunci', 'Penyulitan', 'Nyahsulit'];

export const processQuestions: ChoiceQuestion[] = [
	{
		prompt: 'Mesej asal yang boleh dibaca dan difahami.',
		options: terms,
		answer: 'Teks biasa',
		why: 'Ini mesej sebelum disulitkan.'
	},
	{
		prompt: 'Proses menukar mesej asal kepada bentuk yang tidak bermakna.',
		options: terms,
		answer: 'Penyulitan',
		why: 'Penyulitan menghasilkan teks sifer.'
	},
	{
		prompt: 'Maklumat rahsia yang diperlukan bersama algoritma, hanya diketahui pihak berhak.',
		options: terms,
		answer: 'Kunci',
		why: 'Tanpa kunci, teks sifer tidak boleh dinyahsulit.'
	},
	{
		prompt: 'Proses mendapatkan semula mesej asal daripada teks sifer.',
		options: terms,
		answer: 'Nyahsulit',
		why: 'Ia ialah proses songsang bagi penyulitan.'
	},
	{
		prompt: 'Sifer yang menggunakan kunci awam dan kunci persendirian.',
		options: ['Sifer kunci simetri', 'Sifer kunci tidak simetri'],
		answer: 'Sifer kunci tidak simetri',
		why: 'Dua kunci yang berbeza digunakan.'
	}
];

const levels = ['Rendah', 'Sederhana', 'Tinggi'];

export const situationQuestions: ChoiceQuestion[] = [
	{
		prompt: 'Dua rakan menghantar nota tentang masa dan tempat mengulang kaji.',
		options: levels,
		answer: 'Rendah',
		why: 'Reverse cipher atau Pigpen Cipher sudah memadai: cepat dan mudah.'
	},
	{
		prompt: 'Guru menyulitkan nama fail senarai pengawas sebelum diumumkan di perhimpunan.',
		options: levels,
		answer: 'Sederhana',
		why: 'Gunakan sifer berkunci seperti Caesar Cipher atau Rail Fence Cipher.'
	},
	{
		prompt: 'Cawangan bank menghantar laporan pendapatan suku tahunan kepada ibu pejabat.',
		options: levels,
		answer: 'Tinggi',
		why: 'Gunakan sifer berkunci yang lebih rumit, seperti Columnar Transposition.'
	}
];
