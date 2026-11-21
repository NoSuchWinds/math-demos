<script lang="ts" module>
	export type LineLikeStyleEditorProps = {
		graphic: LineLikeGraphic;
		class?: string;
	};
</script>

<script lang="ts">
	import { Checkbox, Popover, NumberInput, Label } from '@nosuchwinds/unidentified-sv';
	import { C } from './Color.svelte';
	import { LineLikeGraphic } from './Graph2D';
	import { cn } from './utils';
	import { Check } from '@nosuchwinds/unidentified-sv/icons';

	let { graphic, class: className = '' }: LineLikeStyleEditorProps = $props();

	// from https://arxiv.org/abs/2107.02270
	const palette = [
		{ name: 'blue', color: C(63, 144, 218) },
		{ name: 'yellow', color: C(255, 169, 14) },
		{ name: 'red', color: C(189, 31, 1) },
		{ name: 'light grey', color: C(148, 164, 162) },
		{ name: 'purple', color: C(131, 45, 182) },
		{ name: 'brown', color: C(169, 107, 89) },
		{ name: 'orange', color: C(231, 99, 0) },
		{ name: 'tan', color: C(185, 172, 112) },
		{ name: 'dark grey', color: C(113, 117, 129) },
		{ name: 'light blue', color: C(146, 218, 221) }
	];

	// svelte-ignore state_referenced_locally
	graphic.color = palette[0].color;
</script>

<div class={cn('flex flex-row items-center gap-1', className)}>
	<Checkbox
		bind:checked={graphic.visible}
		class="shadow data-[state=checked]:focus-visible:border-white"
		style="
      --primary: {graphic.color.hex};
    "
	/>
	<Popover>
		<Popover.Trigger
			class={cn(
				'size-7 cursor-pointer rounded-full border-3 border-primary shadow',
				graphic.visible ? 'bg-primary' : 'opacity-40'
			)}
			style="
        --primary: {graphic.color.hex};
      "
		></Popover.Trigger>
		<Popover.Content class="flex w-48 flex-col gap-4">
			<div class="grid grid-cols-2 gap-2">
				<div class="flex w-full flex-col items-start gap-1">
					<NumberInput
						bind:value={graphic.opacity}
						min={0}
						max={1}
						step={0.1}
						altStep={0.01}
						stringify={{ fractionDigits: 2 }}
						defaultValue={1}
						size="sm"
					/>
					<Label>Opacity</Label>
				</div>
				<div class="flex w-full flex-col items-start gap-1">
					<NumberInput
						bind:value={graphic.thickness}
						min={0.5}
						max={8}
						step={0.5}
						altStep={0.1}
						stringify={{ fractionDigits: 1 }}
						defaultValue={2}
						size="sm"
					/>
					<Label>Thickness</Label>
				</div>
			</div>
			<div class="grid grid-cols-5 gap-1">
				{#each palette as color}
					<button
						class="flex aspect-square items-center justify-center rounded focus-ring text-background"
						style="background-color: {color.color.hex};"
						onclick={() => (graphic.color = color.color)}
						aria-label={color.name}
					>
						{#if graphic.color.hex === color.color.hex}
							<Check class="" />
						{/if}
					</button>
				{/each}
			</div>
		</Popover.Content>
	</Popover>
</div>
