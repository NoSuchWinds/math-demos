<script lang="ts">
	import { type Snippet } from 'svelte';
	import Slide from './Slide.svelte';
	import * as G2D from '$lib/Graph2D';
	import * as G3D from '$lib/Graph3D';
	import NavWidget from './NavWidget.svelte';
	import TitleSlide from './TitleSlide2.svelte';
	import LineIntegral from '../demo/lineIntegral/+page.svelte';

	const slides: { slide: Snippet; title: string; image?: string }[] = [
		{ slide: titleSlide, title: 'Title' },
		{ slide: lineIntegral, title: 'Line integral' }
	];

	let slideNum: number = $state(0);
</script>

{#snippet titleSlide()}
	<!-- <Slide class="flex flex-col gap-10 px-[15vw] pt-[30vh]">
		<h1 class="text-4xl font-bold">Interactive visualizations of calculus concepts</h1>
		<div class="text-gray-400">Jane Pauley-DeLapp</div>
	</Slide> -->
	<TitleSlide />
{/snippet}
{#snippet lineIntegral()}
	<LineIntegral />
{/snippet}

{@render slides[slideNum].slide?.()}

<NavWidget {slides} bind:slideNum />
