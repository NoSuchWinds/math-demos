<script lang="ts">
	import * as G3D from '$lib/Graph3D';
	import * as G2D from '$lib/Graph2D';
	import { Input, NumberInput, ButtonsSelectOneOrZero } from '@nosuchwinds/juice-sv';
	import { C } from '$lib/Color.svelte';
	import { parseXY } from '$lib/formulae';
	import { Equation2_1 } from '$lib/Equation2_1';
	import { G } from '$lib/FlexVal.svelte';
	import { viridis, scientific } from '$lib/palettes/gradients';
	import { Vec2 } from '$lib/vec.svelte';
	import { SquareFunction, Triangle } from '@nosuchwinds/juice-sv/icons';
	import { Equation2_2 } from '$lib/Equation2_2';
	import { onMount } from 'svelte';
	import { convertLatexToMarkup } from 'mathlive/ssr';
	import 'mathlive/static.css';
	import GlassPane from '$lib/GlassPane.svelte';

	const graph3 = new G3D.Graph({
		zScale: 0.1,
		bounds: new G3D.Cuboid_Bounds(-5, -5, -50, 5, 5, 50)
	});
	const graph2 = new G2D.Graph({ bounds: new G2D.Rectangle_Bounds(-5, 5, -5, 5), numLayers: 3 });

	let fStr: string = $state('');
	let partialXStr: string = $state('');
	let partialYStr: string = $state('');

	let g2dshow: 'fn' | 'grad' | null = $state(null);

	const f = new Equation2_1(G(() => parseXY(fStr) ?? (() => NaN)));
	const dfdx = new Equation2_1(G(() => parseXY(partialXStr) ?? (() => NaN)));
	const dfdy = new Equation2_1(G(() => parseXY(partialYStr) ?? (() => NaN)));
	graph3.add(f.toSurfaceLike3D({ color: C(57, 90, 155), opacity: 0.7 }));

	const P2 = new G2D.Point(0, 0);
	graph2.add(
		new G2D.EquationColorMap({
			eq: f,
			colormap: scientific.imola,
			zMin: 0,
			zMax: 50,
			visible: G(() => g2dshow === 'fn')
		}),
		0
	);
	const gradField = new G2D.VectorFieldVisualizer(
		new Equation2_2((x: number, y: number) => [dfdx.eq(x, y), dfdy.eq(x, y)]),
		graph2.layers[1],
		C(50, 150, 170),
		G(() => g2dshow === 'grad')
	);
	graph2.add(P2.toGraphic({ color: C(235, 70, 36) }), 2);
	graph2.addInteractable(new G2D.DraggablePoint({ obj: P2, color: C(235, 70, 36) }));

	const P3 = new G3D.Point(
		G(() => P2.x),
		G(() => P2.y),
		G(() => f.eq(P2.x, P2.y))
	);
	graph3.add(P3.toPointLike3D({ color: C(235, 70, 36) }));

	let grad = $derived({
		x: dfdx.eq(P2.x, P2.y),
		y: dfdy.eq(P2.x, P2.y)
	});

	const tangetPlane = new G3D.Plane(
		G(() => P3.x),
		G(() => P3.y),
		G(() => P3.z),
		G(() => grad.x),
		G(() => grad.y),
		-1,
		5,
		5
	);
	graph3.add(tangetPlane.toSurfaceLike3D({ color: C(0, 131, 200), opacity: 1 }));

	const xPartialLine = new G3D.Line(
		G(() => P3.x),
		G(() => P3.y),
		G(() => P3.z),
		1,
		0,
		G(() => grad.x)
	);
	graph3.add(xPartialLine.toLineLike3D({ color: C('#e9c233') }));
	const yPartialLine = new G3D.Line(
		G(() => P3.x),
		G(() => P3.y),
		G(() => P3.z),
		0,
		1,
		G(() => grad.y)
	);
	graph3.add(yPartialLine.toLineLike3D({ color: C('#e9c233') }));

	const gradVector3 = new G3D.PlacedVec3_Cartesian(
		G(() => P3.x),
		G(() => P3.y),
		G(() => P3.z),
		G(() => grad.x),
		G(() => grad.y),
		G(() => grad.x ** 2 + grad.y ** 2)
	);
	graph3.add(gradVector3.toLineLike3D({ color: C(235, 70, 36) }));

	const gradVector2 = new G2D.PlacedVec2(
		G(() => P2.x),
		G(() => P2.y),
		G(() => grad.x),
		G(() => grad.y)
	);
	graph2.add(gradVector2.toLineLike2D({ color: C(235, 70, 36) }), 2);

	onMount(() => {
		$effect(() => {
			if (g2dshow === 'grad') gradField.start();
			else graph2.layers[1].render();
		});

		return () => graph3.scene.dispose();
	});
