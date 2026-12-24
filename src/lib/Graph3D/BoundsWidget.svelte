<script lang="ts" module>
	export type BoundsWidgetProps = {
		cuboid: G3D.Cuboid;
	};
</script>

<script lang="ts">
	import * as G3D from '$lib/Graph3D';
	import { NumberInput } from '@nosuchwinds/juice-sv';
	import { convertLatexToMarkup } from 'mathlive/ssr';

	let { cuboid }: BoundsWidgetProps = $props();
</script>

<div class="flex flex-col gap-2">
	<div class="flex flex-row items-center gap-2">
		<NumberInput
			bind:value={cuboid.x1}
			min={-500}
			max={cuboid.x2}
			step={1}
			altStep={0.1}
			defaultValue={-5}
			stringify={{ fractionDigits: 2 }}
		/>
		{@html convertLatexToMarkup('\\le x \\le')}
		<NumberInput
			bind:value={cuboid.x2}
			min={cuboid.x1}
			max={500}
			step={1}
			altStep={0.1}
			defaultValue={5}
			stringify={{ fractionDigits: 2 }}
		/>
	</div>
	<div class="flex flex-row items-center gap-2">
		<NumberInput
			bind:value={cuboid.y1}
			min={-500}
			max={cuboid.y2}
			step={1}
			altStep={0.1}
			defaultValue={-5}
			stringify={{ fractionDigits: 2 }}
		/>
		{@html convertLatexToMarkup('\\le y \\le')}
		<NumberInput
			bind:value={cuboid.y2}
			min={cuboid.y1}
			max={500}
			step={1}
			altStep={0.1}
			defaultValue={5}
			stringify={{ fractionDigits: 2 }}
		/>
	</div>
	<div class="flex flex-row items-center gap-2">
		<NumberInput
			bind:value={cuboid.z1}
			min={-500}
			max={cuboid.z2}
			step={1}
			altStep={0.1}
			defaultValue={-5}
			stringify={{ fractionDigits: 2 }}
		/>
		{@html convertLatexToMarkup('\\le z \\le')}
		<NumberInput
			bind:value={cuboid.z2}
			min={cuboid.z1}
			max={500}
			step={1}
			altStep={0.1}
			defaultValue={5}
			stringify={{ fractionDigits: 2 }}
		/>
	</div>
</div>
