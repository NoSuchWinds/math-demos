<script lang="ts">
	import * as G2D from '$lib/Graph2D';
	import { Equation1_1 } from '$lib/Equation1_1';
	import { C } from '$lib/Color.svelte';
	import { NumberVar } from '$lib/Var.svelte';
	import { G } from '$lib/FlexVal.svelte';
	import VarValueEditable from '$lib/VarValueEditable.svelte';
	import { Input, NumberInput } from '@nosuchwinds/unidentified-sv';
	import { parseForLine } from '$lib/formulae';

	const graph = new G2D.Graph({ bounds: new G2D.Rectangle_Bounds(-0.2, 4.2, -0.2, 2.2) });

	let eqStr = $state('.2*x^2');
	const eq = new Equation1_1(G(() => parseForLine(eqStr) ?? (() => NaN)));
	let a = new NumberVar({ n: 1, name: 'a', color: C('purple') });
	let b = new NumberVar({ n: 3, name: 'b', color: C('purple') });
	let n = new NumberVar({ n: 5, name: 'n', color: C('black') });
	let dx = new NumberVar({ n: G(() => (b.n - a.n) / n.n), name: 'dx', color: C('black') });

	let rectangles = new G2D.CompoundObject(
		G(() => {
			const rectangles: G2D.VisualObject[] = [];
			for (let i = 0; i < n.n; i++) {
				const rect = new G2D.Rectangle_Dimensions(
					G(() => a.n + i * dx.n),
					0,
					dx.nGetter,
					G(() => eq.eq(a.n + i * dx.n))
				);
				rectangles.push(rect.toAreaLike2D({ color: C(110, 150, 255), opacity: 0.6 }));
				rectangles.push(rect.toLineLike2D({ color: C(110, 150, 255), drawAboveAxes: false }));
			}
			return rectangles;
		}),
		true,
		false
	);
	graph.add(rectangles);

	graph.add(new G2D.VerticalLine(a.nGetter).toLineLike2D({ color: a.color, style: 'dashed' }));
	graph.add(new G2D.VerticalLine(b.nGetter).toLineLike2D({ color: b.color, style: 'dashed' }));
	graph.add(eq.toLineLike2D({ color: C('red') }));
</script>

<div class="m-4 flex flex-col gap-4">
	<div class="w-xl rounded border shadow">
		<G2D.Renderer {graph} heightFromRatio={1} class="w-full" />
	</div>
	<div class="flex w-max flex-row items-center">
		<math class="pt-1">
			<mi>y</mi>
			<mo>=</mo>
		</math>
		<Input bind:value={eqStr} />
	</div>
	<div class="flex flex-row gap-4">
		<!-- <VarValueEditable /> -->
		<NumberInput
			min={0}
			max={4}
			bind:value={a.n}
			step={0.1}
			altStep={0.01}
			stringify={{ fractionDigits: 2 }}
		/>
		<NumberInput
			min={0}
			max={4}
			bind:value={b.n}
			step={0.1}
			altStep={0.01}
			stringify={{ fractionDigits: 2 }}
		/>
		<NumberInput min={1} max={100} shiftStep={10} bind:value={n.n} />
	</div>
</div>
