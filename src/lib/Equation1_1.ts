import { FlexVal, G, type FlexibleValue } from '$lib/FlexVal.svelte';
import { LineLikeGraphic, type LineLikeGraphicProps } from '$lib/Graph2D';
import { Equation1_2 } from './Equation1_2';
import { Equation2_1 } from './Equation2_1';
import { SurfaceLikeGraphic, type SurfaceLikeGraphicProps } from './Graph3D';
import { convertRange } from './utils';

export namespace Equation1_1 {
	export type Eq = (x: number) => number;
}

export class Equation1_1 {
	private _eq: FlexVal<Equation1_1.Eq>;
	get eq(): Equation1_1.Eq {
		return this._eq.val;
	}
	set eq(val: Equation1_1.Eq) {
		this._eq.val = val;
	}

	constructor(eq: FlexibleValue<Equation1_1.Eq>) {
		this._eq = new FlexVal(eq);
	}

	toEquation2_1(): Equation2_1 {
		return new Equation2_1((x: number, y: number) => this.eq(x) - y);
	}
	toEquation1_2(range: [number, number] = [0, 1]): Equation1_2 {
		return new Equation1_2((t: number) => {
			const x = convertRange([0, 1], range, t);
			return [x, this.eq(x)];
		});
	}
	toLineLike2D(options: Omit<LineLikeGraphicProps, 'obj'> = {}): LineLikeGraphic {
		const opt: LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new LineLikeGraphic(opt);
	}
}
