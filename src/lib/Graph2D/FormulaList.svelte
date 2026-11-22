<script lang="ts" module>
	export type FormulaListProps = {
		graph: G2D.Graph;
	};
</script>

<script lang="ts">
	import { Equation2_1 } from '$lib/Equation2_1';
	import { G } from '$lib/FlexVal.svelte';
	import { parseXY } from '$lib/formulae';
	import { onMount } from 'svelte';
	import * as G2D from '.';
	import FormulaEditor from './FormulaEditor.svelte';
	import { uuid } from '@nosuchwinds/unidentified-sv/utils';
	import { petroff10 } from '$lib/palettes/categorical';
	import { Button } from '@nosuchwinds/unidentified-sv';
	import { Plus } from '@nosuchwinds/unidentified-sv/icons';

	let { graph }: FormulaListProps = $props();

	let ids: string[] = $state([]);
	let textValues: Record<string, string> = $state({});
	let graphics: Record<string, G2D.LineLikeGraphic> = $state({});
	let deleteFns: Record<string, (hadFocus: boolean) => void> = {};
	let focusFns: Record<string, () => void> = $state({});

	// $inspect(ids);
	// $inspect(graphics);

	const palette = petroff10;
	let colorForNewFormulaIndex = 0;

	graph.add(new G2D.CompoundObject(G(() => Object.values(graphics))));

	function newFormula(afterId?: string) {
		const id = uuid();
		textValues[id] = '';
		graphics[id] = new Equation2_1(G(() => parseXY(textValues[id]) ?? (() => NaN))).toLineLike2D({
			color: palette[colorForNewFormulaIndex].color
		});
		deleteFns[id] = (hadFocus: boolean) => {
			const index = ids.findIndex((e) => e === id);
			if (index !== -1) ids.splice(index, 1);
			delete textValues[id];
			delete graphics[id];
			delete deleteFns[id];
			if (hadFocus) {
				if (ids.length === 0) newFormula();
				else if (index === 0) focusFns[ids[0]]();
				else focusFns[ids[index - 1]]();
			}
			if (ids.length === 0) newFormula();
		};
		if (afterId) {
			const index = ids.findIndex((e) => e === afterId);
			if (index === -1) ids.push(id);
			else ids.splice(index + 1, 0, id);
		} else ids.push(id);
		setTimeout(() => {
			focusFns[id]();
		}, 0);

		colorForNewFormulaIndex++;
		if (colorForNewFormulaIndex >= palette.length) colorForNewFormulaIndex = 0;
	}

	onMount(() => {
		newFormula();
	});
</script>

<div class="relative h-full">
	<div class="h-full overflow-y-scroll">
		<div class="flex flex-col">
			{#each ids as id (id)}
				<FormulaEditor
					bind:textValue={textValues[id]}
					graphic={graphics[id]}
					deleteFn={deleteFns[id]}
					bind:focusFn={focusFns[id]}
					{id}
					newFormulaFn={newFormula}
				/>
			{/each}
			<div class="relative cursor-pointer" aria-hidden="true" onclick={() => newFormula()}>
				<div class="flex h-10 flex-row items-stretch">
					<div class="w-15 bg-secondary"></div>
					<div class="border-l"></div>
				</div>
				<div
					class="absolute inset-0 bg-[linear-gradient(to_top,var(--background),color(from_var(--background)_srgb_r_g_b/0)_100%)]"
				></div>
			</div>
			<div class="h-10"></div>
		</div>
	</div>
	<div class="absolute right-2 bottom-2 z-20 rounded-lg bg-background shadow-md">
		<Button
			size="icon-lg"
			variant="default"
			class="rounded-lg border-0"
			onclick={() => newFormula()}
			aria-label="New formula"
		>
			<Plus class="size-5" />
		</Button>
	</div>
</div>
