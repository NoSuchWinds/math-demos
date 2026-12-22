<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation1_2 } from '$lib/Equation1_2';
	import { Equation1_3 } from '$lib/Equation1_3';
	import { Equation2_1 } from '$lib/Equation2_1';
	import { Equation2_3 } from '$lib/Equation2_3';
	import { G } from '$lib/FlexVal.svelte';
	import { parse, parseXY, Variable } from '$lib/formulae';
	import GlassPane from '$lib/GlassPane.svelte';
	import * as G2D from '$lib/Graph2D';
	import * as G3D from '$lib/Graph3D';
	import MoveModeWidget from '$lib/Graph3D/MoveModeWidget.svelte';
	import { renderParametric2 } from '$lib/parametric';
	import Slider from '$lib/Slider.svelte';
	import { convertRange } from '$lib/utils';
	import { ButtonsSelectOne, Input, NumberInput } from '@nosuchwinds/juice-sv';
	import { convertLatexToMarkup } from 'mathlive/ssr';
	import 'mathlive/static.css';
	import { onMount } from 'svelte';

	const darkBlue = C(0, 95, 157);
	const lightBlue = C(109, 181, 203);

	const g2 = new G2D.Graph({ bounds: new G2D.Rectangle_Bounds(-1.5, 1.5, -1.5, 1.5) });
	const g3 = new G3D.Graph();

	let fStr = $state('');
	let f = new Equation2_1(G(() => parseXY(fStr) ?? (() => NaN)));

	let pathStrX = $state('');
	let pathStrY = $state('');
	let tMin = $state(0);
	let tMax = $state(6.28);
	let t = $state(0);
	$effect(() => {
		if (t > tMax + 0.01) t = tMax;
		else if (t < tMin - 0.01) t = tMin;
	});

	let mode: 'continuous' | 'riemann' = $state('continuous');
	let N = $state(8);
	const nMin = 2;
	const nMax = 50;
	let segmentsToDraw = $derived(Math.round(((t - tMin) / (tMax - tMin)) * N));

	let riemannTVals: number[] = $derived.by(() => {
		const result: number[] = [];
		// for (let i = tMin; i <= t; i += (t - tMin) / N) result.push(i);
		for (let i = 0, progress = tMin; i < segmentsToDraw + 1; i++, progress += (tMax - tMin) / N)
			result.push(progress);
		return result;
	});

	let pathX: (t: number) => number = $derived.by(() => {
		const parsed = parse(pathStrX, { t: new Variable('t') });
		if (parsed === null) return () => NaN;
		return (t: number): number => parsed.evaluate({ t });
	});
	let pathY: (t: number) => number = $derived.by(() => {
		const parsed = parse(pathStrY, { t: new Variable('t') });
		if (parsed === null) return () => NaN;
		return (t: number): number => parsed.evaluate({ t });
	});
	const path2 = new Equation1_2((t) => {
		const newT = convertRange([0, 1], [tMin, tMax], t);
		return [pathX(newT), pathY(newT)];
	});
	const path2partial = new Equation1_2((param) => {
		const newT = convertRange([0, 1], [tMin, t], param);
		return [pathX(newT), pathY(newT)];
	});
	const path3 = new Equation1_3((t) => {
		const newT = convertRange([0, 1], [tMin, tMax], t);
		return [pathX(newT), pathY(newT), 0];
	});
	const path3surface = new Equation1_3((t) => {
		const newT = convertRange([0, 1], [tMin, tMax], t);
		const x = pathX(newT);
		const y = pathY(newT);
		const z = f.eq(x, y);
		return [x, y, z];
	});
	const summedSurface = new Equation2_3((u, v) => {
		if (t === 6.28) t = 2 * Math.PI;
		const newT = convertRange([0, 1], [tMin, t], u);
		const x = pathX(newT);
		const y = pathY(newT);
		const zMax = f.eq(x, y);
		return [x, y, v * zMax];
	});

	g2.add(new G2D.LineLikeGraphic({ obj: path2, color: C('purple'), thickness: 1, opacity: 0.5 }));
	g2.add(
		new G2D.LineLikeGraphic({
			obj: path2partial,
			color: C('purple'),
			thickness: 2.5,
			visible: G(() => mode === 'continuous')
		})
	);
	g2.add(
		new G2D.CompoundObject(
			G(() => {
				const result: G2D.LineLikeGraphic[] = [];
				for (let i = 1; i < riemannTVals.length; i++) {
					const t1 = riemannTVals[i - 1];
					const t2 = riemannTVals[i];
					result.push(
						new G2D.LineLikeGraphic({
							obj: new G2D.LineSegmentValues(
								G(() => pathX(t1)),
								G(() => pathY(t1)),
								G(() => pathX(t2)),
								G(() => pathY(t2))
							),
							color: i % 2 === 0 ? lightBlue : darkBlue
						})
					);
				}
				return result;
			}),
			G(() => mode === 'riemann')
		)
	);

	g3.add(f.toSurfaceLike3D({ color: C('red'), opacity: 0.8 }));
	g3.add(path3.toLineLike3D({ color: C('purple') }));
	g3.add(path3surface.toLineLike3D({ color: C('purple') }));
	g3.add(
		summedSurface.toSurfaceLike3D({
			color: C('purple'),
			opacity: 1,
			visible: G(() => mode === 'continuous')
		})
	);

	g3.add(
		new G3D.CompoundObject(
			G(() => {
				const result: G3D.SurfaceLikeGraphic<G3D.Polygon>[] = [];
				for (let i = 1; i < riemannTVals.length; i++) {
					const t1 = riemannTVals[i - 1];
					const t2 = riemannTVals[i];
					const [x1, y1] = [pathX(t1), pathY(t1)];
					const [x2, y2] = [pathX(t2), pathY(t2)];
					const z = f.eq(x1, y1);
					result.push(
						new G3D.Polygon(
							G(() => [
								new G3D.Point(x1, y1, 0),
								new G3D.Point(x1, y1, z),
								new G3D.Point(x2, y2, z),
								new G3D.Point(x2, y2, 0)
							]),
							G(() => new G3D.Point((x1 + x2) / 2, (y1 + y2) / 2, z / 2))
						).toSurfaceLike3D({ color: i % 2 === 0 ? lightBlue : darkBlue })
					);
				}
				return result;
			}),
			G(() => mode === 'riemann')
		)
	);

	const g_unwrap = new G2D.Graph({
		bounds: new G2D.Rectangle_Bounds(
			G(() => tMin - (tMax - tMin) * 0.1),
			G(() => tMax + (tMax - tMin) * 0.1),
			-0.2,
			4
		),
		axes: { xLabel: 't', yLabel: 'z' }
	});
	g_unwrap.add(
		new G2D.CompoundObject(
			G(() => {
				const result: G2D.VisualObject[] = [];
				for (let i = 1; i < riemannTVals.length; i++) {
					const t1 = riemannTVals[i - 1];
					const t2 = riemannTVals[i];
					const [x1, y1] = [pathX(t1), pathY(t1)];
					const z = f.eq(x1, y1);

					const rect = new G2D.Rectangle_Bounds(t1, t2, 0, z);
					result.push(
						rect.toAreaLike2D({ color: i % 2 === 0 ? lightBlue : darkBlue, opacity: 0.6 })
					);
				}
				return result;
			}),
			G(() => mode === 'riemann')
		)
	);
	g_unwrap.add(
		new G2D.Polygon(
			G(() => [
				new G2D.Point(tMin, 0),
				...renderParametric2((param) => {
					const newT = convertRange([0, 1], [tMin, t], param);
					const x = pathX(newT);
					const y = pathY(newT);
					const z = f.eq(x, y);
					return [newT, z];
				}).map((e) => new G2D.Point(e[0], e[1])),
				new G2D.Point(t, 0)
			])
		).toAreaLike2D({ color: C('purple'), opacity: 0.6, visible: G(() => mode === 'continuous') })
	);
	g_unwrap.add(
		new Equation1_2((param) => {
			const newT = convertRange([0, 1], [tMin, tMax], param);
			const x = pathX(newT);
			const y = pathY(newT);
			const z = f.eq(x, y);
			return [newT, z];
		}).toLineLike2D({ color: C('purple'), thickness: 1, opacity: 0.5 })
	);
	g_unwrap.add(
		new Equation1_2((param) => {
			const newT = convertRange([0, 1], [tMin, t], param);
			const x = pathX(newT);
			const y = pathY(newT);
			const z = f.eq(x, y);
			return [newT, z];
		}).toLineLike2D({ color: C('purple'), thickness: 2.5, visible: G(() => mode === 'continuous') })
	);

	onMount(() => {
		return () => g3.scene.dispose();
	});
