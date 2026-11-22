<script lang="ts" module>
	export type LineLikeStyleEditorProps = {
		graphic: LineLikeGraphic;
		class?: string;
	};
</script>

<script lang="ts">
	import {
		Checkbox,
		Popover,
		NumberInput,
		Label,
		ButtonsSelectOne
	} from '@nosuchwinds/unidentified-sv';
	import { LineLikeGraphic } from '.';
	import { cn } from '../utils';
	import { Check } from '@nosuchwinds/unidentified-sv/icons';
	import { petroff10 as palette } from '$lib/palettes/categorical';

	let { graphic, class: className = '' }: LineLikeStyleEditorProps = $props();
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
				'relative flex size-7 cursor-pointer flex-col items-center justify-center overflow-clip rounded-full shadow',
				graphic.visible ? 'bg-primary' : 'opacity-40'
			)}
			style="
        --primary: {graphic.color.hex};
      "
		>
			<div class="absolute inset-0 rounded-full border-3 border-primary"></div>
			<div
				class={cn(
					'z-10 flex rotate-45 flex-col',
					!graphic.visible && 'invisible',
					graphic.style === 'solid' ? 'h-full bg-white' : 'h-fit'
				)}
				style="
					width: {graphic.thickness}px;
					opacity: {graphic.opacity};
				"
			>
				{#if graphic.style !== 'solid'}
					{const length = $derived(
						graphic.style === 'dotted' ? graphic.thickness : graphic.thickness * 2
					)}
					{let numDashes = $derived(
						Math.ceil(28 / length) % 2 === 0 ? Math.ceil(28 / length) + 1 : Math.ceil(28 / length)
					)}
					{#each Array(numDashes).fill(undefined) as _, i}
						<div
							class={cn('w-full rounded-full', i % 2 === 1 && 'bg-white')}
							style="height: {length}px;"
						></div>
					{/each}
				{/if}
			</div>
		</Popover.Trigger>
		<Popover.Content class="flex w-48 flex-col gap-4 rounded-md">
			<div class="flex flex-row justify-between">
				<div class="flex flex-col gap-2">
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
				<div class="">
					<ButtonsSelectOne.Root bind:value={graphic.style} orientation="vertical">
						<ButtonsSelectOne.Item value="solid" size="icon">
							<div class="h-5.5 w-0.5 rotate-45 bg-current"></div>
						</ButtonsSelectOne.Item>
						<ButtonsSelectOne.Item value="dashed" size="icon">
							<div class="flex h-5.5 w-0.5 rotate-45 flex-col gap-0.5">
								<div class="w-full grow bg-current"></div>
								<div class="w-full grow bg-current"></div>
								<div class="w-full grow bg-current"></div>
							</div>
						</ButtonsSelectOne.Item>
						<ButtonsSelectOne.Item value="dotted" size="icon">
							<div class="flex h-5.5 w-0.5 rotate-45 flex-col gap-0.5">
								<div class="h-0.5 w-full bg-current"></div>
								<div class="h-0.5 w-full bg-current"></div>
								<div class="h-0.5 w-full bg-current"></div>
								<div class="h-0.5 w-full bg-current"></div>
								<div class="h-0.5 w-full bg-current"></div>
								<div class="h-0.5 w-full bg-current"></div>
							</div>
						</ButtonsSelectOne.Item>
					</ButtonsSelectOne.Root>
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
