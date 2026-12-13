import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G2D from '$lib/Graph2D';

export class VerticalLine {
	private _x: FlexVal<number>;
	get x(): number {
		return this._x.val;
	}
	set x(val: number) {
		this._x.val = val;
	}

	constructor(x: FlexibleValue<number>) {
		this._x = new FlexVal(x);
	}

	toLineLike2D(options: Omit<G2D.LineLikeGraphicProps, 'obj'> = {}): G2D.LineLikeGraphic {
		const opt: G2D.LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new G2D.LineLikeGraphic(opt);
	}
	toInteractable(
		options: Omit<G2D.MoveableVerticalLineProps, 'obj'> = {}
	): G2D.MoveableVerticalLine {
		const opt = Object.assign(options, { obj: this });
		return new G2D.MoveableVerticalLine(opt);
	}
}
