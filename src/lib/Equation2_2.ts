import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import { LineLikeGraphic, type LineLikeGraphicProps } from '$lib/Graph2D';

export namespace Equation2_2 {
	export type Eq = (x: number, y: number) => [number, number];
}

export class Equation2_2 {
	private _eq: FlexVal<Equation2_2.Eq>;
	get eq(): Equation2_2.Eq {
		return this._eq.val;
	}
	set eq(val: Equation2_2.Eq) {
		this._eq.val = val;
	}

	constructor(eq: FlexibleValue<Equation2_2.Eq>) {
		this._eq = new FlexVal(eq);
	}

	toLineLike2D(options: Omit<LineLikeGraphicProps, 'obj'> = {}): LineLikeGraphic {
		const opt: LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new LineLikeGraphic(opt);
	}
}
