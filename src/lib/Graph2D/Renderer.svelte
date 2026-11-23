<script lang="ts" module>
	export type Graph2DProps = {
		graph: G2D.Graph;
		class?: string;
	} & (
		| {
				moveableView?: boolean;
		  }
		| {
				heightFromRatio: number;
				moveableView?: false;
		  }
		| {
				widthFromRatio: number;
				moveableView?: false;
		  }
		| {}
	);
</script>

<script lang="ts">
	import { getResizeObserver } from '@nosuchwinds/unidentified-sv';
	import { cn } from '$lib/utils';
	import { onMount } from 'svelte';
	import * as G2D from '$lib/Graph2D';
	import { Vec2 } from '../vec.svelte.ts';
	import RendererLayer from './RendererLayer.svelte';
	import MoveableRectangleRenderer from './interactables/MoveableRectangleRenderer.svelte';
	import MoveableCircleRenderer from './interactables/MoveableCircleRenderer.svelte';
	import { deepCloneAttribute } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

	let { graph, class: className = '', ...restProps }: Graph2DProps = $props();
	let moveableView: boolean = $derived(
		'moveableView' in restProps ? (restProps.moveableView ?? false) : false
	);

	let hoverActive: boolean = $state(false);
	let hoverXpx: number = $state(0);
	let hoverYpx: number = $state(0);
	let hoverXcart: number = $state(0);
	let hoverYcart: number = $state(0);

	let container: HTMLDivElement;
	const resizeObserver = getResizeObserver();
	onMount(() => {
		const observerId = resizeObserver.observe(container, (entry) => {
			let width = entry.borderBoxSize[0].inlineSize;
			let height = entry.borderBoxSize[0].blockSize;
			if ('heightFromRatio' in restProps) {
				height = (graph.bounds.height / graph.bounds.width) * width * restProps.heightFromRatio;
				container.style.height = height + 'px';
			} else if ('widthFromRatio' in restProps) {
				width = (graph.bounds.width / graph.bounds.height) * height * restProps.widthFromRatio;
				container.style.width = width + 'px';
			}
			graph.widthPx = width;
			graph.heightPx = height;
			graph.layers.forEach((layer) => {
				if (layer.cvs === null) return;
				layer.cvs.width = width;
				layer.cvs.height = height;
				// This shouldn't be necessary; the $effect in GraphLayer.prototype.setCanvas should handle it, but for some reason it doesn't
				layer.render();
			});
		});

		if (graph.interactables.some((e) => e instanceof G2D.ValueDisplay2_1)) {
			container.addEventListener('mousemove', (e) => {
				const rect = container.getBoundingClientRect();
				hoverXpx = e.clientX - rect.left;
				hoverYpx = e.clientY - rect.top;
				[hoverXcart, hoverYcart] = graph.pxToCart(hoverXpx, hoverYpx);
				hoverActive = true;
			});
			container.addEventListener('mouseleave', () => {
				hoverActive = false;
			});
		}

		if (moveableView) {
			container.addEventListener('mousedown', (e) => {
				const downX = e.clientX;
				const downY = e.clientY;
				const { xMin, xMax, yMin, yMax } = graph.bounds;
				document.addEventListener('mousemove', handleMove);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', handleMove)
				);

				function handleMove(e: MouseEvent) {
					const dxPx = downX - e.clientX;
					const dyPx = e.clientY - downY;
					const dx = graph.pxToCartLengthX(dxPx);
					const dy = graph.pxToCartLengthY(dyPx);
					((graph.bounds.xMin = xMin + dx),
						(graph.bounds.xMax = xMax + dx),
						(graph.bounds.yMin = yMin + dy),
						(graph.bounds.yMax = yMax + dy));
				}
			});
		}

		return () => {
			resizeObserver.unobserve(observerId);
		};
	});
</script>

<div class={cn('', className)}>
	<div class="relative h-full w-full" bind:this={container}>
		{#each graph.layers as layer}
			<RendererLayer {layer} class="absolute" />
		{/each}
		{#each graph.interactables as interactable}
			{#if interactable.visible}
				{#if interactable instanceof G2D.DraggablePoint}
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div
						class="absolute size-3 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full opacity-20 hover:opacity-30"
						style="left: {graph.cartToPxX(interactable.obj.x)}px;
						top: {graph.cartToPxY(interactable.obj.y)}px;
						background-color: {interactable.color.hex};"
						onmousedown={() => {
							function handleMove(e: MouseEvent) {
								const [x, y] = graph.mouseEventToCart(e);
								(interactable as G2D.DraggablePoint).obj.x = x;
								(interactable as G2D.DraggablePoint).obj.y = y;
							}
							document.addEventListener('mousemove', handleMove);
							document.addEventListener(
								'mouseup',
								() => {
									document.removeEventListener('mousemove', handleMove);
								},
								{ once: true }
							);
						}}
					></div>
				{:else if interactable instanceof G2D.ValueDisplay2_1}
					{#if hoverActive}
						<div class="absolute" style="left:{hoverXpx}px;top:{hoverYpx}px;">
							{@render interactable.tooltipContent(
								[hoverXcart, hoverYcart],
								interactable.obj.eq(hoverXcart, hoverYcart)
							)}
						</div>
					{/if}
				{:else if interactable instanceof G2D.MoveableRectangle}
					<MoveableRectangleRenderer {graph} {interactable} />
				{:else if interactable instanceof G2D.MoveableCircle}
					<MoveableCircleRenderer {graph} {interactable} />
				{/if}
			{/if}
		{/each}
	</div>
</div>
