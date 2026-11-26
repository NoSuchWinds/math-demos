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
	import { convertLatexToMathMl } from 'mathlive/ssr';

	let POINT_VISIBLE = $state(true);
	let RECT_VISIBLE = $state(true);
	let CIRCLE_VISIBLE = $state(true);

	const xFn = new Equation2_1((u: number, v: number) => u * Math.cos(v));
	const yFn = new Equation2_1((u: number, v: number) => u * Math.sin(v));
	const uFn = new Equation2_1((x: number, y: number) => Math.sqrt(x * x + y * y));
	const vFn = new Equation2_1((x: number, y: number) => Math.atan2(y, x));

	const xyGraph = new G2D.Graph({ numLayers: 2, bounds: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 } });
	const uvGraph = new G2D.Graph({
		numLayers: 2,
		bounds: { xMin: -0.2, xMax: Math.sqrt(8), yMin: -Math.PI, yMax: Math.PI },
		axes: { xLabel: 'u', yLabel: 'v' }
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
			const x = xFn.eq(u, v);
			const y = yFn.eq(u, v);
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
		lines.map((line) => line.toLineLike2D({ color: C('#aaa'), thickness: 1 })),
		0
	);
	uvGraph.add(
		lines.map((line) => convertXYtoUV(line).toLineLike2D({ color: C('#aaa'), thickness: 1 })),
		0
	);

	let testPointX = $state(0);
	let testPointY = $state(0);
	let testPointU = $derived(uFn.eq(testPointX, testPointY));
	let testPointV = $derived(vFn.eq(testPointX, testPointY));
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
				const newX = xFn.eq(val, testPointV);
				const newY = yFn.eq(val, testPointV);
				[testPointX, testPointY] = [newX, newY];
			}
		),
		GS(
			() => testPointV,
			(val: number) => {
				const newX = xFn.eq(testPointU, val);
				const newY = yFn.eq(testPointU, val);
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
				const u = uFn.eq(x, y);
				const v = vFn.eq(x, y);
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
				const u = uFn.eq(x, y);
				const v = vFn.eq(x, y);
				return [u, v];
			}),
			color: C('lime'),
			visible: circleVisibleGetter
		}),
		1
	);
</script>

<div class="h-dvh w-dvw overflow-scroll">
	<div class="m-4 flex w-max gap-4">
		<div class="flex h-144 gap-4">
			<G2D.Renderer
				graph={xyGraph}
				class="aspect-square h-full overflow-clip rounded-md border shadow"
			/>
			<G2D.Renderer
				graph={uvGraph}
				class="h-full overflow-clip rounded-md border shadow"
				widthFromRatio={1}
			/>
		</div>
		<div class="flex flex-col gap-2">
			<math class="flex">
				{@html convertLatexToMathMl('x=u\\cos(v)')}
			</math>
			<math class="flex">
				{@html convertLatexToMathMl('y=u\\sin(v)')}
			</math>
			<math class="flex">
				{@html convertLatexToMathMl('u=\\sqrt{x^2+y^2}')}
			</math>
			<math class="flex">
				{@html convertLatexToMathMl('u=v\\arctan(\\frac{y}{x})')}
			</math>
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
	</div>
</div>
