import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G2D from '$lib/Graph2D';

export class HorizontalLine {
	private _y: FlexVal<number>;
	get y(): number {
		return this._y.val;
	}
	set y(val: number) {
		this._y.val = val;
	}

	constructor(y: FlexibleValue<number>) {
		this._y = new FlexVal(y);
	}

	toLineLike2D(options: Omit<G2D.LineLikeGraphicProps, 'obj'> = {}): G2D.LineLikeGraphic {
		const opt: G2D.LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new G2D.LineLikeGraphic(opt);
	}
	toInteractable(
		options: Omit<G2D.MoveableHorizontalLineProps, 'obj'> = {}
	): G2D.MoveableHorizontalLine {
		const opt = Object.assign(options, { obj: this });
		return new G2D.MoveableHorizontalLine(opt);
	}
}