</script>

<div class="relative h-dvh w-dvw overflow-clip">
	<G3D.Renderer graph={g3} class="h-full w-full" offsetRight={320} />

	<div
		class="pointer-events-none absolute inset-4 grid grid-cols-[1fr_320px] gap-4 *:pointer-events-auto"
	>
		<div class="flex flex-col items-end gap-4 self-end justify-self-end">
			<G3D.MoveModeWidget bind:value={g3.moveMode} orientation="vertical" class="glassy" />
			<GlassPane class="">
				<G3D.ZScaleSlider graph={g3} class="" />
			</GlassPane>
		</div>

		<GlassPane class="overflow-y-scroll ">
			<div class="flex min-h-full flex-col gap-4">
				<div class="flex flex-row items-center gap-2">
					{@html convertLatexToMarkup('f(x,y)=')}
					<Input bind:value={fStr} />
				</div>

				<div class="flex flex-col gap-2">
					<div class="flex flex-row gap-2">
						<div class="self-center">
							{@html convertLatexToMarkup('\\vec{C}(t)=')}
						</div>
						<div class="w-1 border-y border-l border-black"></div>
						<div class="flex grow flex-col gap-1">
							<Input size="sm" bind:value={pathStrX} />
							<Input size="sm" bind:value={pathStrY} />
						</div>
						<div class="w-1 border-y border-r border-black"></div>
					</div>

					<div class="gap flex flex-row items-center gap-2">
						<NumberInput
							bind:value={tMin}
							min={-100}
							max={100}
							altStep={0.1}
							stringify={{ fractionDigits: 2 }}
							size="sm"
						/>
						{@html convertLatexToMarkup('\\le t\\le')}
						<NumberInput
							bind:value={tMax}
							min={-100}
							max={100}
							altStep={0.1}
							stringify={{ fractionDigits: 2 }}
							size="sm"
						/>
					</div>
				</div>

				<div class="flex flex-row items-center gap-4">
					<div class="">
						{@html convertLatexToMarkup(`t=${t.toFixed(2)}`)}
					</div>
					<Slider
						bind:value={t}
						min={tMin}
						max={tMax}
						step={mode === 'continuous' ? 0.01 : (tMax - tMin) / N}
					/>
				</div>

				<ButtonsSelectOne.Root bind:value={mode}>
					<ButtonsSelectOne.Item value="riemann" class="not-aria-pressed:bg-background">
						Riemann sum
					</ButtonsSelectOne.Item>
					<ButtonsSelectOne.Item value="continuous" class="not-aria-pressed:bg-background">
						Continuous
					</ButtonsSelectOne.Item>
				</ButtonsSelectOne.Root>

				{#if mode === 'riemann'}
					<div class="flex flex-row items-center gap-4">
						<div class="flex flex-col">
							{@html convertLatexToMarkup(`N=${N}`)}
							<div class="invisible h-0" aria-hidden="true">
								{@html convertLatexToMarkup(`N=${nMax}`)}
							</div>
						</div>
						<Slider bind:value={N} min={nMin} max={nMax} step={1} />
					</div>
				{/if}

				<G2D.Renderer
					graph={g2}
					moveableView={true}
					class="mt-auto aspect-square overflow-clip rounded-md border bg-background/50 backdrop-blur-sm"
				/>

				<G2D.Renderer
					graph={g_unwrap}
					moveableView={true}
					class="aspect-square overflow-clip rounded-md border bg-background/50 backdrop-blur-sm"
				/>
			</div>
		</GlassPane>
	</div>
</div>
