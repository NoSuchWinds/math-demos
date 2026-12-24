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
	import 'mathlive/static.css';
	import { coordSystems, type coordSystem } from './coordSystems';
	import { ButtonsSelectMany, SingleSelect } from '@nosuchwinds/juice-sv';
	import { ArrowRightLeft, Redo } from '@nosuchwinds/juice-sv/icons';
	import { cn } from '$lib/utils';

	let direction: 'xy-to-uv' | 'uv-to-xy' = $state('xy-to-uv');
	let POINT_VISIBLE = $state(true);
	let RECT_VISIBLE = $state(false);
	let CIRCLE_VISIBLE = $state(false);

	let selectedSystem: string = $state('Polar');
	let system: coordSystem = $state(coordSystems[0]);

	function swapDirection() {
		if (direction === 'xy-to-uv') direction = 'uv-to-xy';
		else direction = 'xy-to-uv';
		setLines();
	}

	function setSystem(systemName: string) {
		selectedSystem = systemName;
		const systemFound = coordSystems.find((e) => e.name === systemName);
		if (!systemFound) return;
		system = systemFound;
		(recalculateXY(), recalculateUV());
		setLines();
		setShapes();
	}

	const spacing = 0.2;
	function setLines() {
		if (direction === 'xy-to-uv') {
			const lines: Equation2_1[] = [];
			for (
				let i = Math.floor(system.xBounds[0] / spacing) * spacing + spacing;
				i < system.xBounds[1];
				i += spacing
			)
				lines.push(makeVertical(i));
			for (
				let i = Math.floor(system.yBounds[0] / spacing) * spacing + spacing;
				i < system.yBounds[1];
				i += spacing
			)
				lines.push(makeHorizontal(i));
			xyLines.objs = lines.map((line) =>
				line.toLineLike2D({ color: C('#aaa'), thickness: 1, drawAboveAxes: false })
			);
			uvLines.objs = lines.map((line) =>
				convertXYtoUV(line).toLineLike2D({ color: C('#aaa'), thickness: 1, drawAboveAxes: false })
			);
		} else {
			const lines: Equation2_1[] = [];
			for (
				let i = Math.floor(system.uBounds[0] / spacing) * spacing + spacing;
				i < system.uBounds[1];
				i += spacing
			)
				lines.push(makeVertical(i));
			for (
				let i = Math.floor(system.vBounds[0] / spacing) * spacing + spacing;
				i < system.vBounds[1];
				i += spacing
			)
				lines.push(makeHorizontal(i));
			uvLines.objs = lines.map((line) =>
				line.toLineLike2D({ color: C('#aaa'), thickness: 1, drawAboveAxes: false })
			);
			xyLines.objs = lines.map((line) =>
				convertUVtoXY(line).toLineLike2D({ color: C('#aaa'), thickness: 1, drawAboveAxes: false })
			);
		}
	}

	// svelte-ignore non_reactive_update
	let recalculateXY = () => {};
	// svelte-ignore non_reactive_update
	let recalculateUV = () => {};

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

	const xyLines = new G2D.CompoundObject([], true, false);
	const uvLines = new G2D.CompoundObject([], true, false);
	xyGraph.add(xyLines, 0);
	uvGraph.add(uvLines, 0);

	setLines();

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

	const circleXY = new G2D.Circle(0.6, 1, 0.2);
	const rectangleXY = new G2D.Rectangle_Bounds(0.2, 0.4, 0.2, 0.4);
	const circleUV = new G2D.Circle(0.6, 1, 0.2);
	const rectangleUV = new G2D.Rectangle_Bounds(0.2, 0.4, 0.2, 0.4);

	function setShapes() {
		circleXY.x = 0.6;
		circleXY.y = 1;
		circleXY.radius = 0.2;

		rectangleXY.left = 0.2;
		rectangleXY.right = 0.4;
		rectangleXY.bottom = 0.2;
		rectangleXY.top = 0.4;

		circleUV.x = 0.6;
		circleUV.y = 1;
		circleUV.radius = 0.2;

		rectangleUV.left = 0.2;
		rectangleUV.right = 0.4;
		rectangleUV.bottom = 0.2;
		rectangleUV.top = 0.4;
	}

	// XY -> UV rectangle
	xyGraph.add(
		rectangleXY.toAreaLike2D({
			color: C('blue'),
			opacity: 0.5,
			visible: G(() => RECT_VISIBLE && direction === 'xy-to-uv')
		}),
		1
	);
	xyGraph.add(
		rectangleXY.toLineLike2D({
			color: C('blue'),
			visible: G(() => RECT_VISIBLE && direction === 'xy-to-uv')
		}),
		1
	);
	xyGraph.addInteractable(
		new G2D.MoveableRectangle({
			obj: rectangleXY,
			visible: G(() => RECT_VISIBLE && direction === 'xy-to-uv')
		})
	);

	const rectXYEdgesUV: Equation1_2[] = rectangleXY.toParametric().map(
		(eq) =>
			new Equation1_2((t: number) => {
				const [x, y] = eq.eq(t);
				const u = system.uFn.eq(x, y);
				const v = system.vFn.eq(x, y);
				return [u, v];
			})
	);
	uvGraph.add(
		rectXYEdgesUV.map(
			(eq, i) =>
				new G2D.LineLikeGraphic({
					obj: eq,
					color: C('blue'),
					visible: G(() => RECT_VISIBLE && direction === 'xy-to-uv')
				})
		),
		1
	);

	// UV -> XY rectangle
	uvGraph.add(
		rectangleUV.toAreaLike2D({
			color: C('blue'),
			opacity: 0.5,
			visible: G(() => RECT_VISIBLE && direction === 'uv-to-xy')
		}),
		1
	);
	uvGraph.add(
		rectangleUV.toLineLike2D({
			color: C('blue'),
			visible: G(() => RECT_VISIBLE && direction === 'uv-to-xy')
		}),
		1
	);
	uvGraph.addInteractable(
		new G2D.MoveableRectangle({
			obj: rectangleUV,
			visible: G(() => RECT_VISIBLE && direction === 'uv-to-xy')
		})
	);

	const rectUVEdgesXY: Equation1_2[] = rectangleUV.toParametric().map(
		(eq) =>
			new Equation1_2((t: number) => {
				const [u, v] = eq.eq(t);
				const x = system.xFn.eq(u, v);
				const y = system.yFn.eq(u, v);
				return [x, y];
			})
	);
	xyGraph.add(
		rectUVEdgesXY.map(
			(eq, i) =>
				new G2D.LineLikeGraphic({
					obj: eq,
					color: C('blue'),
					visible: G(() => RECT_VISIBLE && direction === 'uv-to-xy')
				})
		),
		1
	);

	// XY -> UV circle
	xyGraph.add(
		circleXY.toAreaLike2D({
			color: C('lime'),
			opacity: 0.5,
			visible: G(() => CIRCLE_VISIBLE && direction === 'xy-to-uv')
		}),
		1
	);
	xyGraph.add(
		circleXY.toLineLike2D({
			color: C('lime'),
			visible: G(() => CIRCLE_VISIBLE && direction === 'xy-to-uv')
		}),
		1
	);
	xyGraph.addInteractable(
		new G2D.MoveableCircle({
			obj: circleXY,
			visible: G(() => CIRCLE_VISIBLE && direction === 'xy-to-uv')
		})
	);

	uvGraph.add(
		new G2D.LineLikeGraphic({
			obj: new Equation1_2((t: number) => {
				const [x, y] = circleXY.toParametric().eq(t);
				const u = system.uFn.eq(x, y);
				const v = system.vFn.eq(x, y);
				return [u, v];
			}),
			color: C('lime'),
			visible: G(() => CIRCLE_VISIBLE && direction === 'xy-to-uv')
		}),
		1
	);

	// UV -> XY circle
	uvGraph.add(
		circleUV.toAreaLike2D({
			color: C('lime'),
			opacity: 0.5,
			visible: G(() => CIRCLE_VISIBLE && direction === 'uv-to-xy')
		}),
		1
	);
	uvGraph.add(
		circleUV.toLineLike2D({
			color: C('lime'),
			visible: G(() => CIRCLE_VISIBLE && direction === 'uv-to-xy')
		}),
		1
	);
	uvGraph.addInteractable(
		new G2D.MoveableCircle({
			obj: circleUV,
			visible: G(() => CIRCLE_VISIBLE && direction === 'uv-to-xy')
		})
	);

	xyGraph.add(
		new G2D.LineLikeGraphic({
			obj: new Equation1_2((t: number) => {
				const [u, v] = circleUV.toParametric().eq(t);
				const x = system.xFn.eq(u, v);
				const y = system.yFn.eq(u, v);
				return [x, y];
			}),
			color: C('lime'),
			visible: G(() => CIRCLE_VISIBLE && direction === 'uv-to-xy')
		}),
		1
	);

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
	function convertUVtoXY(line: Equation2_1): Equation2_1 {
		return new Equation2_1((x: number, y: number) => {
			const u = system.uFn.eq(x, y);
			const v = system.vFn.eq(x, y);
			return line.eq(u, v);
		});
	}
