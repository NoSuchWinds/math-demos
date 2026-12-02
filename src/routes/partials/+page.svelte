<script lang="ts">
	import * as G3D from '$lib/Graph3D';
	import * as G2D from '$lib/Graph2D';
	import { Input, NumberInput, ButtonsSelectOneOrZero } from '@nosuchwinds/unidentified-sv';
	import { C } from '$lib/Color.svelte';
	import { parseForSurface } from '$lib/formulae';
	import { Equation2_1 } from '$lib/Equation2_1';
	import { G } from '$lib/FlexVal.svelte';
	import { viridis } from '$lib/palettes/gradients';
	import { Vec2 } from '$lib/vec.svelte';
	import { SquareFunction, Triangle } from '@nosuchwinds/unidentified-sv/icons';
	import { Equation2_2 } from '$lib/Equation2_2';
	import { onMount } from 'svelte';

	const graph3 = new G3D.Graph();
	const graph2 = new G2D.Graph({ bounds: new G2D.Rectangle_Bounds(-5, 5, -5, 5), numLayers: 2 });

	let fStr: string = $state('(x^2+y^2)/10');
	let partialXStr: string = $state('x/5');
	let partialYStr: string = $state('y/5');

	let g2dshow: 'fn' | 'grad' | null = $state('fn');

	const f = new Equation2_1(G(() => parseForSurface(fStr) ?? (() => NaN)));
	const dfdx = new Equation2_1(G(() => parseForSurface(partialXStr) ?? (() => NaN)));
	const dfdy = new Equation2_1(G(() => parseForSurface(partialYStr) ?? (() => NaN)));
	graph3.add(f.toSurfaceLike3D({ color: C(50, 150, 170), opacity: 0.7 }));

	const P2 = new G2D.Point(0, 0);
	graph2.add(
		new G2D.EquationColorMap({
			eq: f,
			colormap: viridis.mako,
			zMin: 0,
			zMax: 5,
			visible: G(() => g2dshow === 'fn')
		})
	);
	const gradField = new G2D.VectorFieldVisualizer(
		new Equation2_2((x: number, y: number) => [dfdx.eq(x, y), dfdy.eq(x, y)]),
		graph2.layers[0],
		C(50, 150, 170),
		G(() => g2dshow === 'grad')
	);
	graph2.add(P2.toGraphic({ color: C('red') }), 1);
	graph2.addInteractable(new G2D.DraggablePoint({ obj: P2, color: C('red') }));

	const P3 = new G3D.Point(
		G(() => P2.x),
		G(() => P2.y),
		G(() => f.eq(P2.x, P2.y))
	);
	graph3.add(P3.toPointLike3D({ color: C('red') }));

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
	graph3.add(tangetPlane.toSurfaceLike3D({ color: C('purple'), opacity: 1 }));

	const xPartialLine = new G3D.Line(
		G(() => P3.x),
		G(() => P3.y),
		G(() => P3.z),
		1,
		0,
		G(() => grad.x)
	);
	graph3.add(xPartialLine.toLineLike3D({ color: C('orange') }));
	const yPartialLine = new G3D.Line(
		G(() => P3.x),
		G(() => P3.y),
		G(() => P3.z),
		0,
		1,
		G(() => grad.y)
	);
	graph3.add(yPartialLine.toLineLike3D({ color: C('orange') }));

	const gradVector3 = new G3D.PlacedVec3(
		G(() => P3.x),
		G(() => P3.y),
		G(() => P3.z),
		G(() => grad.x),
		G(() => grad.y),
		G(() => grad.x ** 2 + grad.y ** 2)
	);
	graph3.add(gradVector3.toLineLike3D({ color: C('red') }));

	const gradVector2 = new G2D.PlacedVec2(
		G(() => P2.x),
		G(() => P2.y),
		G(() => grad.x),
		G(() => grad.y)
	);
	graph2.add(gradVector2.toLineLike2D({ color: C('red') }), 1);

	onMount(() => {
		$effect(() => {
			if (g2dshow === 'grad') gradField.start();
		});
	});
</script>

<div class="m-4 flex flex-row gap-4">
	<G3D.Renderer graph={graph3} class="aspect-square w-xl overflow-clip rounded-md border shadow" />

	<div class="flex w-xs flex-col gap-4">
		<div class="flex flex-col gap-2">
			<div class="flex flex-row items-center gap-2">
				<math>
					<mi>f</mi>
					<mo>(</mo>
					<mi>x</mi>
					<mo>,</mo>
					<mi>y</mi>
					<mo>)</mo>
					<mo>=</mo>
				</math>
				<Input bind:value={fStr} />
			</div>
			<div class="flex flex-row items-center gap-2">
				<math>
					<mfrac>
						<mrow>
							<mo>∂</mo>
							<mi>f</mi>
						</mrow>
						<mrow>
							<mo>∂</mo>
							<mi>x</mi>
						</mrow>
					</mfrac>
					<mo>=</mo>
				</math>
				<Input bind:value={partialXStr} />
			</div>
			<div class="flex flex-row items-center gap-2">
				<math>
					<mfrac>
						<mrow>
							<mo>∂</mo>
							<mi>f</mi>
						</mrow>
						<mrow>
							<mo>∂</mo>
							<mi>y</mi>
						</mrow>
					</mfrac>
					<mo>=</mo>
				</math>
				<Input bind:value={partialYStr} />
			</div>
			<div class="flex flex-row items-center">
				<math>
					<mi>P</mi>
					<mo>=</mo>
					<mo>(</mo>
				</math>
				<NumberInput
					bind:value={P2.x}
					min={-5}
					max={5}
					step={0.1}
					shiftStep={1}
					altStep={0.01}
					stringify={{ fractionDigits: 2 }}
					size="xs"
				/>
				<math>
					<mo>,</mo>
				</math>
				<NumberInput
					bind:value={P2.y}
					min={-5}
					max={5}
					step={0.1}
					shiftStep={1}
					altStep={0.01}
					stringify={{ fractionDigits: 2 }}
					size="xs"
				/>
				<math>
					<mo>,</mo>
					<mn>{P3.z.toFixed(2)}</mn>
					<mo>)</mo>
				</math>
			</div>
			<div class="flex flex-row items-center">
				<math>
					<mo>∇</mo>
					<mi>f</mi>
					<mo>(</mo>
					<mi>P</mi>
					<mo>)</mo>
					<mo>=</mo>
					<mo>[</mo>
					<mn>{grad.x.toFixed(2)}</mn>
					<mo>,</mo>
					<mn>{grad.y.toFixed(2)}</mn>
					<mo>]</mo>
				</math>
			</div>
		</div>

		<div class="flex flex-col items-center gap-2">
			<G2D.Renderer
				graph={graph2}
				class="self-stretch overflow-clip rounded-md border shadow"
				heightFromRatio={1}
			/>
			<ButtonsSelectOneOrZero.Root bind:value={g2dshow}>
				<ButtonsSelectOneOrZero.Item value="fn" class="gap-2">
					<SquareFunction /> Function
				</ButtonsSelectOneOrZero.Item>
				<ButtonsSelectOneOrZero.Item value="grad" class="gap-2">
					<Triangle class="rotate-180" /> Gradient
				</ButtonsSelectOneOrZero.Item>
			</ButtonsSelectOneOrZero.Root>
		</div>
	</div>
</div>
