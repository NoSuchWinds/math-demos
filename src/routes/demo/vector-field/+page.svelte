<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation2_2 } from '$lib/Equation2_2';
	import { parseXY } from '$lib/formulae';
	import * as G2D from '$lib/Graph2D';
	import { onMount } from 'svelte';
	import { Input } from '@nosuchwinds/juice-sv';
	import { convertLatexToMarkup } from 'mathlive/ssr';
	import 'mathlive/static.css';
	import GlassPane from '$lib/GlassPane.svelte';

	const graph = new G2D.Graph({ numLayers: 2 });
	graph.setAllBounds(2);

	let xEqStr = $state('sin(y)');
	let yEqStr = $state('sin(x)');
	const xEq = $derived(parseXY(xEqStr) ?? (() => NaN));
	const yEq = $derived(parseXY(yEqStr) ?? (() => NaN));

	const field1 = new Equation2_2((x: number, y: number) => [xEq(x, y), yEq(x, y)]);
	// const field1 = new Equation2_2((x: number, y: number) => [x * x - y * y - 4, 2 * x * y]);
	// const field1 = new Equation2_2((x: number, y: number) => [y * y, x * x]);
	// const field1 = new Equation2_2((x: number, y: number) => [Math.log(Math.abs(y)), Math.E ** x]);
	// graph.add(field1.toLineLike2D({ color: C('blue'), thickness: 1, opacity: 0.5 }), 0);

	const vecField = new G2D.VectorFieldVisualizer(field1, graph.layers[1], C('red'));

	onMount(() => {
		vecField.start(3000);

		$effect(() => {
			vecField.computeBounds();
		});
	});
</script>

<svelte:head><title>Vector Field Visualizer | Math Demos</title></svelte:head>

<div class="relative h-dvh w-dvw overflow-clip">
	<G2D.Renderer {graph} class="h-full w-full" moveableView={true} resizeXtoRatio={1} />

	<div
		class="pointer-events-none absolute inset-4 grid grid-cols-[1fr_320px] gap-4 *:pointer-events-auto"
	>
		<GlassPane class="col-start-2 max-h-full self-end overflow-y-scroll">
			<div class="flex flex-row items-stretch gap-2">
				<div class="self-center">
					{@html convertLatexToMarkup('\\vec{F}=')}
				</div>
				<div class="w-1 border-y border-l border-black"></div>
				<div class="flex grow flex-col gap-1">
					<Input bind:value={xEqStr} class="" />
					<Input bind:value={yEqStr} class="" />
				</div>
				<div class="w-1 border-y border-r border-black"></div>
			</div>
		</GlassPane>
	</div>
</div>
