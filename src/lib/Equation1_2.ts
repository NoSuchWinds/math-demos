import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G2D from '$lib/Graph2D';

export namespace Equation1_2 {
	export type Eq = (t: number) => [number, number];
}

export class Equation1_2 {
	private _eq: FlexVal<Equation1_2.Eq>;
	get eq(): Equation1_2.Eq {
		return this._eq.val;
	}
	set eq(val: Equation1_2.Eq) {
		this._eq.val = val;
	}

	constructor(eq: FlexibleValue<Equation1_2.Eq>) {
		this._eq = new FlexVal(eq);
	}

	toLineLike2D(options: Omit<G2D.LineLikeGraphicProps, 'obj'> = {}): G2D.LineLikeGraphic {
		const opt: G2D.LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new G2D.LineLikeGraphic(opt);
	}
}
