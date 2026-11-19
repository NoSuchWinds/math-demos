<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Cuboid_Dimensions } from '$lib/regions/Cuboid';
	import { Equation2_1 } from '$lib/Equation2_1';
	import * as G3D from '$lib/Graph3D';
	const π = Math.PI;

	const graph = new G3D.Graph({ bounds: { xMin: 0, xMax: π, yMin: 0, yMax: π, zMin: 0, zMax: 3 } });

	const eq = new Equation2_1((x: number, y: number) => Math.sin(x) * Math.cos(y) + 1);
	const box = new Cuboid_Dimensions(0, 0, 0, 2, 2, 2);

	// graph.add(box.toSurfaceLike3D({ color: C(110, 150, 255), opacity: 0.5 }));
	graph.add(eq.toSurfaceLike3D({ color: C('red'), opacity: 0.5 }));
</script>

<div class="m-4">
	<G3D.Renderer {graph} class="aspect-square w-xl overflow-clip rounded-md border shadow" />
</div>
