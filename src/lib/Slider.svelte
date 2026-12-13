<script lang="ts" module>
	export type SliderProps = {
		value: number;
		min: number;
		max: number;
		step?: number;
		dragging?: boolean;
	};
</script>

<script lang="ts">
	import { cn } from './utils';

	let {
		value = $bindable(),
		min,
		max,
		step = 0.1,
		dragging = $bindable(false)
	}: SliderProps = $props();

	let minDisplay: string = $derived.by(() => {
		const twoPlaces = min.toFixed(2);
		if (parseFloat(twoPlaces) === min) return min.toString();
		else return twoPlaces;
	});
	let maxDisplay: string = $derived.by(() => {
		const twoPlaces = max.toFixed(2);
		if (parseFloat(twoPlaces) === max) return max.toString();
		else return twoPlaces;
	});

	let track: HTMLDivElement;

	function setValue(newVal: number) {
		if (isNaN(newVal)) return;
		value = min + Math.round((newVal - min) / step) * step;
		if (value <= min) return (value = min);
		if (value >= max) return (value = max);
		// value = newVal;
	}
</script>

<div class="flex w-full flex-row items-center gap-3 select-none">
	<div class="text-xs text-gray-500" aria-hidden="true">{minDisplay}</div>
	<div
		class="relative flex h-1.5 grow flex-row items-center rounded-full bg-gray-400/40"
		bind:this={track}
	>
		<div
			class={cn(
				'absolute z-10 flex size-5 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full bg-primary/30 transition-colors duration-200 hocus:bg-primary',
				dragging && 'bg-primary'
			)}
			style="left: {((value - min) / (max - min)) * 100}%"
			role="slider"
			aria-valuemin={min}
			aria-valuemax={max}
			aria-valuenow={value}
			tabindex="0"
			onmousedown={(e) => {
				dragging = true;
				const startX = e.clientX;
				const startVal = value;
				document.addEventListener('mousemove', handleMove);
				document.addEventListener(
					'mouseup',
					() => {
						document.removeEventListener('mousemove', handleMove);
						dragging = false;
					},
					{ once: true }
				);

				function handleMove(e: MouseEvent) {
					const dx = e.clientX - startX;
					const dVal = (dx / track.clientWidth) * (max - min);
					setValue(startVal + dVal);
				}
			}}
			onkeydown={(e) => {
				// TODO: this is not a good experience when we have a small step size for a near-continuous variable
				if (e.code === 'ArrowLeft') {
					e.preventDefault();
					if (e.metaKey) setValue(min);
					else setValue(value - step);
				}
				if (e.code === 'ArrowRight') {
					e.preventDefault();
					if (e.metaKey) setValue(max);
					else setValue(value + step);
				}
			}}
		>
			<div class="size-1.5 rounded-full bg-primary"></div>
		</div>
		{#if (max - min) / step <= 10}
			{#each Array(Math.ceil((max - min) / step) - 1).fill(undefined) as _, i}
				<div
					class="absolute -bottom-0.5 h-1 translate-y-full border-l border-border/70"
					style="left: {((step * (i + 1)) / (max - min)) * 100}%;"
				></div>
			{/each}
		{/if}
	</div>
	<!-- <input type="range" class="grow" bind:value {min} {max} {step} /> -->
	<div class="text-xs text-gray-500" aria-hidden="true">{maxDisplay}</div>
</div>
