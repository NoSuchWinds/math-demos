<script lang="ts" module>
	export type VarValueEditable = {
		var: Var;
		doColor?: boolean;
		class?: string;
		style?: string;
	};
</script>

<script lang="ts">
	import { NumberInput } from '@nosuchwinds/unidentified-sv';
	import { cn } from '$lib/utils';
	import { type Var } from './Var.svelte';

	let { var: variable, doColor = true, class: className, style }: VarValueEditable = $props();
</script>

{#if variable.type === 'number'}
	<NumberInput bind:value={variable.n} />
{:else if variable.type === 'Vec' || variable.type === 'Vec2'}
	<math class={cn(className)} style="{doColor ? `color: ${variable.color.hex}; ` : ''}{style}">
		<mrow>
			<mo>[</mo>
			<mtable>
				{#each variable.n.data as component}
					<mtr>
						<mtd>
							<NumberInput />
						</mtd>
					</mtr>
				{/each}
			</mtable>
			<mo>]</mo>
		</mrow>
	</math>
{/if}
