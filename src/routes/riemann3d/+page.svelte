<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Cuboid_Dimensions } from '$lib/regions/Cuboid';
	import { Equation2_1 } from '$lib/Equation2_1';
	import * as G3D from '$lib/Graph3D';
	import * as G2D from '$lib/Graph2D';
	import { G } from '$lib/FlexVal.svelte';
	import { Rectangle_Bounds } from '$lib/regions';
	import { NumberInput } from '@nosuchwinds/unidentified-sv';
	const π = Math.PI;

	const region = new Rectangle_Bounds(0, π, 0, π);
	let xMin: number = $state(0 - 1);
	let xMax: number = $state(π + 1);
	let yMin: number = $state(0 - 1);
	let yMax: number = $state(π + 1);
	let numSegmentsX: number = $state(5);
	let numSegmentsY: number = $state(5);

	const graph = new G3D.Graph({
		bounds: {
			xMin: G(() => xMin),
			xMax: G(() => xMax),
			yMin: G(() => yMin),
			yMax: G(() => yMax),
			zMin: 0,
			zMax: 3
		}
	});

	const regionGraph = new G2D.Graph({
		bounds: new Rectangle_Bounds(
			G(() => xMin),
			G(() => xMax),
			G(() => yMin),
			G(() => yMax)
		)
	});
	regionGraph.add(region.toAreaLike2D({ color: C('blue'), opacity: 0.5 }));
	regionGraph.add(region.toLineLike2D({ color: C('blue') }));
	regionGraph.addInteractable(new G2D.MoveableRectangle({ obj: region }));

	const eq = new Equation2_1((x: number, y: number) => Math.sin(x) * Math.cos(y) + 1);

	graph.add(
		eq.toSurfaceLike3D({
			color: C('red'),
			opacity: 0.6,
			clipBox: new G3D.Cuboid_Bounds(
				G(() => region.xMin),
				G(() => region.yMin),
				-Infinity,
				G(() => region.xMax),
				G(() => region.yMax),
				Infinity
			)
		})
	);

	graph.add(
		new G3D.CompoundObject(
			G(() => {
				const result: G3D.VisualObject[] = [];
				const dx = (region.xMax - region.xMin) / numSegmentsX;
				const dy = (region.yMax - region.yMin) / numSegmentsY;
				let xPos = region.xMin;
				for (let i = 0; i < numSegmentsX; i++, xPos += dx) {
					let yPos = region.yMin;
					for (let i = 0; i < numSegmentsY; i++, yPos += dy) {
						result.push(
							new G3D.Cuboid_Dimensions(xPos, yPos, 0, dx, dy, eq.eq(xPos, yPos)).toSurfaceLike3D({
								color: C('cyan'),
								opacity: 0.2
							})
						);
					}
				}
				return result;
			})
		)
	);
</script>

<div class="m-4 flex flex-row gap-4">
	<G3D.Renderer {graph} class="aspect-square w-xl overflow-clip rounded-md border shadow" />

	<div class="flex flex-col gap-4">
		<G2D.Renderer
			graph={regionGraph}
			class="w-xs overflow-clip rounded-md border shadow"
			heightFromRatio={1}
		/>
		<div class="flex flex-row gap-4">
			<NumberInput bind:value={numSegmentsX} min={1} max={10} />
			<NumberInput bind:value={numSegmentsY} min={1} max={10} />
		</div>
	</div>
</div>
