<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation2_1 } from '$lib/Equation2_1';
	import * as G3D from '$lib/Graph3D';

	const graph = new G3D.Graph({});
	const eq1 = new Equation2_1((x: number, y: number) => Math.sin(x) * Math.cos(y) + 1);
	graph.add(eq1.toSurfaceLike3D({ color: C('red') }));
</script>

<div class="m-4">
	<G3D.Renderer {graph} class="aspect-square w-xl border shadow" />
</div>
