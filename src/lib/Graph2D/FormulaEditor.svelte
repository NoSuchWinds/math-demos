<script lang="ts" module>
	export type FormulaEditorProps = {
		textValue: string;
		graphic: LineLikeGraphic;
		deleteFn: (hadFocus: boolean) => void;
		focusFn: () => void;
		id: string;
		newFormulaFn: (afterId?: string) => void;
	};
</script>

<script lang="ts">
	import { Equation2_1 } from '$lib/Equation2_1';
	import { G } from '$lib/FlexVal.svelte';

	import type { LineLikeGraphic } from '$lib/Graph2D';
	import LineLikeEditor from '$lib/Graph2D/LikeLikeStyleEditor.svelte';
	import { Input } from '@nosuchwinds/unidentified-sv';
	import { parseXY } from '../formulae';
	import { Key, X } from '@nosuchwinds/unidentified-sv/icons';
	import { onMount, type SvelteComponent } from 'svelte';

	let {
		textValue = $bindable(),
		graphic,
		deleteFn,
		focusFn = $bindable(),
		id,
		newFormulaFn
	}: FormulaEditorProps = $props();

	let input: HTMLElement | null = $state(null);

	onMount(() => {
		focusFn = () => input?.focus();
		input?.addEventListener('keydown', (e) => {
			if (e.key === 'Enter') newFormulaFn(id);
			if (e.key === 'Backspace' && textValue === '') {
				e.preventDefault();
				deleteFn(true);
			}
		});
	});
</script>

<div
	class="group flex flex-row items-stretch border-y border-r border-r-transparent transition-colors not-first:-mt-px focus-within:z-10 focus-within:border-primary"
>
	<div
		class="flex w-15 flex-row items-stretch bg-secondary pr-2 pl-1 transition-colors group-focus-within:bg-primary"
	>
		<LineLikeEditor {graphic} />
	</div>
	<div class="relative w-full">
		<Input
			bind:value={textValue}
			size="lg"
			class="rounded-none border-0 border-l shadow-none focus-visible:border-primary focus-visible:ring-0"
			bind:ref={input}
		/>
		<button
			class="absolute top-1 right-1 cursor-pointer opacity-50 hover:opacity-100"
			aria-label="Delete formula"
			onclick={() => deleteFn(false)}
		>
			<X strokeWidth={3} size={20} />
		</button>
	</div>
</div>
