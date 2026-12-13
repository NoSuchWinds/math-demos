<script lang="ts">
	import { type Snippet } from 'svelte';
	import Slide from './Slide.svelte';
	import * as G2D from '$lib/Graph2D';
	import * as G3D from '$lib/Graph3D';
	import NavWidget from './NavWidget.svelte';
	import TitleSlide from './TitleSlide2.svelte';
	import Riemann2D from '../demo/riemann2d/+page.svelte';
	import Riemann3D from '../demo/riemann3d/+page.svelte';
	import LineIntegral from '../demo/lineIntegral/+page.svelte';
	import Partials from '../demo/partials/+page.svelte';

	const slides: { slide: Snippet; title: string; image?: string }[] = [
		{ slide: titleSlide, title: 'Title' },
		{ slide: riemann2d, title: '2D Riemann sum' },
		{ slide: riemann3d, title: '3D Riemann sum' },
		{ slide: lineIntegral, title: 'Line integral' },
		{ slide: partials, title: 'Partials' }
	];

	let slideNum: number = $state(0);
</script>

{#snippet titleSlide()}
	<TitleSlide />
{/snippet}
{#snippet riemann2d()}
	<Riemann2D />
{/snippet}
{#snippet riemann3d()}
	<Riemann3D />
{/snippet}
{#snippet lineIntegral()}
	<LineIntegral />
{/snippet}
{#snippet partials()}
	<Partials />
{/snippet}

{@render slides[slideNum].slide?.()}

<NavWidget {slides} bind:slideNum />
