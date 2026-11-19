<script lang="ts" module>
	import { onMount } from 'svelte';
	import type { Graph2DLayer as GraphLayer } from './GraphLayer.svelte';

	export type RendererLayerProps = {
		layer: GraphLayer;
		class?: string;
	};
</script>

<script lang="ts">
	let { layer, class: className = '' } = $props();

	let canvas: HTMLCanvasElement;

	onMount(() => {
		layer.setCanvas(canvas);
	});
</script>

<canvas bind:this={canvas} class={className}></canvas>
