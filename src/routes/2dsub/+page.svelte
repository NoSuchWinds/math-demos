<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { Equation1_2 } from '$lib/Equation1_2';
	import { Equation2_1 } from '$lib/Equation2_1';
	import { G, GS } from '$lib/FlexVal.svelte';
	import * as G2D from '$lib/Graph2D';
	import { Vec2Flex } from '$lib/Graph2D/Vec2Flex.svelte';
	import { Graph } from '$lib/Graph3D';
	import { renderParametric2 } from '$lib/parametric';
	import { Vec2Var } from '$lib/Var.svelte';
	import VarName from '$lib/VarName.svelte';
	import VarValue from '$lib/VarValue.svelte';
	import { Vec2 } from '$lib/vec.svelte';
	import { convertLatexToMarkup } from 'mathlive/ssr';
	import { coordSystems, type coordSystem } from './coordSystems';
	import { SingleSelect } from '@nosuchwinds/unidentified-sv';

	let POINT_VISIBLE = $state(true);
	let RECT_VISIBLE = $state(true);
	let CIRCLE_VISIBLE = $state(true);

	// svelte-ignore non_reactive_update
	let recalculateXY = () => {};
	// svelte-ignore non_reactive_update
	let recalculateUV = () => {};

	let selectedSystem: string = $state('Polar');
	let system = $derived(coordSystems.find((e) => e.name === selectedSystem)) as coordSystem;

	$effect(() => {
		selectedSystem;
		// TODO: currently this updates not only when selectedSystem updates but also when
		// container.getBoundingClientRect(), which is accessed within the recalculate functions,
		// is updated, meaning this effect duplicates the function of the resizeObserver.
		recalculateXY();
		recalculateUV();
	});

	const xyGraph = new G2D.Graph({
		numLayers: 2,
		bounds: new G2D.Rectangle_Bounds(
			G(() => system.xBounds[0]),
			G(() => system.xBounds[1]),
			G(() => system.yBounds[0]),
			G(() => system.yBounds[1])
		),
		axes: { xLabel: G(() => system.xLabel), yLabel: G(() => system.yLabel) },
		gridlines: { show: false }
	});
	const uvGraph = new G2D.Graph({
		numLayers: 2,
		bounds: new G2D.Rectangle_Bounds(
			G(() => system.uBounds[0]),
			G(() => system.uBounds[1]),
			G(() => system.vBounds[0]),
			G(() => system.vBounds[1])
		),
		axes: { xLabel: G(() => system.uLabel), yLabel: G(() => system.vLabel) },
		gridlines: { show: false }
	});
	let pointVisibleGetter = G(() => POINT_VISIBLE);
	let rectVisibleGetter = G(() => RECT_VISIBLE);
	let circleVisibleGetter = G(() => CIRCLE_VISIBLE);

	function makeVertical(xVal: number): Equation2_1 {
		return new Equation2_1((x: number, y: number) => x - xVal);
	}
	function makeHorizontal(yVal: number): Equation2_1 {
		return new Equation2_1((x: number, y: number) => y - yVal);
	}

	function convertXYtoUV(line: Equation2_1): Equation2_1 {
		return new Equation2_1((u: number, v: number) => {
			const x = system.xFn.eq(u, v);
			const y = system.yFn.eq(u, v);
			return line.eq(x, y);
		});
	}

	const spacing = 0.2;
	const lines: Equation2_1[] = [];
	for (let i = xyGraph.bounds.xMin + spacing; i < xyGraph.bounds.xMax; i += spacing) {
		lines.push(makeVertical(i));
		lines.push(makeHorizontal(i));
	}

	xyGraph.add(
		lines.map((line) =>
			line.toLineLike2D({ color: C('#aaa'), thickness: 1, drawAboveAxes: false })
		),
		0
	);
	uvGraph.add(
		lines.map((line) =>
			convertXYtoUV(line).toLineLike2D({ color: C('#aaa'), thickness: 1, drawAboveAxes: false })
		),
		0
	);

	let testPointX = $state(0);
	let testPointY = $state(0);
	let testPointU = $derived(system.uFn.eq(testPointX, testPointY));
	let testPointV = $derived(system.vFn.eq(testPointX, testPointY));
	const xyTestPoint = new G2D.Point(
		GS(
			() => testPointX,
			(val: number) => (testPointX = val)
		),
		GS(
			() => testPointY,
			(val: number) => (testPointY = val)
		)
	);
	const uvTestPoint = new G2D.Point(
		GS(
			() => testPointU,
			(val: number) => {
				const newX = system.xFn.eq(val, testPointV);
				const newY = system.yFn.eq(val, testPointV);
				[testPointX, testPointY] = [newX, newY];
			}
		),
		GS(
			() => testPointV,
			(val: number) => {
				const newX = system.xFn.eq(testPointU, val);
				const newY = system.yFn.eq(testPointU, val);
				[testPointX, testPointY] = [newX, newY];
			}
		)
	);
	xyGraph.add(xyTestPoint.toGraphic({ color: C('red'), size: 3, visible: pointVisibleGetter }), 1);
	uvGraph.add(uvTestPoint.toGraphic({ color: C('red'), size: 3, visible: pointVisibleGetter }), 1);
	xyGraph.addInteractable(
		new G2D.DraggablePoint({ obj: xyTestPoint, color: C('red'), visible: pointVisibleGetter })
	);
	uvGraph.addInteractable(
		new G2D.DraggablePoint({ obj: uvTestPoint, color: C('red'), visible: pointVisibleGetter })
	);

	let Pxy = new Vec2Var({
		n: G(() => new Vec2(xyTestPoint.x, xyTestPoint.y)),
		name: 'P_{xy}',
		color: C('red')
	});
	let Puv = new Vec2Var({
		n: G(() => new Vec2(uvTestPoint.x, uvTestPoint.y)),
		name: 'P_{uv}',
		color: C('red')
	});

	const circle = new G2D.Circle(0.6, 1, 0.2);
	const rectangle = new G2D.Rectangle_Bounds(0.2, 0.4, 0.2, 0.4);

	xyGraph.add(
		rectangle.toAreaLike2D({ color: C('blue'), opacity: 0.5, visible: rectVisibleGetter }),
		1
	);
	xyGraph.add(rectangle.toLineLike2D({ color: C('blue'), visible: rectVisibleGetter }), 1);
	xyGraph.addInteractable(
		new G2D.MoveableRectangle({ obj: rectangle, visible: rectVisibleGetter })
	);

	const rectEdgesUV: Equation1_2[] = rectangle.toParametric().map(
		(eq) =>
			new Equation1_2((t: number) => {
				const [x, y] = eq.eq(t);
				const u = system.uFn.eq(x, y);
				const v = system.vFn.eq(x, y);
				return [u, v];
			})
	);
	// const colors = ['green', 'cyan', 'blue', 'purple'];
	uvGraph.add(
		rectEdgesUV.map(
			(eq, i) => new G2D.LineLikeGraphic({ obj: eq, color: C('blue'), visible: rectVisibleGetter })
		),
		1
	);
	// xyGraph.add(
	// 	rectangle
	// 		.toParametric()
	// 		.map(
	// 			(eq, i) =>
	// 				new G2D.LineLikeGraphic({ obj: eq, color: C(colors[i]), visible: rectVisibleGetter })
	// 		),
	// 	1
	// );

	xyGraph.add(
		circle.toAreaLike2D({ color: C('lime'), opacity: 0.5, visible: circleVisibleGetter }),
		1
	);
	xyGraph.add(circle.toLineLike2D({ color: C('lime'), visible: circleVisibleGetter }), 1);
	xyGraph.addInteractable(new G2D.MoveableCircle({ obj: circle, visible: circleVisibleGetter }));

	uvGraph.add(
		new G2D.LineLikeGraphic({
			obj: new Equation1_2((t: number) => {
				const [x, y] = circle.toParametric().eq(t);
				const u = system.uFn.eq(x, y);
				const v = system.vFn.eq(x, y);
				return [u, v];
			}),
			color: C('lime'),
			visible: circleVisibleGetter
		}),
		1
	);
