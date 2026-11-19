<script lang="ts" module>
	export type VarNameProps = {
		var: Var;
		doColor?: boolean;
		class?: string;
		style?: string;
	};
</script>

<script lang="ts">
	import { cn } from '$lib/utils';
	import { type Var } from './Var.svelte';
	import { convertLatexToMathMl } from 'mathlive/ssr';

	let { var: variable, doColor = true, class: className, style }: VarNameProps = $props();

	let markup = $derived(convertLatexToMathMl(variable.name));
</script>

<math class={cn(className)} style="{doColor ? `color: ${variable.color.hex}; ` : ''}{style}">
	{@html markup}
</math>
