<script lang="ts" module>
	export type VarValueProps = {
		var: Var;
		doColor?: boolean;
		fractionDigits?: number;
		class?: string;
		style?: string;
	};
</script>

<script lang="ts">
	import { cn } from '$lib/utils';
	import { type Var } from './Var.svelte';
	import { Vec } from './vec.svelte';

	let {
		var: variable,
		doColor = true,
		fractionDigits: decimalDigits,
		class: className,
		style
	}: VarValueProps = $props();
</script>

<math class={cn(className)} style="{doColor ? `color: ${variable.color.hex}; ` : ''}{style}">
	{#if variable.type === 'number'}
		<mn>
			{#if decimalDigits === undefined}
				{variable.n}
			{:else}
				{variable.n.toFixed(decimalDigits)}
			{/if}
		</mn>
	{:else if variable.type === 'Vec' || variable.type === 'Vec2'}
		<mrow>
			<mo>[</mo>
			<mtable>
				{#each variable.n.data as component}
					<mtr>
						<mtd>
							<mn>
								{#if decimalDigits === undefined}
									{component}
								{:else}
									{component.toFixed(decimalDigits)}
								{/if}
							</mn>
						</mtd>
					</mtr>
				{/each}
			</mtable>
			<mo>]</mo>
		</mrow>
	{/if}
</math>
