<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation2_1 } from '$lib/Equation2_1';
	import { Equation2_2 } from '$lib/Equation2_2';
	import { G } from '$lib/FlexVal.svelte';
	import { parseXY } from '$lib/formulae';
	import GlassPane from '$lib/GlassPane.svelte';
	import * as G2D from '$lib/Graph2D';
	import { approx } from '$lib/utils';
	import { Button, Input, NumberInput } from '@nosuchwinds/juice-sv';
	import { MousePointer2, Newspaper } from '@nosuchwinds/juice-sv/icons';
	import { convertLatexToMarkup } from 'mathlive/ssr';
	import 'mathlive/static.css';
	import { base } from '$app/paths';

	type demo = {
		id: string;
		title: string;
		desc?: string;
		noImage?: boolean;
	};
	const demos: demo[] = [
		{
			id: 'riemann-1d',
			title: '1D Riemann Sum'
		},
		{
			id: 'riemann-2d',
			title: '2D Riemann Sum'
		},
		{
			id: 'partials',
			title: 'Partial Derivatives'
		},
		{
			id: 'vector-field',
			title: 'Vector Field Visualizer',
			desc: 'Displays 2D vector fields like wind currents blowing particles.'
		},
		{
			id: '2d-substitution',
			title: '2D Substitution',
			desc: 'For an intuitive sense of polar, hyperbolic, and parabolic coordinates.'
		},
		{
			id: 'line-integral',
			title: 'Line Integral'
		}
	];

	const heroGraph = new G2D.Graph({ bounds: new G2D.Rectangle_Bounds(-2.5, 2.5, -2.5, 2.5) });
	let fieldXstr = $state('y');
	let fieldYstr = $state('-x');
	let fieldX = $derived(parseXY(fieldXstr));
	let fieldY = $derived(parseXY(fieldYstr));
	const field = new Equation2_2(
		G(() => (x: number, y: number) => [fieldX?.(x, y) ?? NaN, fieldY?.(x, y) ?? NaN])
	);
	heroGraph.add(field.toLineLike2D({ color: C('purple'), opacity: 0.6 }));
	const p = new G2D.Point(0.5, 0);
	$effect(() => {
		if (p.x > heroGraph.bounds.xMax) p.x = heroGraph.bounds.xMax;
		if (p.y > heroGraph.bounds.yMax) p.y = heroGraph.bounds.yMax;
		if (p.x < heroGraph.bounds.xMin) p.x = heroGraph.bounds.xMin;
		if (p.y < heroGraph.bounds.yMin) p.y = heroGraph.bounds.yMin;
	});
	heroGraph.add(p.toGraphic({ color: C('red') }));
	heroGraph.addInteractable(new G2D.DraggablePoint({ obj: p, color: C('red') }));
	heroGraph.add(
		new G2D.PlacedVec2(
			G(() => p.x),
			G(() => p.y),
			G(() => fieldX?.(p.x, p.y) ?? NaN),
			G(() => fieldY?.(p.x, p.y) ?? NaN)
		).toLineLike2D({ color: C('red') })
	);
</script>

<svelte:head><title>Math Demos</title></svelte:head>

<main
	class="grid grid-cols-[minmax(1rem,1fr)_minmax(0,960px)_minmax(1rem,1fr)] gap-y-8 *:col-start-2"
