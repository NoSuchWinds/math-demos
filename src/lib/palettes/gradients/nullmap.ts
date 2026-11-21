import { C } from '$lib/Color.svelte';
import { ColorMap } from '$lib/ColorMap.svelte';

const value = C(0, 0, 0);
export const nullmap = new ColorMap((t: number) => {
	return value;
});
