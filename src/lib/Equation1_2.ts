import { FlexVal, G, type FlexibleValue } from '$lib/FlexVal.svelte';
import { LineLikeGraphic, type LineLikeGraphicProps } from '$lib/Graph2D';
import { Equation2_1 } from './Equation2_1';
import { SurfaceLikeGraphic, type SurfaceLikeGraphicProps } from './Graph3D';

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

	// toEquation2_1(): Equation2_1 {
	//   return new Equation2_1(G(() => (x: number, y: number) => this.eq(x) - y));
	// }
	// toLineLike2D(options: Omit<LineLikeGraphicProps, 'obj'> = {}): LineLikeGraphic {
	//   // TODO: implement drawing algorithm specifically for Equation1_2 to be more efficient than isoline
	//   const opt: LineLikeGraphicProps = Object.assign(options, { obj: this.toEquation2_1() });
	//   return new LineLikeGraphic(opt);
	// }
}
