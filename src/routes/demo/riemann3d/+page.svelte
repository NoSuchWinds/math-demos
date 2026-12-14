<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Cuboid_Dimensions } from '$lib/regions/Cuboid';
	import { Equation2_1 } from '$lib/Equation2_1';
	import * as G3D from '$lib/Graph3D';
	import * as G2D from '$lib/Graph2D';
	import { G } from '$lib/FlexVal.svelte';
	import { Rectangle_Bounds } from '$lib/regions';
	import {
		ButtonsSelectOne,
		Input,
		Label,
		NumberInput,
		SingleSelect
	} from '@nosuchwinds/unidentified-sv';
	import { parseXY } from '$lib/formulae';
	import { onMount, untrack } from 'svelte';
	import GlassPane from '$lib/GlassPane.svelte';
	import { convertLatexToMarkup } from 'mathlive/ssr';
	import 'mathlive/static.css';
	import { X } from '@nosuchwinds/unidentified-sv/icons';
	import { approx } from '$lib/utils';
	const π = Math.PI;

	const region = new Rectangle_Bounds(0, π, 0, π);
	let xMin: number = $state(0 - 1);
	let xMax: number = $state(π + 1);
	let yMin: number = $state(0 - 1);
	let yMax: number = $state(π + 1);
	let numSegmentsX: number = $state(5);
	let numSegmentsY: number = $state(5);
	let view: 'surface' | 'cuboids' | 'both' = $state('surface');
	let eqStr: string = $state('sin(x)*cos(y)+1');

	const graph = new G3D.Graph({
		bounds: {
			xMin: G(() => region.xMin - 1),
			xMax: G(() => region.xMax + 1),
			yMin: G(() => region.yMin - 1),
			yMax: G(() => region.yMax + 1),
			zMin: 0,
			zMax: 3
		}
	});

	const fn = new Equation2_1(G(() => parseXY(eqStr) ?? (() => NaN)));

	graph.add(
		fn.toSurfaceLike3D({
			color: C('red'),
			opacity: 1,
			clipBox: new G3D.Cuboid_Bounds(
				G(() => region.xMin),
				G(() => region.yMin),
				-Infinity,
				G(() => region.xMax),
				G(() => region.yMax),
				Infinity
			),
			visible: G(() => view !== 'cuboids')
		})
	);

	let cuboids = $derived.by(() => {
		numSegmentsX;
		numSegmentsY;

		// We don't want to re-instantiate all these cuboids whenever the region boundaries
		// update, only when `numSegements{X,Y}` update; `untrack` removes
		return untrack(() => {
			const result: G3D.Cuboid[] = [];
			for (let u = 0; u < numSegmentsX; u++) {
				for (let v = 0; v < numSegmentsY; v++) {
					result.push(
						new G3D.Cuboid_Dimensions(
							G(() => region.xMin + ((region.xMax - region.xMin) / numSegmentsX) * u),
							G(() => region.yMin + ((region.yMax - region.yMin) / numSegmentsY) * v),
							0,
							G(() => (region.xMax - region.xMin) / numSegmentsX),
							G(() => (region.yMax - region.yMin) / numSegmentsY),
							G(() =>
								fn.eq(
									region.xMin + ((region.xMax - region.xMin) / numSegmentsX) * u,
									region.yMin + ((region.yMax - region.yMin) / numSegmentsY) * v
								)
							)
						)
					);
				}
			}
			return result;
		});
	});

	graph.add(
		new G3D.CompoundObject(
			G(() => cuboids.map((e) => e.toSurfaceLike3D({ color: C('purple'), opacity: 0.6 }))),
			G(() => view !== 'surface')
		)
	);
	// graph.add(
	// 	new G3D.CompoundObject(
	// 		G(() => cuboids.map((e) => e.toSurfaceLike3D({ color: C('purple'), opacity: 0.6 }))),
	// 		G(() => view === 'both')
	// 	)
	// );

	onMount(() => {
		return () => graph.scene.dispose();
	});
</script>

