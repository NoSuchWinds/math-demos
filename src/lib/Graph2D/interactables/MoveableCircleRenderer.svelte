<script lang="ts" module>
	export type MoveableCircleRendererProps = {
		graph: G2D.Graph;
		interactable: G2D.MoveableCircle;
	};
</script>

<script lang="ts">
	import * as G2D from '$lib/Graph2D';

	let { graph, interactable }: MoveableCircleRendererProps = $props();
</script>

<div
	class="absolute -translate-1/2"
	style="
    left: {graph.cartToPxX(interactable.obj.x)}px;
    top: {graph.cartToPxY(interactable.obj.y)}px;
    width: {graph.cartToPxLengthX(interactable.obj.radius * 2)}px;
    height: {graph.cartToPxLengthY(interactable.obj.radius * 2)}px;
    border-radius: 50% 50%;
  "
>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="relative h-full w-full">
		<div
			class="absolute h-full w-full cursor-move"
			onmousedown={(e) => {
				e.preventDefault();
				const xStart = graph.cartToPxX(interactable.obj.x);
				const yStart = graph.cartToPxY(interactable.obj.y);
				const downX = e.clientX;
				const downY = e.clientY;
				document.addEventListener('mousemove', moveHandler);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', moveHandler)
				);
				function moveHandler(e: MouseEvent) {
					const dx = e.clientX - downX;
					const dy = e.clientY - downY;
					interactable.obj.x = graph.pxToCartX(xStart + dx);
					interactable.obj.y = graph.pxToCartY(yStart + dy);
				}
			}}
		></div>
		<div
			class="absolute right-0 bottom-1/2 flex size-3 translate-1/2 cursor-ew-resize items-center justify-center"
			onmousedown={(e) => {
				e.preventDefault();
				const radiusStart = graph.cartToPxLengthX(interactable.obj.radius);
				const downX = e.clientX;
				document.addEventListener('mousemove', moveHandler);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', moveHandler)
				);
				function moveHandler(e: MouseEvent) {
					const dx = e.clientX - downX;
					interactable.obj.radius = graph.pxToCartLengthX(radiusStart + dx);
				}
			}}
		>
			<div class="size-2 rounded-full bg-gray-600/40 shadow"></div>
		</div>
	</div>
</div>
