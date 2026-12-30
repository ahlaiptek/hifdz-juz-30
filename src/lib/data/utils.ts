export const BISMILLAH = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

export function toArabicDigits(num: number): string {
	const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
	return String(num)
		.split('')
		.map((d) => digits[Number(d)] ?? d)
		.join('');
}