</script>

<svelte:head><title>2D Substitution | Math Demos</title></svelte:head>

<div class="h-dvh w-dvw">
	<div class="grid h-full w-full grid-rows-[14rem_1fr]">
		<div class="flex flex-row gap-4 px-4 pt-4">
			<div class="flex flex-col gap-2">
				<SingleSelect
					options={coordSystems.map((e) => e.name)}
					bind:value={() => selectedSystem, setSystem}
				/>
				{@html convertLatexToMarkup(system.xFnLabel)}
				{@html convertLatexToMarkup(system.yFnLabel)}
				{@html convertLatexToMarkup(system.uFnLabel)}
				{@html convertLatexToMarkup(system.vFnLabel)}
			</div>
			<div class="flex flex-col gap-2">
				<div class="">Show:</div>
				<ButtonsSelectMany.Root orientation="vertical">
					<ButtonsSelectMany.Item bind:checked={POINT_VISIBLE}>Point</ButtonsSelectMany.Item>
					<ButtonsSelectMany.Item bind:checked={RECT_VISIBLE}>Rectangle</ButtonsSelectMany.Item>
					<ButtonsSelectMany.Item bind:checked={CIRCLE_VISIBLE}>Circle</ButtonsSelectMany.Item>
				</ButtonsSelectMany.Root>
			</div>
		</div>
		<div class="flex gap-4 overflow-x-scroll p-4 pt-6">
			<div class="relative h-full">
				<G2D.Renderer
					graph={xyGraph}
					class={cn(
						'h-full border-3 transition-colors',
						direction === 'xy-to-uv' ? 'border-blue-500' : 'border-dashed border-blue-300'
					)}
					widthFromRatio={1}
					bind:recalculateSize={recalculateXY}
				/>
				<button
					class={cn(
						'absolute top-0 right-0 h-3 w-12 translate-x-[calc(0.5*(100%+4*var(--spacing)))] -translate-y-4 cursor-pointer rounded-t border-x-3 border-t-3 border-blue-500 transition-all',
						direction === 'uv-to-xy' && '-scale-x-100'
					)}
					onclick={swapDirection}
				>
					<div class="relative h-full w-full">
						<div
							class="absolute right-0 bottom-0 size-2 translate-x-[calc(50%+1.5px)] rotate-45 border-r-3 border-b-3 border-blue-500"
						></div>
						<div
							class="absolute bottom-0 left-0 h-1 -translate-x-full translate-y-full border-l-3 border-blue-500"
						></div>
						<ArrowRightLeft
							class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-[calc(50%+1.5px)] bg-background text-blue-500"
							size={18}
							strokeWidth={3}
						/>
					</div>
				</button>
			</div>
			<G2D.Renderer
				graph={uvGraph}
				class={cn(
					'h-full border-3 transition-colors',
					direction === 'uv-to-xy' ? 'border-blue-500' : 'border-dashed border-blue-300'
				)}
				widthFromRatio={1}
				bind:recalculateSize={recalculateUV}
			/>
		</div>
	</div>
</div>
