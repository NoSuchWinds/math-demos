<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation2_2 } from '$lib/Equation2_2';
	import { parseForSurface } from '$lib/formulae';
	import * as G2D from '$lib/Graph2D';
	import { onMount } from 'svelte';
	import { Input } from '@nosuchwinds/unidentified-sv';
	import { convertLatexToMarkup } from 'mathlive/ssr';

	const graph = new G2D.Graph({ numLayers: 2 });
	// graph.setAllBounds(3);

	let xEqStr = $state('sin(y)');
	let yEqStr = $state('sin(x)');
	const xEq = $derived(parseForSurface(xEqStr) ?? (() => NaN));
	const yEq = $derived(parseForSurface(yEqStr) ?? (() => NaN));

	const field1 = new Equation2_2((x: number, y: number) => [xEq(x, y), yEq(x, y)]);
	// const field1 = new Equation2_2((x: number, y: number) => [x * x - y * y - 4, 2 * x * y]);
	// const field1 = new Equation2_2((x: number, y: number) => [y * y, x * x]);
	// const field1 = new Equation2_2((x: number, y: number) => [Math.log(Math.abs(y)), Math.E ** x]);
	// graph.add(field1.toLineLike2D({ color: C('blue'), thickness: 1, opacity: 0.5 }), 0);

	const vecField = new G2D.VectorFieldVisualizer(field1, graph.layers[1], C('red'));

	onMount(() => {
		vecField.start(1500);

		$effect(() => {
			vecField.computeBounds();
		});
	});
</script>

<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mathlive/mathlive-static.css" />

<div class="m-4 flex flex-col gap-4">
	<G2D.Renderer {graph} moveableView={true} class="aspect-square w-lg rounded-md border shadow" />

	<div class="flex flex-row items-center">
		{@html convertLatexToMarkup('\\vec{F}=[')}
		<Input bind:value={xEqStr} class="mx-1 w-48" />
		<!-- {@html convertLatexToMarkup(',')} -->
		<Input bind:value={yEqStr} class="mx-1 w-48" />
		{@html convertLatexToMarkup(']')}
	</div>
</div>