>
	<div class="full-width relative h-140 overflow-clip">
		<G2D.Renderer graph={heroGraph} class="absolute inset-0" resizeXtoRatio={1} />
		<div class="absolute right-0 -bottom-2 left-0 h-2 shadow-[0_0_8px_#aaaaaa66]"></div>
		<div
			class="pointer-events-none absolute inset-0 col-start-2 col-end-3 flex flex-col justify-between pt-16"
		>
			<div class="flex flex-col items-start gap-3">
				<h1 class="big-white-shadow max-w-140 text-5xl font-bold">
					Interactive visualizations of calculus concepts
				</h1>

				<Button
					variant="outline"
					size="sm"
					href="https://github.com/NoSuchWinds/math-demos/"
					target="_blank"
					class="pointer-events-auto glassy bg-background/60 hover:bg-muted/60"
				>
					View source
				</Button>
			</div>
			<GlassPane class="pointer-events-auto flex flex-col gap-4 self-end rounded-b-none">
				<div class="flex flex-row gap-2">
					<div class="self-center">
						{@html convertLatexToMarkup('\\vec{F}(x,y)=')}
					</div>
					<div class="w-1 border-y border-l border-black"></div>
					<div class="flex grow flex-col gap-1">
						<Input size="sm" bind:value={fieldXstr} />
						<Input size="sm" bind:value={fieldYstr} />
					</div>
					<div class="w-1 border-y border-r border-black"></div>
				</div>
				<div class="">
					{@html convertLatexToMarkup('P=(')}
					<NumberInput
						size="sm"
						bind:value={p.x}
						min={heroGraph.bounds.xMin}
						max={heroGraph.bounds.xMax}
						step={0.1}
						shiftStep={1}
						altStep={0.01}
						defaultValue={0}
						stringify={{ fractionDigits: 2 }}
					/>
					{@html convertLatexToMarkup(',')}
					<NumberInput
						size="sm"
						bind:value={p.y}
						min={heroGraph.bounds.yMin}
						max={heroGraph.bounds.yMax}
						step={0.1}
						shiftStep={1}
						altStep={0.01}
						defaultValue={0}
						stringify={{ fractionDigits: 2 }}
					/>
					{@html convertLatexToMarkup(')')}
				</div>
				{@html convertLatexToMarkup(
					`\\vec{F}(P)=[${approx(fieldX?.(p.x, p.y) ?? NaN, 2)},${approx(fieldY?.(p.x, p.y) ?? NaN, 2)}]`
				)}
			</GlassPane>
		</div>
	</div>

	<div class="">
		<h2 class="mb-4 text-2xl font-bold">Demos</h2>
		<div class="grid grid-cols-3 gap-4">
			{#each demos as demo}
				<div class="flex flex-col rounded-md border shadow has-[img:hover]:[&_h3]:underline">
					<a href="{base}/demo/{demo.id}" target="_blank" class="rounded-t-md">
						<img
							class="rounded-t-md"
							src="{base}/img/{demo.id}.png"
							alt="{demo.title} image"
							aria-hidden="true"
						/>
					</a>
					<div class="flex h-full flex-col justify-between gap-2 rounded-b-md border-t p-2">
						<a href="{base}/demo/{demo.id}" target="_blank" class="group">
							<h3 class="font-medium group-hover:underline">{demo.title}</h3>
							{#if demo.desc}
								<div class="text-sm text-gray-600">{demo.desc}</div>
							{/if}
						</a>
						<div class="flex flex-row gap-2 self-start">
							<Button variant="outline" size="sm" href="{base}/info/{demo.id}">
								<Newspaper />Read info
							</Button>
							<Button variant="outline" size="sm" href="{base}/demo/{demo.id}" target="_blank">
								<MousePointer2 />View Demo
							</Button>
						</div>
					</div>
				</div>
			{/each}
		</div>
	</div>

	<div class="">
		<h2 class="mb-4 text-2xl font-bold">Info</h2>
		<ul class="list-inside list-disc [&_a]:font-medium [&_a]:underline">
			<li><a href="{base}/info/navigating-in-3d">Navigating in 3D</a></li>
			<li><a href="{base}/slideshow" target="_blank">Slideshow presentation</a></li>
		</ul>
	</div>

	<div class="full-width mt-8 bg-gray-100 pt-8 pb-16 text-gray-400">
		<div class="col-start-2 flex flex-col gap-4">
			<!-- <div class="flex flex-row justify-between"> -->
			<div>© 2026 Jane Pauley-DeLapp</div>
			<div>
				Available under the <a href="https://mit-license.org/" class="underline">MIT License</a>
			</div>
			<!-- </div> -->
			<div>
				<a href="https://github.com/NoSuchWinds/math-demos" class="underline">View source</a>
			</div>
		</div>
	</div>
</main>

<style>
	.full-width {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: subgrid;
	}

	.big-white-shadow {
		text-shadow:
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
