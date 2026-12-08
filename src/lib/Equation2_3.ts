import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '$lib/Graph3D';

export namespace Equation2_3 {
	export type Eq = (x: number, y: number) => [number, number, number];
}

export class Equation2_3 {
	private _eq: FlexVal<Equation2_3.Eq>;
	get eq(): Equation2_3.Eq {
		return this._eq.val;
	}
	set eq(val: Equation2_3.Eq) {
		this._eq.val = val;
	}

	constructor(eq: FlexibleValue<Equation2_3.Eq>) {
		this._eq = new FlexVal(eq);
	}

	toSurfaceLike3D(options: Omit<G3D.SurfaceLikeGraphicProps, 'obj'> = {}): G3D.SurfaceLikeGraphic {
		const opt: G3D.SurfaceLikeGraphicProps = Object.assign(options, { obj: this });
		return new G3D.SurfaceLikeGraphic(opt);
	}
}
