<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation1_2 } from '$lib/Equation1_2';
	import { G } from '$lib/FlexVal.svelte';
	import * as G2D from '$lib/Graph2D';
	import Slider from '$lib/Slider.svelte';
	import { convertRange } from '$lib/utils';
	import { convertLatexToMarkup } from 'mathlive/ssr';
	import 'mathlive/static.css';
	import { onMount } from 'svelte';
	import { Renderer } from 'three/webgpu';

	const graph = new G2D.Graph({
		bounds: new G2D.Rectangle_Bounds(-1.5, 2.5, -0.5, 1.9),
		gridlines: { showNumbers: false }
	});

	const radPerSec = 0.12;

	let a = $state(1);
	const geta = G(() => a);
	let phi = $state(0);
	const cornerPhi = Math.PI / 4;
	let rMax = $derived.by(() => {
		if (phi < cornerPhi) return a / Math.cos(phi);
		else return a / Math.sin(phi);
	});

	const square = new G2D.Rectangle_Dimensions(0, 0, geta, geta);
	const rightEdge = new G2D.LineSegmentValues(geta, 0, geta, geta);
	const topEdge = new G2D.LineSegmentValues(0, geta, geta, geta);
	const edgePoint = new G2D.Point(
		G(() => rMax * Math.cos(phi)),
		G(() => rMax * Math.sin(phi))
	);
	const ray = new G2D.LineSegmentPoints(new G2D.Point(0, 0), edgePoint);
	const redArea = new G2D.Polygon([
		new G2D.Point(0, 0),
		new G2D.Point(geta, 0),
		new G2D.Point(
			geta,
			G(() => edgePoint.y)
		)
	]);
	const blueArea = new G2D.Polygon([
		new G2D.Point(0, 0),
		new G2D.Point(geta, geta),
		new G2D.Point(
			G(() => edgePoint.x),
			geta
		)
	]);

	graph.add(square.toAreaLike2D({ color: C('#aaa'), opacity: 0.1 }));
	graph.add(rightEdge.toLineLike2D({ color: C('red'), thickness: 3 }));
	graph.add(topEdge.toLineLike2D({ color: C('blue'), thickness: 3 }));
	graph.add(redArea.toAreaLike2D({ color: C('red'), opacity: 0.4 }));
	graph.add(blueArea.toAreaLike2D({ color: C('blue'), opacity: 0.4 }));
	graph.add(ray.toLineLike2D({ color: C('black'), thickness: 3 }));
	graph.add(edgePoint.toGraphic({ color: C('black') }));

	const graph2 = new G2D.Graph({
		bounds: new G2D.Rectangle_Bounds(-0.2, Math.PI / 2 + 0.1, -0.2, Math.sqrt(2) + 0.2),
		axes: { xLabel: 'φ', yLabel: 'r_max' }
	});
	const redTrace = new Equation1_2((t: number) => {
		const phiInput = convertRange([0, 1], [0, cornerPhi], t);
		return [phiInput, a / Math.cos(phiInput)];
	});
	const blueTrace = new Equation1_2((t: number) => {
		const phiInput = convertRange([0, 1], [cornerPhi, Math.PI / 2], t);
		return [phiInput, a / Math.sin(phiInput)];
	});
	const redTraceProgress = new Equation1_2((t: number) => {
		const phiInput = convertRange([0, 1], [0, Math.min(phi, cornerPhi)], t);
		return [phiInput, a / Math.cos(phiInput)];
	});
	const blueTraceProgress = new Equation1_2((t: number) => {
		const phiInput = convertRange([0, 1], [cornerPhi, Math.max(phi, cornerPhi)], t);
		return [phiInput, a / Math.sin(phiInput)];
	});
	graph2.add(redTrace.toLineLike2D({ color: C('red'), thickness: 1 }));
	graph2.add(blueTrace.toLineLike2D({ color: C('blue'), thickness: 1 }));
	graph2.add(redTraceProgress.toLineLike2D({ color: C('red'), thickness: 3 }));
	graph2.add(blueTraceProgress.toLineLike2D({ color: C('blue'), thickness: 3 }));

	let container: HTMLDivElement;
	let phiDragging = $state(false);

	function reset() {
		phi = 0;
	}

	onMount(() => {
		requestAnimationFrame(animate);

		let prevFrame = NaN;
		function animate(t: number) {
			const elapsed = (isNaN(prevFrame) ? 16 : t - prevFrame) / 1000;
			if (!phiDragging) {
				phi += elapsed * radPerSec;
				if (phi >= Math.PI / 2) reset();
			}
			requestAnimationFrame(animate);
		}
	});
</script>

<div class="relative h-dvh w-dvw" bind:this={container}>
	<G2D.Renderer {graph} class="h-full w-full" resizeYtoRatio={1} />

	<div class="absolute inset-0 z-10 mx-[15vw] mt-[20vh] flex flex-col items-start gap-[5vh]">
		<h1 class="w-fit text-5xl font-bold text-shadow-lg">
			Interactive visualizations<br />of calculus concepts
		</h1>
		<div class="w-fit text-2xl text-shadow-md">Jane Pauley-DeLapp</div>
	</div>

	<div class="absolute right-[6vw] bottom-[25vh] flex flex-col items-end gap-8 text-2xl">
		<G2D.Renderer
			graph={graph2}
			class="w-sm rounded border bg-background shadow-lg"
			heightFromRatio={1}
		/>
		<div class="flex flex-col items-start gap-2">
			<div class="">
				{@html convertLatexToMarkup(`\\phi=${phi.toFixed(2)}`)}
			</div>
			<div class="flex flex-row items-center gap-1">
				{@html convertLatexToMarkup('r_{\\mathrm{max}}=')}
				{#if phi <= cornerPhi}
					<span class="text-red-500">
						{@html convertLatexToMarkup('\\frac{a}{\\cos(\\phi)}')}
					</span>
				{:else}
					<span class="text-blue-500">
						{@html convertLatexToMarkup('\\frac{a}{\\sin(\\phi)}')}
					</span>
				{/if}
				{@html convertLatexToMarkup(`=${rMax.toFixed(2)}`)}
			</div>
			<div class="flex h-8 w-full flex-row items-center">
				<Slider
					bind:value={phi}
					min={0}
					max={Math.PI / 2}
					step={0.01}
					bind:dragging={phiDragging}
				/>
			</div>
		</div>
	</div>
</div>
