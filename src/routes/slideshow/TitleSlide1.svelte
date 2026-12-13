<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation2_2 } from '$lib/Equation2_2';
	import { G } from '$lib/FlexVal.svelte';
	import * as G2D from '$lib/Graph2D';
	import { Vec2 } from '$lib/vec.svelte';
	import { getResizeObserver } from '@nosuchwinds/unidentified-sv';
	import { onMount } from 'svelte';

	const graph = new G2D.Graph({ axes: { show: false }, gridlines: { show: false } });
	const resizeObserver = getResizeObserver();

	type magnet = {
		north: G2D.Point;
		south: G2D.Point;
		magnitude: number;
	};

	const magents: magnet[] = [];

	const field = new Equation2_2((x: number, y: number) => {
		const result = new Vec2(0, 0);
		magents.forEach((magnet) => {
			const r_north = new Vec2(x - magnet.north.x, y - magnet.north.y);
			const r_south = new Vec2(x - magnet.south.x, y - magnet.south.y);

			const contribution = r_north
				.scaledBy(r_north.norm ** -2)
				.minus(r_south.scaledBy(r_south.norm ** -2));
			contribution.scaleBy(Math.pow(contribution.norm, -0.65));
			contribution.scaleBy(magnet.magnitude);
			result.add(contribution);
		});
		result.scaleBy(0.3);
		return [result.data[0], result.data[1]];
	});

	graph.add(field.toLineLike2D({ color: C('red'), opacity: 1 }));

	let container: HTMLElement;
	let title: HTMLElement;
	let author: HTMLElement;

	onMount(() => {
		let titleBox: DOMRect = title.getBoundingClientRect();
		let authorBox: DOMRect = author.getBoundingClientRect();

		resizeObserver.observe(container, () => {
			titleBox = title.getBoundingClientRect();
			authorBox = author.getBoundingClientRect();
		});

		magents.push({
			north: new G2D.Point(
				G(() => graph.pxToCartX(titleBox.left)),
				G(() => graph.pxToCartY(titleBox.top + titleBox.height / 2))
			),
			south: new G2D.Point(
				G(() => graph.pxToCartX(titleBox.right)),
				G(() => graph.pxToCartY(titleBox.top + titleBox.height / 2))
			),
			magnitude: 1
		});
		magents.push({
			north: new G2D.Point(
				G(() => graph.pxToCartX(authorBox.left)),
				G(() => graph.pxToCartY(authorBox.top + authorBox.height / 2))
			),
			south: new G2D.Point(
				G(() => graph.pxToCartX(authorBox.right)),
				G(() => graph.pxToCartY(authorBox.top + authorBox.height / 2))
			),
			magnitude: 0.3
		});
	});
</script>

<div class="relative h-dvh w-dvw" bind:this={container}>
	<G2D.Renderer {graph} class="h-full w-full" />
	<div class="absolute inset-0 mx-[15vw] mt-[30vh] flex flex-col items-start gap-[8vh]">
		<h1 class="big-white-shadow w-fit text-5xl font-bold" bind:this={title}>
			Interactive visualizations<br />of calculus concepts
		</h1>
		<div class="big-white-shadow w-fit text-2xl" bind:this={author}>Jane Pauley-DeLapp</div>
	</div>
	<div class="absolute inset-0 mx-[15vw] mt-[30vh] flex flex-col items-start gap-[8vh]">
		<h1 class="w-fit text-5xl font-bold" bind:this={title}>
			Interactive visualizations<br />of calculus concepts
		</h1>
		<div class="w-fit text-2xl" bind:this={author}>Jane Pauley-DeLapp</div>
	</div>
</div>

<style>
	.big-white-shadow {
		text-shadow:
			0 0 64px white,
			0 0 64px white,
			0 0 48px white,
			0 0 48px white,
			0 0 32px white,
			0 0 32px white,
			0 0 16px white,
			0 0 16px white,
			0 0 8px white,
			0 0 8px white,
			0 0 4px white,
			0 0 4px white,
			0 0 64px white,
			0 0 64px white,
			0 0 48px white,
			0 0 48px white,
			0 0 32px white,
			0 0 32px white,
			0 0 16px white,
			0 0 16px white,
			0 0 8px white,
			0 0 8px white,
			0 0 4px white,
			0 0 4px white;
	}
</style>
