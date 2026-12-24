<script lang="ts">
	import * as G2D from '$lib/Graph2D';
	import { Equation1_1 } from '$lib/Equation1_1';
	import { C } from '$lib/Color.svelte';
	import { NumberVar } from '$lib/Var.svelte';
	import { G } from '$lib/FlexVal.svelte';
	import { Input, Label, NumberInput } from '@nosuchwinds/juice-sv';
	import { parseX } from '$lib/formulae';
	import GlassPane from '$lib/GlassPane.svelte';
	import { convertLatexToMarkup } from 'mathlive/ssr';
	import 'mathlive/static.css';
	import { approx } from '$lib/utils';
	import { Equation2_1 } from '$lib/Equation2_1';

	const graph = new G2D.Graph({ bounds: new G2D.Rectangle_Bounds(-0.2, 6.5, -2, 4) });

	let eqStr = $state('ln(x)');
	const fn = new Equation1_1(G(() => parseX(eqStr) ?? (() => NaN)));
	let a = new NumberVar({ n: 2, name: 'a', color: C('purple') });
	let b = new NumberVar({ n: 4, name: 'b', color: C('purple') });
	let n = new NumberVar({ n: 6, name: 'n', color: C('black') });
	let dx = new NumberVar({ n: G(() => (b.n - a.n) / n.n), name: 'dx', color: C('black') });

	let rectangles = new G2D.CompoundObject(
		G(() => {
			const rectangles: G2D.VisualObject[] = [];
			for (let i = 0; i < n.n; i++) {
				const rect = new G2D.Rectangle_Dimensions(
					G(() => a.n + i * dx.n),
					0,
					dx.nGetter,
					G(() => fn.eq(a.n + i * dx.n))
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
	graph.addInteractable(new G2D.VerticalLine(a.nGetSet).toInteractable());
	graph.add(new G2D.VerticalLine(b.nGetter).toLineLike2D({ color: b.color, style: 'dashed' }));
	graph.addInteractable(new G2D.VerticalLine(b.nGetSet).toInteractable());
	// graph.add(fn.toLineLike2D({ color: C('red') }));
	graph.add(
		new Equation2_1((x: number, y: number) => y - fn.eq(x)).toLineLike2D({ color: C('red') })
	);
</script>

<svelte:head><title>1D Riemann Sum | Math Demos</title></svelte:head>

<div class="relative h-dvh w-dvw overflow-clip">
	<G2D.Renderer {graph} class="h-full w-full" moveableView={true} resizeYtoRatio={1} />

	<div
		class="pointer-events-none absolute inset-4 grid grid-cols-[1fr_320px] gap-4 *:pointer-events-auto"
	>
		<GlassPane class="col-start-2 max-h-full self-end overflow-y-scroll">
			<div class="flex flex-col gap-4">
				<div class="flex flex-row items-center gap-2">
					{@html convertLatexToMarkup('f(x)=')}
					<Input bind:value={eqStr} />
				</div>
				<div class="flex flex-row items-center gap-2">
					<NumberInput
						min={graph.bounds.xMin}
						max={b.n}
						bind:value={a.n}
						step={0.1}
						altStep={0.01}
						shiftStep={1}
						stringify={{ fractionDigits: 2 }}
					/>
					{@html convertLatexToMarkup('\\leq x \\leq')}
					<NumberInput
						min={a.n}
						max={graph.bounds.xMax}
						bind:value={b.n}
						step={0.1}
						altStep={0.01}
						shiftStep={1}
						stringify={{ fractionDigits: 2 }}
					/>
				</div>
				<div class="flex flex-row items-center gap-2">
					{@html convertLatexToMarkup('N=')}
					<NumberInput min={1} max={100} shiftStep={10} bind:value={n.n} />
				</div>
				<div class="flex flex-col gap-2">
					{@html convertLatexToMarkup(`\\Delta x = \\frac{b-a}{${n.n}} ${approx(dx.n, 2, true)}`)}
					<!-- {@html convertLatexToMarkup(`X_n=a+n\\Delta x`)} -->
					{@html convertLatexToMarkup(
						`\\sum_{n=0}^{${n.n}} f(a+n\\Delta x)\\Delta x ${approx(
							(() => {
								let result = 0;
								for (let i = 0; i < n.n; i++) {
									result += fn.eq(a.n + i * dx.n) * dx.n;
								}
								return result;
							})(),
							2,
							true
						)}`
					)}
				</div>
			</div>
		</GlassPane>
	</div>
</div>
