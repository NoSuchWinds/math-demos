import { C, Color } from '$lib/Color.svelte';

export type categoricalPalette = { name: string; color: Color }[];

// https://arxiv.org/abs/2107.02270
export const petroff10: categoricalPalette = [
	{ name: 'blue', color: C(63, 144, 218) },
	{ name: 'yellow', color: C(255, 169, 14) },
	{ name: 'red', color: C(189, 31, 1) },
	{ name: 'light grey', color: C(148, 164, 162) },
	{ name: 'purple', color: C(131, 45, 182) },
	{ name: 'brown', color: C(169, 107, 89) },
	{ name: 'orange', color: C(231, 99, 0) },
	{ name: 'tan', color: C(185, 172, 112) },
	{ name: 'dark grey', color: C(113, 117, 129) },
	{ name: 'light blue', color: C(146, 218, 221) }
];

// https://jfly.uni-koeln.de/color/
export const okabe_ito: categoricalPalette = [
	{ name: 'black', color: C(0, 0, 0) },
	{ name: 'orange', color: C(230, 159, 0) },
	{ name: 'sky blue', color: C(86, 180, 233) },
	{ name: 'green', color: C(0, 158, 115) },
	{ name: 'yellow', color: C(240, 228, 66) },
	{ name: 'blue', color: C(0, 114, 178) },
	{ name: 'red', color: C(213, 94, 0) },
	{ name: 'pink', color: C(204, 121, 167) }
];
