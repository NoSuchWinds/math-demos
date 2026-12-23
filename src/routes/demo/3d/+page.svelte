<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation2_1 } from '$lib/Equation2_1';
	import { G } from '$lib/FlexVal.svelte';
	import * as G3D from '$lib/Graph3D';
	import { Input, Label, NumberInput } from '@nosuchwinds/juice-sv';
	import { parseXY } from '$lib/formulae';
	import { onMount } from 'svelte';
	import GlassPane from '$lib/GlassPane.svelte';

	let px = $state(0);
	let py = $state(0);
	let pz = $state(1);
	let width = $state(1);
	let height = $state(1);
	let depth = $state(1);
	let opacity = $state(1);
	let equationStr = $state('x*y');

	const graph = new G3D.Graph({});

	const point = new G3D.Point(
		G(() => px),
		G(() => py),
		G(() => pz)
	);
	const point2 = new G3D.Point(
		G(() => px + width),
		G(() => py + depth),
		G(() => pz + height)
	);
	graph.add(point.toPointLike3D({ color: C('red') }));
	graph.add(point2.toPointLike3D({ color: C('purple') }));

	graph.add(
		new G3D.Line(
			G(() => px),
			G(() => py),
			G(() => pz),
			G(() => width),
			G(() => depth),
			G(() => height)
		).toLineLike3D({ color: C('red') })
	);

	// graph.add(
	// 	new G3D.Plane(
	// 		graph.bounds.xMin,
	// 		0,
	// 		0,
	// 		1,
	// 		0,
	// 		0,
	// 		graph.bounds.depth * 1.5,
	// 		graph.bounds.height * 1.5
	// 	).toSurfaceLike3D({ color: C(C(57, 90, 155)), opacity: 0.3 })
	// );
	// graph.add(
	// 	new G3D.Plane(
	// 		0,
	// 		graph.bounds.yMin,
	// 		0,
	// 		0,
	// 		1,
	// 		0,
	// 		graph.bounds.width * 1.5,
	// 		graph.bounds.height * 1.5
	// 	).toSurfaceLike3D({ color: C(C(57, 90, 155)), opacity: 0.3 })
	// );
	// graph.add(
	// 	new G3D.Plane(
	// 		0,
	// 		0,
	// 		graph.bounds.zMin,
	// 		0,
	// 		0,
	// 		1,
	// 		graph.bounds.width * 1.5,
	// 		graph.bounds.depth * 1.5
	// 	).toSurfaceLike3D({ color: C(C(57, 90, 155)), opacity: 0.3 })
	// );
	graph.add(
		new G3D.Plane(
			graph.bounds.xMax,
			0,
			0,
			-1,
			0,
			0,
			graph.bounds.depth * 1.5,
			graph.bounds.height * 1.5
		).toSurfaceLike3D({ color: C(C(57, 90, 155)), opacity: 0.3 })
	);
	graph.add(
		new G3D.Plane(
			0,
			graph.bounds.yMax,
			0,
			0,
			-1,
			0,
			graph.bounds.width * 1.5,
			graph.bounds.height * 1.5
		).toSurfaceLike3D({ color: C(C(57, 90, 155)), opacity: 0.3 })
	);
	graph.add(
		new G3D.Plane(
			0,
			0,
			graph.bounds.zMax,
			0,
			0,
			-1,
			graph.bounds.width * 1.5,
			graph.bounds.depth * 1.5
		).toSurfaceLike3D({ color: C(C(57, 90, 155)), opacity: 0.3 })
	);

	// const ray = new G3D.PlacedVec3_Cartesian(0, 0, 0, 2, 1, 0);
	// console.log(
	// 	G3D.findIntersection(
	// 		ray,
	// 		[
	// 			{ dir: 'x', val: 10 },
	// 			{ dir: 'y', val: 10 }
	// 		],
	// 		true
	// 	)?.toString()
	// );

	onMount(() => {
		return () => graph.scene.dispose();
	});
</script>

<div class="relative h-dvh w-dvw overflow-clip">
	<G3D.Renderer {graph} class="h-full w-full" offsetRight={320} />

	<div
		class="pointer-events-none absolute inset-4 grid grid-cols-[1fr_320px] gap-4 *:pointer-events-auto"
	>
		<G3D.CornerWidgets {graph} />

		<GlassPane class="col-start-2 overflow-y-scroll">
			<div class="grid grid-cols-2 gap-2 self-start">
				<Label>X</Label>
				<NumberInput
					bind:value={px}
					min={-5}
					max={5}
					altStep={0.1}
					stringify={{ fractionDigits: 1 }}
					defaultValue={0}
				/>
				<Label>Y</Label>
				<NumberInput
					bind:value={py}
					min={-5}
					max={5}
					altStep={0.1}
					stringify={{ fractionDigits: 1 }}
					defaultValue={0}
				/>
				<Label>Z</Label>
				<NumberInput
					bind:value={pz}
					min={-5}
					max={5}
					altStep={0.1}
					stringify={{ fractionDigits: 1 }}
					defaultValue={0}
				/>
				<Label>Width</Label>
				<NumberInput
					bind:value={width}
					min={-5}
					max={5}
					altStep={0.1}
					stringify={{ fractionDigits: 1 }}
					defaultValue={1}
				/>
				<Label>Depth</Label>
				<NumberInput
					bind:value={depth}
					min={-5}
					max={5}
					altStep={0.1}
					stringify={{ fractionDigits: 1 }}
					defaultValue={1}
				/>
				<Label>Height</Label>
				<NumberInput
					bind:value={height}
					min={-5}
					max={5}
					altStep={0.1}
					stringify={{ fractionDigits: 1 }}
					defaultValue={1}
				/>
				<Label>Opacity</Label>
				<NumberInput
					bind:value={opacity}
					min={0}
					max={1}
					step={0.1}
					altStep={0.01}
					stringify={{ fractionDigits: 2 }}
					defaultValue={1}
				/>
				<div class="col-span-2">
					<Input bind:value={equationStr} />
				</div>
				<div class="col-span-2 justify-self-start">
					<G3D.ZScaleSlider {graph} />
				</div>
			</div>
		</GlassPane>
	</div>
</div>
