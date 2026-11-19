import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import { type LineLikeGraphicProps, LineLikeGraphic } from './LineLikeGraphic.svelte';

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

	toLineLike2D(options: Omit<LineLikeGraphicProps, 'obj'> = {}): LineLikeGraphic {
		const opt: LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new LineLikeGraphic(opt);
	}
}
