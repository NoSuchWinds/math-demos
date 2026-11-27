<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation2_1 } from '$lib/Equation2_1';
	import { G } from '$lib/FlexVal.svelte';
	import * as G3D from '$lib/Graph3D';
	import { NumberInput } from '@nosuchwinds/unidentified-sv';

	let px = $state(0);
	let py = $state(0);
	let pz = $state(1);
	let opacity = $state(1);

	const graph = new G3D.Graph({});
	const eq1 = new Equation2_1((x: number, y: number) => Math.sin(x) * Math.cos(y) + 1);
	// graph.add(eq1.toSurfaceLike3D({ color: C('red') }));
	const point = new G3D.Point(
		G(() => px),
		G(() => py),
		G(() => pz)
	);
	graph.add(new G3D.PointLikeGraphic({ obj: point, color: C('red'), opacity: G(() => opacity) }));
</script>

<div class="m-4 flex flex-row gap-4">
	<G3D.Renderer {graph} class="aspect-square w-xl border shadow" />
	<div class="flex flex-col gap-2">
		<NumberInput
			bind:value={px}
			min={-5}
			max={5}
			altStep={0.1}
			stringify={{ fractionDigits: 1 }}
			defaultValue={0}
		/>
		<NumberInput
			bind:value={py}
			min={-5}
			max={5}
			altStep={0.1}
			stringify={{ fractionDigits: 1 }}
			defaultValue={0}
		/>
		<NumberInput
			bind:value={pz}
			min={-5}
			max={5}
			altStep={0.1}
			stringify={{ fractionDigits: 1 }}
			defaultValue={0}
		/>
		<NumberInput
			bind:value={opacity}
			min={0}
			max={1}
			step={0.1}
			altStep={0.01}
			stringify={{ fractionDigits: 2 }}
			defaultValue={1}
		/>
	</div>
</div>
