import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import { LineLikeGraphic, type LineLikeGraphicProps } from '.';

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

	toLineLike2D(options: Omit<LineLikeGraphicProps, 'obj'> = {}): LineLikeGraphic {
		const opt: LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new LineLikeGraphic(opt);
	}
}
