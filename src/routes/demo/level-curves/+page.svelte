<script lang="ts">
	import { C } from '$lib/Color.svelte';
	import { ColorMapStops } from '$lib/ColorMap.svelte';
	import { viridis } from '$lib/palettes/gradients';
	import * as G2D from '$lib/Graph2D';
	import { Equation2_1 } from '$lib/Equation2_1';

	const graph = new G2D.Graph({ bounds: new G2D.Rectangle_Bounds(-10, 10, -10, 10) });

	// const eq1 = new G2D.Equation((x: number, y: number) => y - 2 * x * x + 0.8).toGraphic();
	// eq1.color = C('red');
	// const eq2 = new G2D.Equation(
	// 	(x: number, y: number) => y * y + 2 * (x + 0.3) * (x + 0.3) - 0.7
	// ).toGraphic();
	// eq2.color = C('blue');
	// const eq3 = new G2D.Equation((x: number, y: number) => y - x - 0.3).toGraphic();
	// eq3.color = C('orange');
	// graph.add(eq1);
	// graph.add(eq2);
	// graph.add(eq3);

	function baseEq(x: number, y: number) {
		return y * y - x * x * x + 4 * x;
	}
	function levelCurve(z: number): Equation2_1.Eq {
		return (x: number, y: number) => baseEq(x, y) - z;
	}

	function r(x: number, y: number) {
		return Math.sqrt(x * x + y * y);
	}
	function theta(x: number, y: number) {
		return (Math.atan2(y, x) + Math.PI * 2) % (Math.PI * 2);
	}

	// graph.add(
	// 	new G2D.EquationColorMap({
	// 		eq: new G2D.Equation(r),
	// 		colormap: viridis.viridis,
	// 		zMin: 0,
	// 		zMax: 15
	// 	})
	// );
	const thetaEq = new Equation2_1(theta);
	const spiralEq = new Equation2_1((x, y) => (r(x, y) % (Math.PI * 2)) - theta(x, y));

	// graph.add(
	// 	new G2D.EquationColorMap({
	// 		eq: spiralEq,
	// 		colormap: viridis.viridis,
	// 		zMin: -Math.PI * 2,
	// 		zMax: Math.PI * 2
	// 	})
	// );
	// graph.addInteractable(new G2D.ValueDisplay2_1(spiralEq, thetaTooltip));
	// graph.add(spiralEq.toLineLike2D());
	// graph.axes.show = false;

	// graph.add(
	// 	new G2D.EquationColorMap({
	// 		eq: new G2D.Equation(baseEq),
	// 		colormap: viridis.viridis,
	// 		zMin: -3.5,
	// 		zMax: 9
	// 	})
	// );
	graph.add(new Equation2_1(levelCurve(-13)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(-11)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(-9)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(-7)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(-5)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(-3)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(-1)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(1)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(3)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(5)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(7)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(9)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(11)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(13)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(15)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(17)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(19)).toLineLike2D());
	graph.add(new Equation2_1(levelCurve(21)).toLineLike2D());
	graph.add(new Equation2_1((x: number, y: number) => y - x * x).toLineLike2D());
</script>

<div class="m-4">
	<G2D.Renderer
		{graph}
		class="box-content aspect-square w-xl overflow-clip rounded-md border shadow"
	/>
</div>

{#snippet thetaTooltip(inputValue: [number, number], outputValue: number)}
	<div class="rounded bg-background/70 p-1">
		<div class="text-sm">({inputValue[0].toFixed(2)}, {inputValue[1].toFixed(2)})</div>
		<div class="">{outputValue.toFixed(2)}</div>
	</div>
{/snippet}
