import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import { LineLikeGraphic, type LineLikeGraphicProps } from '$lib/Graph2D';
import { SurfaceLikeGraphic, type SurfaceLikeGraphicProps } from './Graph3D';

export namespace Equation2_1 {
	export type Eq = (x: number, y: number) => number;
}

export class Equation2_1 {
	private _eq: FlexVal<Equation2_1.Eq>;
	get eq(): Equation2_1.Eq {
		return this._eq.val;
	}
	set eq(val: Equation2_1.Eq) {
		this._eq.val = val;
	}

	constructor(eq: FlexibleValue<Equation2_1.Eq>) {
		this._eq = new FlexVal(eq);
	}

	toLineLike2D(options: Omit<LineLikeGraphicProps, 'obj'> = {}): LineLikeGraphic {
		const opt: LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new LineLikeGraphic(opt);
	}
	toSurfaceLike3D(options: Omit<SurfaceLikeGraphicProps, 'obj'> = {}): SurfaceLikeGraphic {
		const opt: SurfaceLikeGraphicProps = Object.assign(options, { obj: this });
		console.log(opt);
		return new SurfaceLikeGraphic(opt);
	}
}