</script>

<svelte:head><title>Partial Derivatives | Math Demos</title></svelte:head>

<div class="relative h-dvh w-dvw overflow-clip">
	<G3D.Renderer graph={graph3} class="h-full w-full" offsetRight={320} />

	<div
		class="pointer-events-none absolute inset-4 grid grid-cols-[1fr_320px] gap-4 *:pointer-events-auto"
	>
		<G3D.CornerWidgets graph={graph3} />

		<GlassPane class="col-start-2 overflow-y-scroll">
			<div class="flex flex-col gap-4">
				<div class="grid-cols-1, grid auto-rows-8 gap-2">
					<div class="flex flex-row items-center gap-2">
						{@html convertLatexToMarkup('f(x,y)=')}
						<Input bind:value={fStr} />
					</div>
					<div class="flex flex-row items-center gap-2">
						{@html convertLatexToMarkup('\\frac{\\partial f}{\\partial x}=')}
						<Input bind:value={partialXStr} />
					</div>
					<div class="flex flex-row items-center gap-2">
						{@html convertLatexToMarkup('\\frac{\\partial f}{\\partial y}=')}
						<Input bind:value={partialYStr} />
					</div>
					<div class="flex flex-row items-center">
						{@html convertLatexToMarkup(`P=(`)}
						<NumberInput
							bind:value={P2.x}
							min={-5}
							max={5}
							step={0.1}
							shiftStep={1}
							altStep={0.01}
							stringify={{ fractionDigits: 2 }}
							size="xs"
							class="ml-1"
						/>
						{@html convertLatexToMarkup(`,`)}
						<NumberInput
							bind:value={P2.y}
							min={-5}
							max={5}
							step={0.1}
							shiftStep={1}
							altStep={0.01}
							stringify={{ fractionDigits: 2 }}
							size="xs"
							class="ml-1"
						/>
						{@html convertLatexToMarkup(`,${P3.z.toFixed(2)})`)}
					</div>
					<div class="flex flex-row items-center">
						{@html convertLatexToMarkup(`\\nabla f(P)=[${grad.x.toFixed(2)},${grad.y.toFixed(2)}]`)}
					</div>
				</div>

				<div class="flex flex-col items-stretch">
					<G2D.Renderer
						graph={graph2}
						class="overflow-clip rounded-md rounded-br-none border bg-background/50 backdrop-blur-sm"
						heightFromRatio={1}
					/>
					<div class="flex flex-row items-center justify-end gap-2">
						<div class="">Show:</div>
						<ButtonsSelectOneOrZero.Root bind:value={g2dshow} class="z-10">
							<ButtonsSelectOneOrZero.Item
								value="fn"
								class="-mt-px gap-2 rounded-t-none! not-aria-pressed:bg-background"
							>
								<SquareFunction /> Function
							</ButtonsSelectOneOrZero.Item>
							<ButtonsSelectOneOrZero.Item
								value="grad"
								class="-mt-px gap-2 rounded-t-none! not-aria-pressed:bg-background"
							>
								<Triangle class="rotate-180" /> Gradient
							</ButtonsSelectOneOrZero.Item>
						</ButtonsSelectOneOrZero.Root>
					</div>
				</div>
			</div>
		</GlassPane>
	</div>
</div>
