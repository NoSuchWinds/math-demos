<script lang="ts" module>
	export type NavWidgetProps = {
		slides: { slide: Snippet; title: string; image?: string }[];
		slideNum: number;
	};
</script>

<script lang="ts">
	import { ChevronLeft, ChevronRight } from '@nosuchwinds/unidentified-sv/icons';

	import { onMount, type Snippet } from 'svelte';

	let { slides, slideNum = $bindable() }: NavWidgetProps = $props();

	let slideMenuOpen = $state(false);
	function prevSlide() {
		if (slideNum > 0) slideNum--;
	}
	function nextSlide() {
		if (slideNum < slides.length - 1) slideNum++;
	}

	onMount(() => {
		document.addEventListener('keydown', (e) => {
			if (e.code === 'PageDown') {
				e.preventDefault();
				nextSlide();
			}
			if (e.code === 'PageUp') {
				e.preventDefault();
				prevSlide();
			}
		});
		document.addEventListener('click', () => (slideMenuOpen = false));
	});
</script>

<div
	class="fixed bottom-4 left-4 flex flex-row gap-1 rounded-full bg-background/60 p-1 opacity-40 shadow transition-opacity duration-300 hocus:opacity-100"
>
	<button
		class="flex aspect-square cursor-pointer items-center justify-center rounded-full text-foreground/50 hover:bg-muted"
		aria-label="Previous slide"
		onclick={prevSlide}
	>
		<ChevronLeft />
	</button>
	<button
		class="w-2ch tabular-nums select-none"
		aria-label="Slide {slideNum + 1}"
		onclick={(e) => {
			e.stopPropagation();
			slideMenuOpen = !slideMenuOpen;
		}}
	>
		{slideNum + 1}
	</button>
	{#if slideMenuOpen}
		<div
			class="absolute -top-1 flex w-max -translate-y-full flex-col items-stretch rounded bg-background p-1 shadow"
		>
			{#each slides as slide, i}
				<button
					class="flex w-full cursor-pointer flex-row gap-2 rounded px-2 py-1 transition-colors hover:bg-muted"
					onclick={() => (slideNum = i)}
				>
					<div class="text-gray-500">{i + 1}</div>
					<div class="">{slide.title}</div>
				</button>
			{/each}
		</div>
	{/if}
	<button
		class="flex aspect-square cursor-pointer items-center justify-center rounded-full text-foreground/50 hover:bg-muted"
		aria-label="Next slide"
		onclick={nextSlide}
	>
		<ChevronRight />
	</button>
</div>