<div class="relative h-dvh w-dvw overflow-clip">
	<G3D.Renderer {graph} class="h-full w-full" offsetRight={320} />

	<div
		class="pointer-events-none absolute inset-4 grid grid-cols-[1fr_320px] gap-4 *:pointer-events-auto"
	>
		<GlassPane class="self-end justify-self-end">
			<G3D.ZScaleSlider {graph} class="" />
		</GlassPane>

		<GlassPane class="col-start-2 overflow-y-scroll">
			<div class="flex flex-col gap-4">
				<div class="flex flex-row items-center gap-2">
					{@html convertLatexToMarkup('f(x,y)=')}
					<Input bind:value={eqStr} />
				</div>
				<div class="flex flex-col gap-2">
					<div class="flex flex-row items-center gap-2">
						<NumberInput
							bind:value={region.left}
							min={-10}
							max={10}
							stringify={{ fractionDigits: 2 }}
							altStep={0.1}
						/>
						{@html convertLatexToMarkup('\\leq x \\leq')}
						<NumberInput
							bind:value={region.right}
							min={-10}
							max={10}
							stringify={{ fractionDigits: 2 }}
							altStep={0.1}
						/>
					</div>
					<div class="flex flex-row items-center gap-2">
						<NumberInput
							bind:value={region.bottom}
							min={-10}
							max={10}
							stringify={{ fractionDigits: 2 }}
							altStep={0.1}
						/>
						{@html convertLatexToMarkup('\\leq y \\leq')}
						<NumberInput
							bind:value={region.top}
							min={-10}
							max={10}
							stringify={{ fractionDigits: 2 }}
							altStep={0.1}
						/>
					</div>
				</div>
				<ButtonsSelectOne.Root bind:value={view}>
					<ButtonsSelectOne.Item value="surface">Surface</ButtonsSelectOne.Item>
					<ButtonsSelectOne.Item value="cuboids">Cuboids</ButtonsSelectOne.Item>
					<ButtonsSelectOne.Item value="both">Both</ButtonsSelectOne.Item>
				</ButtonsSelectOne.Root>
				<div class="flex flex-row gap-4">
					<Label>Segments:</Label>
					<div class="flex flex-row items-center gap-1">
						<NumberInput bind:value={numSegmentsX} min={1} max={10} />
						<X size={16} />
						<NumberInput bind:value={numSegmentsY} min={1} max={10} />
					</div>
				</div>
				{#if view !== 'surface'}
					<div class="flex flex-col gap-2">
						{@html convertLatexToMarkup(
							`\\Delta x = \\frac{x_{\\mathrm{max}}-x_{\\mathrm{min}}}{${numSegmentsX}} ${approx((region.xMax - region.xMin) / numSegmentsX, 2, true)}`
						)}
						{@html convertLatexToMarkup(
							`\\Delta y = \\frac{y_{\\mathrm{max}}-y_{\\mathrm{min}}}{${numSegmentsY}} ${approx((region.yMax - region.yMin) / numSegmentsY, 2, true)}`
						)}
						{@html convertLatexToMarkup(`X_i=x_{\\mathrm{min}}+i\\Delta x`)}
						{@html convertLatexToMarkup(`Y_y=y_{\\mathrm{min}}+y\\Delta y`)}
						{@html convertLatexToMarkup(
							`\\sum_{i=0}^{${numSegmentsX}} \\sum_{j=0}^{${numSegmentsY}} f(X_i,Y_j) \\Delta x \\Delta y ${approx(
								(() => {
									const dx = (region.xMax - region.xMin) / numSegmentsX;
									const dy = (region.yMax - region.yMin) / numSegmentsY;
									let result = 0;
									for (let i = 0; i < numSegmentsX; i++) {
										for (let j = 0; j < numSegmentsY; j++) {
											result += fn.eq(region.xMin + i * dx, region.yMin + i * dy) * dx * dy;
										}
									}
									return result;
								})(),
								2,
								true
							)}`
						)}
					</div>
				{/if}
			</div>
		</GlassPane>
	</div>
</div>
