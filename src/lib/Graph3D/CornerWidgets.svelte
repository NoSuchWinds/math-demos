<script lang="ts" module>
	export type CornerWidgetsProps = {
		graph: G3D.Graph;
		class?: string;
	};
</script>

<script lang="ts">
	import * as G3D from '$lib/Graph3D';
	import GlassPane from '$lib/GlassPane.svelte';
	import { Button, Tooltip } from '@nosuchwinds/juice-sv';
	import { House } from '@nosuchwinds/juice-sv/icons';
	import { cn } from '$lib/utils';

	let { graph, class: className = '' }: CornerWidgetsProps = $props();
</script>

<div class={cn('flex flex-col items-end gap-4 self-end justify-self-end', className)}>
	<Tooltip.Root>
		<Tooltip.Trigger
			class={cn(
				Button.variants({ size: 'icon-lg', variant: 'outline' }),
				'glassy bg-background/60 hover:bg-muted/60'
			)}
			onclick={() => graph.goHome()}
		>
			<House />
		</Tooltip.Trigger>
		<Tooltip.Content>Reset view</Tooltip.Content>
	</Tooltip.Root>
	<G3D.MoveModeWidget
		bind:value={graph.moveMode}
		orientation="vertical"
		class="[&>button:not([aria-pressed=true])]:glassy [&>button:not([aria-pressed=true])]:hover:bg-muted/60"
	/>
	<GlassPane class="flex w-10 flex-col items-center px-0">
		<G3D.ZScaleSlider {graph} class="" />
	</GlassPane>
</div>
