<script lang="ts">
	import * as G2D from '$lib/Graph2D';

	const graph = new G2D.Graph();
</script>

<div class="grid h-dvh grid-cols-[1fr_24rem]">
	<G2D.Renderer {graph} moveableView={true} class="h-full" resizeXtoRatio={1} />

	<div class="overflow-hidden border-l shadow-lg">
		<G2D.FormulaList {graph} />
	</div>
</div>
