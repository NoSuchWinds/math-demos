<script lang="ts" module>
	export type MoveModeWidgetProps = {
		value: 'orbit' | 'wasd';
		orientation?: 'vertical' | 'horizontal';
		class?: string;
	};
</script>

<script lang="ts">
	import { cn } from '$lib/utils';

	import { ButtonsSelectOne } from '@nosuchwinds/juice-sv';
	import { GamepadDirectional, Rotate3d } from '@nosuchwinds/juice-sv/icons';

	let {
		value = $bindable(),
		orientation = 'horizontal',
		class: className = ''
	}: MoveModeWidgetProps = $props();
</script>

<ButtonsSelectOne.Root bind:value {orientation} class={cn(className)}>
	<ButtonsSelectOne.Item value="orbit" size="icon-lg" tooltipContent="Orbit">
		<Rotate3d />
	</ButtonsSelectOne.Item>
	<ButtonsSelectOne.Item value="wasd" size="icon-lg" tooltipContent="WASD">
		<GamepadDirectional />
	</ButtonsSelectOne.Item>
</ButtonsSelectOne.Root>
