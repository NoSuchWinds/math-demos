<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Cuboid_Dimensions } from '$lib/regions/Cuboid';
	import { Equation2_1 } from '$lib/Equation2_1';
	import * as G3D from '$lib/Graph3D';
	import * as G2D from '$lib/Graph2D';
	import { G } from '$lib/FlexVal.svelte';
	import { Rectangle_Bounds } from '$lib/regions';
	import { Input, NumberInput, SingleSelect } from '@nosuchwinds/unidentified-sv';
	import { parseXY } from '$lib/formulae';
	import { onMount, untrack } from 'svelte';
	const π = Math.PI;

	const region = new Rectangle_Bounds(0, π, 0, π);
	let xMin: number = $state(0 - 1);
	let xMax: number = $state(π + 1);
	let yMin: number = $state(0 - 1);
	let yMax: number = $state(π + 1);
	let numSegmentsX: number = $state(5);
	let numSegmentsY: number = $state(5);
	let view: 'surface' | 'cuboids' | 'both' = $state('cuboids');
	let eqStr: string = $state('sin(x)*cos(y)+1');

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

	// const eq = new Equation2_1((x: number, y: number) => Math.sin(x) * Math.cos(y) + 1);
	const eq = new Equation2_1(G(() => parseXY(eqStr) ?? (() => NaN)));

	graph.add(
		eq.toSurfaceLike3D({
			color: C('red'),
			opacity: 1,
			clipBox: new G3D.Cuboid_Bounds(
				G(() => region.xMin),
				G(() => region.yMin),
				-Infinity,
				G(() => region.xMax),
				G(() => region.yMax),
				Infinity
			),
			visible: G(() => view !== 'cuboids')
		})
	);

	let cuboids = $derived.by(() => {
		numSegmentsX;
		numSegmentsY;

		// We don't want to re-instantiate all these cuboids whenever the region boundaries
		// update, only when `numSegements{X,Y}` update; `untrack` removes
		return untrack(() => {
			const result: G3D.VisualObject[] = [];
			for (let u = 0; u < numSegmentsX; u++) {
				for (let v = 0; v < numSegmentsY; v++) {
					result.push(
						new G3D.Cuboid_Dimensions(
							G(() => region.xMin + ((region.xMax - region.xMin) / numSegmentsX) * u),
							G(() => region.yMin + ((region.yMax - region.yMin) / numSegmentsY) * v),
							0,
							G(() => (region.xMax - region.xMin) / numSegmentsX),
							G(() => (region.yMax - region.yMin) / numSegmentsY),
							G(() =>
								eq.eq(
									region.xMin + ((region.xMax - region.xMin) / numSegmentsX) * u,
									region.yMin + ((region.yMax - region.yMin) / numSegmentsY) * v
								)
							)
						).toSurfaceLike3D({
							color: C('#67158a'),
							opacity: 1
						})
					);
				}
			}
			return result;
		});
	});

	graph.add(
		new G3D.CompoundObject(
			G(() => cuboids),
			G(() => view === 'cuboids')
		)
	);
	// graph.add(
	// 	new G3D.CompoundObject(
	// 		G(() => {
	// 			const result: G3D.VisualObject[] = [];
	// 			for (let u = 0; u < numSegmentsX; u++) {
	// 				for (let v = 0; v < numSegmentsY; v++) {
	// 					result.push(
	// 						new G3D.Cuboid_Dimensions(
	// 							G(() => region.xMin + ((region.xMax - region.xMin) / numSegmentsX) * u),
	// 							G(() => region.yMin + ((region.yMax - region.yMin) / numSegmentsY) * v),
	// 							0,
	// 							G(() => (region.xMax - region.xMin) / numSegmentsX),
	// 							G(() => (region.yMax - region.yMin) / numSegmentsY),
	// 							G(() =>
	// 								eq.eq(
	// 									region.xMin + ((region.xMax - region.xMin) / numSegmentsX) * u,
	// 									region.yMin + ((region.yMax - region.yMin) / numSegmentsY) * v
	// 								)
	// 							)
	// 						).toSurfaceLike3D({
	// 							color: C('#67158a'),
	// 							opacity: 0.6
	// 						})
	// 					);
	// 				}
	// 			}
	// 			return result;
	// 		}),
	// 		G(() => view === 'both')
	// 	)
	// );

	onMount(() => {
		return () => graph.scene.dispose();
	});
</script>

<div class="m-4 flex flex-row gap-4">
	<G3D.Renderer {graph} class="aspect-square w-xl overflow-clip rounded-md border shadow" />

	<div class="flex flex-col gap-4">
		<Input bind:value={eqStr} />
		<div class="flex flex-row justify-between gap-4">
			<SingleSelect
				bind:value={view}
				options={[
					{ value: 'surface', label: 'Surface' },
					{ value: 'cuboids', label: 'Cuboids' },
					{ value: 'both', label: 'Both' }
				]}
			/>
			<div class="flex flex-row gap-2">
				<NumberInput bind:value={numSegmentsX} min={1} max={10} />
				<NumberInput bind:value={numSegmentsY} min={1} max={10} />
			</div>
		</div>
		<G2D.Renderer
			graph={regionGraph}
			class="w-xs overflow-clip rounded-md border shadow"
			heightFromRatio={1}
		/>
	</div>
</div>
