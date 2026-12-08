import { FlexVal, G, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '$lib/Graph3D';

export namespace Equation1_3 {
	export type Eq = (t: number) => [number, number, number];
}

export class Equation1_3 {
	private _eq: FlexVal<Equation1_3.Eq>;
	get eq(): Equation1_3.Eq {
		return this._eq.val;
	}
	set eq(val: Equation1_3.Eq) {
		this._eq.val = val;
	}

	constructor(eq: FlexibleValue<Equation1_3.Eq>) {
		this._eq = new FlexVal(eq);
	}

	toLineLike3D(options: Omit<G3D.LineLikeGraphicProps, 'obj'> = {}): G3D.LineLikeGraphic {
		const opt: G3D.LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new G3D.LineLikeGraphic(opt);
	}
}
