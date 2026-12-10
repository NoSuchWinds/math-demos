<script lang="ts" module>
	export type ZScaleSliderProps = {
		graph: G3D.Graph;
		class?: string;
	};
</script>

<script lang="ts">
	import { clamp, cn, convertRange } from '$lib/utils';

	import * as G3D from '.';

	let { graph, class: className = '' }: ZScaleSliderProps = $props();

	const height = 150;
	const stops = [0.25, 0.5, 1, 2, 5];
	const snapToStopDistance = 4;
	let track: HTMLDivElement;
	let dragging = $state(false);
	const stopsInclusive = [0.1, ...stops, 10];
	const stopsPx = stops.map(zScaleToPx);
	let displayValue = $derived.by(() => {
		const str = graph.zScale.toString();
		if (!str.includes('.')) return str;
		if (str.split('.')[1].length <= 2) return str;
		return graph.zScale.toFixed(2);
	});

	function zScaleToPx(zScale: number): number {
		return convertRange([-1, 1], [0, height], Math.log10(zScale));
	}
	function pxToZScale(px: number): number {
		return Math.pow(10, convertRange([0, height], [-1, 1], px));
	}
	function setValue(px: number, stopOverride = false) {
		if (!stopOverride)
			for (let i = 0; i < stopsPx.length; i++) {
				const stop = stopsPx[i];
				if (Math.abs(stop - px) < snapToStopDistance) {
					px = stop;
					break;
				}
			}
		graph.zScale = clamp(0.1, pxToZScale(px), 10);
	}
</script>

<div class={cn('flex flex-col items-center', className)} style="height: {height}px;">
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="relative flex w-1.5 grow flex-col items-center rounded-full bg-gray-400/40"
		ondblclick={() => {
			graph.zScale = 1;
		}}
		bind:this={track}
	>
		<div
			class={cn(
				'group absolute z-10 flex size-5 translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-primary/40 transition-colors duration-200 hocus:bg-primary',
				dragging && 'bg-primary'
			)}
			style="bottom: {zScaleToPx(graph.zScale)}px"
			role="slider"
			aria-label="Z scale"
			aria-valuemin={0.1}
			aria-valuemax={10}
			aria-valuenow={graph.zScale}
			tabindex="0"
			onmousedown={(e) => {
				dragging = true;
				const startY = e.clientY;
				const startPx = zScaleToPx(graph.zScale);
				document.addEventListener('mousemove', handleMove);
				document.addEventListener(
					'mouseup',
					() => {
						document.removeEventListener('mousemove', handleMove);
						dragging = false;
					},
					{ once: true }
				);

				function handleMove(e: MouseEvent) {
					const dy = e.clientY - startY;
					setValue(startPx - dy);
				}
			}}
			onkeydown={(e) => {
				// TODO: this is not a good experience when we have a small step size for a near-continuous variable
				if (e.code === 'ArrowUp') {
					e.preventDefault();
					const pxNow = zScaleToPx(graph.zScale);
					if (e.metaKey) {
						const found = stopsInclusive.find((stop) => stop > graph.zScale);
						if (found) graph.zScale = found;
					} else {
						setValue(
							pxNow + 3,
							stopsPx.some((stop) => Math.abs(pxNow - stop) < 0.1)
						);
					}
				}
				if (e.code === 'ArrowDown') {
					e.preventDefault();
					const pxNow = zScaleToPx(graph.zScale);
					if (e.metaKey) {
						const found = stopsInclusive.findLast((stop) => stop < graph.zScale);
						if (found) graph.zScale = found;
					} else {
						setValue(
							pxNow - 3,
							stopsPx.some((stop) => Math.abs(pxNow - stop) < 0.1)
						);
					}
				}
			}}
		>
			<div class="size-1.5 rounded-full bg-primary"></div>
			<div
				class={cn(
					// TODO: The blur doesn't actually work here. This needs to be rendered as a popover, relative to the document body (https://medium.com/@aqib-2/why-backdrop-filter-fails-with-positioned-child-elements-0b82b504f440)
					'absolute -left-2 hidden -translate-x-full rounded bg-background/80 px-2 tabular-nums shadow backdrop-blur-sm select-none group-hocus:block',
					dragging && 'block'
				)}
				aria-hidden="true"
			>
				{graph.zScale.toFixed(2)}
			</div>
		</div>
		{#each stopsPx as px}
			<div
				class="absolute -left-0.5 w-1 -translate-x-full border-b border-gray-500"
				style="bottom: {px}px;"
			></div>
		{/each}
	</div>
</div>
