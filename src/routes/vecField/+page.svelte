<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation2_2 } from '$lib/Equation2_2';
	import * as G2D from '$lib/Graph2D';
	import { onMount } from 'svelte';

	const graph = new G2D.Graph({ numLayers: 2 });
	// graph.setAllBounds(3);

	const field1 = new Equation2_2((x: number, y: number) => [Math.sin(y), Math.sin(x)]);
	// const field1 = new Equation2_2((x: number, y: number) => [x * x - y * y - 4, 2 * x * y]);
	// const field1 = new Equation2_2((x: number, y: number) => [y * y, x * x]);
	// const field1 = new Equation2_2((x: number, y: number) => [Math.log(Math.abs(y)), Math.E ** x]);
	// graph.add(field1.toLineLike2D({ color: C('blue'), thickness: 1, opacity: 0.5 }), 0);

	const vecField = new G2D.VectorFieldVisualizer(field1, graph.layers[1], C('red'));

	onMount(() => {
		vecField.start(1500);
	});
</script>

<div class="m-4">
	<G2D.Renderer {graph} class="aspect-square w-lg rounded-md border shadow" />
</div>