</script>

<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mathlive/mathlive-static.css" />

<div class="h-dvh w-dvw p-4">
	<div class="grid h-full w-full grid-rows-[16rem_1fr] gap-4">
		<div class="flex flex-col gap-2">
			<SingleSelect options={coordSystems.map((e) => e.name)} bind:value={selectedSystem} />
			{@html convertLatexToMarkup(system.xFnLabel)}
			{@html convertLatexToMarkup(system.yFnLabel)}
			{@html convertLatexToMarkup(system.uFnLabel)}
			{@html convertLatexToMarkup(system.vFnLabel)}
			<math>
				<mrow>
					<VarName var={Pxy} />
					<mo>=</mo>
					<VarValue var={Pxy} doColor={false} fractionDigits={3} />
				</mrow>
			</math>
			<math>
				<mrow>
					<VarName var={Puv} />
					<mo>=</mo>
					<VarValue var={Puv} doColor={false} fractionDigits={3} />
				</mrow>
			</math>
		</div>
		<div class="-mx-4 -mb-4 flex gap-4 overflow-x-scroll px-4 pb-4">
			<G2D.Renderer
				graph={xyGraph}
				class="h-full overflow-clip rounded-md border shadow"
				widthFromRatio={1}
				bind:recalculateSize={recalculateXY}
			/>
			<G2D.Renderer
				graph={uvGraph}
				class="h-full overflow-clip rounded-md border shadow"
				widthFromRatio={1}
				bind:recalculateSize={recalculateUV}
			/>
		</div>
	</div>
</div>
