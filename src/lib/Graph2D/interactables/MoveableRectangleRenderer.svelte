<script lang="ts" module>
	export type MoveableRectangleRendererProps = {
		graph: G2D.Graph;
		interactable: G2D.MoveableRectangle;
	};
</script>

<script lang="ts">
	import * as G2D from '$lib/Graph2D';
	let { graph, interactable }: MoveableRectangleRendererProps = $props();
</script>

<div
	class="absolute"
	style="
    left: {graph.cartToPxX(interactable.obj.left)}px;
    right: {graph.widthPx - graph.cartToPxX(interactable.obj.right)}px;
    top: {graph.cartToPxY(interactable.obj.top)}px;
    bottom: {graph.heightPx - graph.cartToPxY(interactable.obj.bottom)}px;
  "
>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="relative h-full w-full">
		<div
			class="absolute h-full w-full cursor-move"
			onmousedown={(e) => {
				e.preventDefault();
				const leftStart = graph.cartToPxX(interactable.obj.left);
				const rightStart = graph.cartToPxX(interactable.obj.right);
				const topStart = graph.cartToPxY(interactable.obj.top);
				const bottomStart = graph.cartToPxY(interactable.obj.bottom);
				const downX = e.clientX;
				const downY = e.clientY;
				document.addEventListener('mousemove', moveHandler);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', moveHandler)
				);
				function moveHandler(e: MouseEvent) {
					const dx = e.clientX - downX;
					const dy = e.clientY - downY;
					interactable.obj.left = graph.pxToCartX(leftStart + dx);
					interactable.obj.right = graph.pxToCartX(rightStart + dx);
					interactable.obj.top = graph.pxToCartY(topStart + dy);
					// prettier-ignore
					interactable.obj.bottom = graph.pxToCartY(bottomStart + dy);
				}
			}}
		></div>
		<div
			class="absolute top-0 h-2 w-full -translate-y-1/2 cursor-ns-resize"
			onmousedown={(e) => {
				e.preventDefault();
				const topStart = graph.cartToPxY(interactable.obj.top);
				const downY = e.clientY;
				document.addEventListener('mousemove', moveHandler);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', moveHandler)
				);
				function moveHandler(e: MouseEvent) {
					const dy = e.clientY - downY;
					interactable.obj.top = graph.pxToCartY(topStart + dy);
				}
			}}
		></div>
		<div
			class="absolute bottom-0 h-2 w-full translate-y-1/2 cursor-ns-resize"
			onmousedown={(e) => {
				e.preventDefault();
				const bottomStart = graph.cartToPxY(interactable.obj.bottom);
				const downY = e.clientY;
				document.addEventListener('mousemove', moveHandler);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', moveHandler)
				);
				function moveHandler(e: MouseEvent) {
					const dy = e.clientY - downY;
					interactable.obj.bottom = graph.pxToCartY(bottomStart + dy);
				}
			}}
		></div>
		<div
			class="absolute left-0 h-full w-2 -translate-x-1/2 cursor-ew-resize"
			onmousedown={(e) => {
				e.preventDefault();
				const leftStart = graph.cartToPxX(interactable.obj.left);
				const downX = e.clientX;
				document.addEventListener('mousemove', moveHandler);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', moveHandler)
				);
				function moveHandler(e: MouseEvent) {
					const dx = e.clientX - downX;
					interactable.obj.left = graph.pxToCartX(leftStart + dx);
				}
			}}
		></div>
		<div
			class="absolute right-0 h-full w-2 translate-x-1/2 cursor-ew-resize"
			onmousedown={(e) => {
				e.preventDefault();
				const rightStart = graph.cartToPxX(interactable.obj.right);
				const downX = e.clientX;
				document.addEventListener('mousemove', moveHandler);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', moveHandler)
				);
				function moveHandler(e: MouseEvent) {
					const dx = e.clientX - downX;
					interactable.obj.right = graph.pxToCartX(rightStart + dx);
				}
			}}
		></div>
		<div
			class="absolute top-0 right-0 size-3 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize"
			onmousedown={(e) => {
				e.preventDefault();
				const rightStart = graph.cartToPxX(interactable.obj.right);
				const topStart = graph.cartToPxY(interactable.obj.top);
				const downX = e.clientX;
				const downY = e.clientY;
				document.addEventListener('mousemove', moveHandler);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', moveHandler)
				);
				function moveHandler(e: MouseEvent) {
					const dx = e.clientX - downX;
					const dy = e.clientY - downY;
					interactable.obj.right = graph.pxToCartX(rightStart + dx);
					interactable.obj.top = graph.pxToCartY(topStart + dy);
				}
			}}
		></div>
		<div
			class="absolute top-0 left-0 size-3 -translate-1/2 cursor-nwse-resize"
			onmousedown={(e) => {
				e.preventDefault();
				const leftStart = graph.cartToPxX(interactable.obj.left);
				const topStart = graph.cartToPxY(interactable.obj.top);
				const downX = e.clientX;
				const downY = e.clientY;
				document.addEventListener('mousemove', moveHandler);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', moveHandler)
				);
				function moveHandler(e: MouseEvent) {
					const dx = e.clientX - downX;
					const dy = e.clientY - downY;
					interactable.obj.left = graph.pxToCartX(leftStart + dx);
					interactable.obj.top = graph.pxToCartY(topStart + dy);
				}
			}}
		></div>
		<div
			class="absolute bottom-0 left-0 size-3 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize"
			onmousedown={(e) => {
				e.preventDefault();
				const leftStart = graph.cartToPxX(interactable.obj.left);
				const bottomStart = graph.cartToPxY(interactable.obj.bottom);
				const downX = e.clientX;
				const downY = e.clientY;
				document.addEventListener('mousemove', moveHandler);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', moveHandler)
				);
				function moveHandler(e: MouseEvent) {
					const dx = e.clientX - downX;
					const dy = e.clientY - downY;
					interactable.obj.left = graph.pxToCartX(leftStart + dx);
					interactable.obj.bottom = graph.pxToCartY(bottomStart + dy);
				}
			}}
		></div>
		<div
			class="absolute right-0 bottom-0 size-3 translate-1/2 cursor-nwse-resize"
			onmousedown={(e) => {
				e.preventDefault();
				const rightStart = graph.cartToPxX(interactable.obj.right);
				const bottomStart = graph.cartToPxY(interactable.obj.bottom);
				const downX = e.clientX;
				const downY = e.clientY;
				document.addEventListener('mousemove', moveHandler);
				document.addEventListener('mouseup', () =>
					document.removeEventListener('mousemove', moveHandler)
				);
				function moveHandler(e: MouseEvent) {
					const dx = e.clientX - downX;
					const dy = e.clientY - downY;
					interactable.obj.right = graph.pxToCartX(rightStart + dx);
					interactable.obj.bottom = graph.pxToCartY(bottomStart + dy);
				}
			}}
		></div>
	</div>
</div>
