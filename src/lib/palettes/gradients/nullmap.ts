import { C } from '$lib/Color.svelte';
import { ColorMapFn } from '$lib/ColorMap.svelte';

const value = C(0, 0, 0);
export const nullmap = new ColorMapFn((t: number) => {
	return value;
});
