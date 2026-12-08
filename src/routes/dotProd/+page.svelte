<script lang="ts">
	import { V, V2, V3, Vec, Vec2, Vec3 } from '$lib/vec.svelte';
	import { onMount } from 'svelte';
	import * as G2D from '$lib/Graph2D';
	import { Vec2Var } from '$lib/Var.svelte';
	import { C } from '$lib/Color.svelte';
	import VarName from '$lib/VarName.svelte';
	import VarValue from '$lib/VarValue.svelte';
	import { FlexVal, G } from '$lib/FlexVal.svelte';

	const A = new Vec2Var({
		n: V2(0.5, 0.3),
		name: '\\vec{A}',
		color: C('red')
	});
	const B = new Vec2Var({
		n: V2(-0.5, 0.5),
		name: '\\vec{B}',
		color: C('blue')
	});

	const g = new G2D.Graph({});
	g.add([A.toGraph2DObject(), B.toGraph2DObject()]);

	const rectGraph = new G2D.Graph({ axes: { showArrows: false, width: 1, color: C('#aaa') } });
	let rectXpos = $derived(Math.sign(A.n.x) * Math.sign(B.n.x) === 1);
	let rectYpos = $derived(Math.sign(A.n.y) * Math.sign(B.n.y) === 1);

	const rectX = new G2D.AreaLikeGraphic({
		obj: new G2D.Rectangle_Dimensions(
			0,
			0,
			G(() => A.n.x),
			G(() => B.n.x)
		),
		color: G(() => (rectXpos ? C('#ddd') : C('#aaa'))),
		opacity: 0.4
	});
	const rectY = new G2D.AreaLikeGraphic({
		obj: new G2D.Rectangle_Dimensions(
			G(() => A.n.x),
			G(() => B.n.x),
			G(() => A.n.y),
			G(() => B.n.y)
		),
		color: G(() => (rectYpos ? C('#ddd') : C('#aaa'))),
		opacity: 0.4
	});

	const rectXA = new G2D.LineLikeGraphic({
		obj: new G2D.LineSegmentValues(
			0,
			0,
			G(() => A.n.x),
			0
		),
		color: C('red')
	});
	const rectXB = new G2D.LineLikeGraphic({
		obj: new G2D.LineSegmentValues(
			0,
			0,
			0,
			G(() => B.n.x)
		),
		color: C('blue')
	});
	const rectYA = new G2D.LineLikeGraphic({
		obj: new G2D.LineSegmentValues(
			G(() => A.n.x),
			G(() => B.n.x),
			G(() => A.n.x),
			G(() => B.n.x + B.n.y)
		),
		color: C('blue')
	});
	const rectYB = new G2D.LineLikeGraphic({
		obj: new G2D.LineSegmentValues(
			G(() => A.n.x),
			G(() => B.n.x),
			G(() => A.n.x + A.n.y),
			G(() => B.n.x)
		),
		color: C('red')
	});
	rectGraph.add(rectX);
	rectGraph.add(rectY);
	rectGraph.add(rectXA);
	rectGraph.add(rectXB);
	rectGraph.add(rectYA);
	rectGraph.add(rectYB);

	onMount(() => {
		Object.assign(window, { V, V2, V3, Vec, Vec2, Vec3 });
		g.addInteractable(A.toDraggablePoint(), B.toDraggablePoint());
	});
</script>

<div class="m-4 flex flex-row gap-4">
	<G2D.Renderer graph={g} class="aspect-square w-1/2 rounded-md border shadow-md" />
	<div class="flex flex-col gap-4">
		<math>
			<VarName var={A} />
			<mo>=</mo>
			<VarValue var={A} doColor={false} fractionDigits={3} />
		</math>
		<math>
			<VarName var={B} />
			<mo>=</mo>
			<VarValue var={B} doColor={false} fractionDigits={3} />
		</math>

		<G2D.Renderer graph={rectGraph} class="aspect-square w-96 rounded-md border shadow" />

		<math>
			<VarName var={A} />
			<mo>&#x22C5;</mo>
			<VarName var={B} />
			<mo>=</mo>
			<mn>
				{Vec2.dotProd(A.n, B.n).toFixed(3)}
			</mn>
		</math>
	</div>
</div>
