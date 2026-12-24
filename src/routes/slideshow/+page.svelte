<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import Slide from './Slide.svelte';
	import * as G2D from '$lib/Graph2D';
	import * as G3D from '$lib/Graph3D';
	import { goto } from '$app/navigation';
	import NavWidget from './NavWidget.svelte';
	import TitleSlide from './TitleSlide2.svelte';
	import Riemann2D from '../demo/riemann-1d/+page.svelte';
	import Riemann3D from '../demo/riemann-2d/+page.svelte';
	import LineIntegral from '../demo/line-integral/+page.svelte';
	import Partials from '../demo/partials/+page.svelte';
	import Substitution from '../demo/2d-substitution/+page.svelte';
	import VecField from '../demo/vector-field/+page.svelte';

	const slides: { slide: Snippet; title: string; image?: string }[] = [
		{ slide: titleSlide, title: 'Title' },
		{ slide: desmosRiemann, title: 'Desmos' },
		{ slide: architecture, title: 'Architecture' },
		{ slide: goal, title: 'Goal' },
		{ slide: riemann2d, title: '1D Riemann sum' },
		{ slide: riemann3d, title: '2D Riemann sum' },
		{ slide: lineIntegral, title: 'Line integral' },
		{ slide: vecField, title: 'Vector field' },
		{ slide: partials, title: 'Partials' },
		{ slide: substitution, title: '2D substitution' }
	];

	let slideNum: number = $state(NaN);

	onMount(() => {
		const params = new URLSearchParams(window.location.search);
		const querySlide = params.get('slide');
		if (querySlide !== null && !isNaN(parseInt(querySlide))) slideNum = parseInt(querySlide);
		else slideNum = 0;

		$effect(() => {
			const querySlide = params.get('slide');
			if (querySlide !== null && !isNaN(parseInt(querySlide))) slideNum = parseInt(querySlide);
		});

		$effect(() => {
			params.set('slide', slideNum.toString());
			const newUrl =
				window.location.protocol +
				'//' +
				window.location.host +
				window.location.pathname +
				'?' +
				params.toString();
			goto(newUrl);
		});
	});
</script>

<svelte:head><title>Slideshow | Math Demos</title></svelte:head>

{#snippet titleSlide()}
	<TitleSlide />
{/snippet}
{#snippet desmosRiemann()}
	<Slide class="relative">
		<div class="absolute top-0 left-0">
			<div
				class="rounded-br-xl bg-background px-6 py-3 text-4xl font-bold shadow-[0_0_16px_16px] shadow-background"
			>
				Desmos: great, but limited.
			</div>
		</div>
		<iframe
			src="https://www.desmos.com/3d/axl4s3yzjj"
			frameborder="0"
			class="h-full w-full"
			title="Riemann sum 3D | Desmos"
		></iframe>
	</Slide>
{/snippet}
{#snippet architecture()}
	<Slide class="px-[10vw] pt-[10vh]">
		<h2 class="mb-8 text-5xl font-bold">Architecture</h2>
		<ul class="list-inside list-disc space-y-2 pl-2 text-2xl">
			<li>Svelte + SvelteKit with Vite</li>
			<li>HTML Canvas API for 2D</li>
			<li>THREE.js for 3D</li>
		</ul>
	</Slide>
{/snippet}
{#snippet goal()}
	<Slide class="px-[10vw] pt-[10vh]">
		<h2 class="mb-8 text-5xl font-bold">The goal</h2>
		<ul class="list-inside list-disc space-y-2 pl-2 text-2xl">
			<li>Instructors can demo concepts in class</li>
			<li>Students can directly manipulate on their own devices</li>
		</ul>
		<div class=" mt-16 w-3/4 text-3xl font-medium">
			This project takes the form of a series of discreet demos, each demonstrating one concept a
			student might encounter in class.
		</div>
	</Slide>
{/snippet}
{#snippet riemann2d()}
	<Riemann2D />
{/snippet}
{#snippet riemann3d()}
	<Riemann3D />
{/snippet}
{#snippet substitution()}
	<Substitution />
{/snippet}
{#snippet lineIntegral()}
	<LineIntegral />
{/snippet}
{#snippet vecField()}
	<VecField />
{/snippet}
{#snippet partials()}
	<Partials />
{/snippet}

{@render slides[slideNum]?.slide?.()}

<NavWidget {slides} bind:slideNum />
