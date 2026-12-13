<script lang="ts" module>
	export type Graph2DProps = {
		graph: G2D.Graph;
		recalculateSize?: () => void;
		class?: string;
	} & (
		| {
				resizeXtoRatio?: number;
				moveableView?: boolean;
		  }
		| {
				resizeYtoRatio?: number;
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

	let {
		graph,
		recalculateSize = $bindable(),
		class: className = '',
		...restProps
	}: Graph2DProps = $props();
	let moveableView: boolean = $derived(
		'moveableView' in restProps ? (restProps.moveableView ?? false) : false
	);

	let hoverActive: boolean = $state(false);
	let hoverXpx: number = $state(0);
	let hoverYpx: number = $state(0);
	let hoverXcart: number = $state(0);
	let hoverYcart: number = $state(0);

	let container: HTMLDivElement;
	let graphInteractions: HTMLDivElement;
	const resizeObserver = getResizeObserver();
	onMount(() => {
		function recalculate(width: number, height: number) {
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
		}

		const observerId = resizeObserver.observe(container, (entry) => {
			const width = entry.borderBoxSize[0].inlineSize;
			const height = entry.borderBoxSize[0].blockSize;
			recalculate(width, height);
		});

		setTimeout(() => {
			if ('resizeXtoRatio' in restProps && restProps.resizeXtoRatio !== undefined) {
				const currentRatio = graph.cartToPxLengthY(1) / graph.cartToPxLengthX(1);
				const targetWidth = graph.bounds.width / currentRatio / restProps.resizeXtoRatio;
				const extraWidth = (targetWidth - graph.bounds.width) / 2;
				graph.bounds.right += extraWidth;
				graph.bounds.left -= extraWidth;
			} else if ('resizeYtoRatio' in restProps && restProps.resizeYtoRatio !== undefined) {
				const currentRatio = graph.cartToPxLengthY(1) / graph.cartToPxLengthX(1);
				const targetHeight = (graph.bounds.height * currentRatio) / restProps.resizeYtoRatio;
				const extraHeight = (targetHeight - graph.bounds.height) / 2;
				graph.bounds.top += extraHeight;
				graph.bounds.bottom -= extraHeight;
			}
		}, 0);

		recalculateSize = () => {
			const bbox = container.getBoundingClientRect();
			const width = bbox.width;
			const height = bbox.height;
			recalculate(width, height);
		};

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
			graphInteractions.addEventListener('mousedown', (e) => {
				e.preventDefault();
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

			graphInteractions.addEventListener('wheel', (e) => {
				const ZOOM_SPEED = 0.98;

				e.preventDefault();
				const boundingBox = container.getBoundingClientRect();
				const zoomCenterX = graph.pxToCartX(e.clientX - boundingBox.left);
				const zoomCenterY = graph.pxToCartY(e.clientY - boundingBox.top);
				const leftShare = (zoomCenterX - graph.bounds.left) / graph.bounds.width;
				const rightShare = 1 - leftShare;
				const bottomShare = (zoomCenterY - graph.bounds.bottom) / graph.bounds.height;
				const topShare = 1 - bottomShare;

				const targetWidth = graph.bounds.width * Math.pow(ZOOM_SPEED, -e.deltaY);
				const targetHeight = graph.bounds.height * Math.pow(ZOOM_SPEED, -e.deltaY);

				const dWidth = targetWidth - graph.bounds.width;
				const dHeight = targetHeight - graph.bounds.height;

				graph.bounds.xMin -= dWidth * leftShare;
				graph.bounds.xMax += dWidth * rightShare;
				graph.bounds.yMin -= dHeight * bottomShare;
				graph.bounds.yMax += dHeight * topShare;

				console.log(graph.bounds.width, targetWidth);
				console.log(graph.bounds.height, targetHeight);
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
		<div class="absolute inset-0" bind:this={graphInteractions}></div>
		{#each graph.interactables as interactable}
			{#if interactable.visible}
				{#if interactable instanceof G2D.DraggablePoint}
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div
						class="absolute size-3 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full opacity-20 hover:opacity-30"
						style="left: {graph.cartToPxX(interactable.obj.x)}px;
						top: {graph.cartToPxY(interactable.obj.y)}px;
						background-color: {interactable.color.hex};"
						onmousedown={(e) => {
							e.preventDefault();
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
				{:else if interactable instanceof G2D.MoveableVerticalLine}
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div
						class="absolute h-full w-1 -translate-x-1/2 cursor-ew-resize"
						style="left: {graph.cartToPxX(interactable.obj.x)}px;"
						onmousedown={(e) => {
							e.preventDefault();
							const downPx = e.clientX;
							const downCart = interactable.obj.x;

							document.addEventListener('mousemove', handleMove);
							document.addEventListener(
								'mouseup',
								() => document.removeEventListener('mousemove', handleMove),
								{ once: true }
							);

							function handleMove(e: MouseEvent) {
								const dx = e.clientX - downPx;
								(interactable as G2D.MoveableVerticalLine).obj.x =
									downCart + graph.pxToCartLengthX(dx);
							}
						}}
					></div>
				{:else if interactable instanceof G2D.MoveableHorizontalLine}
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div
						class="absolute h-1 w-full -translate-y-1/2 cursor-ns-resize"
						style="top: {graph.cartToPxY(interactable.obj.y)}px;"
						onmousedown={(e) => {
							e.preventDefault();
							const downPx = e.clientY;
							const downCart = interactable.obj.y;

							document.addEventListener('mousemove', handleMove);
							document.addEventListener(
								'mouseup',
								() => document.removeEventListener('mousemove', handleMove),
								{ once: true }
							);

							function handleMove(e: MouseEvent) {
								const dx = e.clientY - downPx;
								(interactable as G2D.MoveableHorizontalLine).obj.y =
									downCart - graph.pxToCartLengthX(dx);
							}
						}}
					></div>
				{/if}
			{/if}
		{/each}
	</div>
</div>
