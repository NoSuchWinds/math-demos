<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation2_1 } from '$lib/Equation2_1';
	import { G } from '$lib/FlexVal.svelte';
	import * as G3D from '$lib/Graph3D';
	import { Input, Label, NumberInput } from '@nosuchwinds/juice-sv';
	import { parseXY } from '$lib/formulae';
	import { onMount } from 'svelte';

	let px = $state(0);
	let py = $state(0);
	let pz = $state(1);
	let width = $state(1);
	let height = $state(1);
	let depth = $state(1);
	let opacity = $state(1);
	let equationStr = $state('x*y');

	const graph = new G3D.Graph({});
	// const eq1 = new Equation2_1((x: number, y: number) => Math.sin(x) * Math.cos(y) + 1);
	// graph.add(eq1.toSurfaceLike3D({ color: C('red') }));
	const point = new G3D.Point(
		G(() => px),
		G(() => py),
		G(() => pz)
	);
	// graph.add(new G3D.PointLikeGraphic({ obj: point, color: C('red'), opacity: G(() => opacity) }));
	const cube = new G3D.Cuboid_Dimensions(
		G(() => px),
		G(() => py),
		G(() => pz),
		G(() => width),
		G(() => depth),
		G(() => height)
	);
	// graph.add(new G3D.SurfaceLikeGraphic({ obj: cube, color: C('blue'), opacity: G(() => opacity) }));
	const eq2 = new Equation2_1(G(() => parseXY(equationStr) ?? (() => NaN)));
	// graph.add(eq2.toSurfaceLike3D({ color: C('cyan') }));

	const v = new G3D.PlacedVec3_Cartesian(0, 0, 0, 1, -1, 1);
	graph.add(v.toLineLike3D({ color: C('red'), opacity: 0.5 }));
	graph.add(new G3D.Line(1, -1, 0, 0, 0, 1).toLineLike3D({ color: C('purple') }));

	// graph.add(
	// 	new G3D.Plane(5, 0, 0, -1, 0, 0, 16, 16).toSurfaceLike3D({ color: C('purple'), opacity: 0.5 })
	// );
	// graph.add(
	// 	new G3D.Plane(0, -5, 0, 0, 1, 0, 16, 16).toSurfaceLike3D({ color: C('purple'), opacity: 0.5 })
	// );
	// graph.add(
	// 	new G3D.Plane(0, 0, -5, 0, 0, 1, 16, 16).toSurfaceLike3D({ color: C('purple'), opacity: 0.5 })
	// );

	const segments = new G3D.LineSegments([
		new G3D.Point(1, 1, 1),
		new G3D.Point(1, 1, 2),
		new G3D.Point(1, 1.3, 3),
		new G3D.Point(1, 2, 4)
	]);
	// graph.add(segments.toLineLikeGraphic({ color: C('purple'), thickness: 4 }));

	// graph.add(new G3D.Line(-1, 0, 4.5, 0, 2, -0.8).toLineLike3D({ color: C('orange') }));

	// graph.add(new G3D.Point(0, 0, 3).toPointLike3D({ size: 80, color: C(150, 0, 0) }));

	// graph.add(
	// 	new Equation2_1((x, y) => Math.sin(x) * Math.cos(y) + 1).toSurfaceLike3D({ color: C('red') })
	// );

	onMount(() => {
		return () => graph.scene.dispose();
	});
</script>

<div class="m-4 flex flex-row gap-4">
	<G3D.Renderer {graph} class="aspect-square w-xl overflow-clip rounded-md border shadow" />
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
			min={0.1}
			max={5}
			altStep={0.1}
			stringify={{ fractionDigits: 1 }}
			defaultValue={1}
		/>
		<Label>Depth</Label>
		<NumberInput
			bind:value={depth}
			min={0.1}
			max={5}
			altStep={0.1}
			stringify={{ fractionDigits: 1 }}
			defaultValue={1}
		/>
		<Label>Height</Label>
		<NumberInput
			bind:value={height}
			min={0.1}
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
</div>
