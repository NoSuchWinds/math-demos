<script lang="ts">
	import { Equation2_1 } from '$lib/Equation2_1';
	import { G } from '$lib/FlexVal.svelte';
	import { parseXY } from '$lib/formulae';
	import * as G2D from '$lib/Graph2D';
	import { Checkbox, Input } from '@nosuchwinds/unidentified-sv';

	const graph = new G2D.Graph();
	let inputVal = $state('');
</script>

<div class="grid h-dvh grid-cols-[1fr_24rem]">
	<G2D.Renderer {graph} class="h-full" />

	<div class="flex flex-col overflow-y-scroll border-l shadow-lg">
		<G2D.FormulaList {graph} />
	</div>
</div>
