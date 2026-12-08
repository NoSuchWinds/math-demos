import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G2D from '.';

export class Polygon {
	private _points: FlexVal<G2D.Point[]>;
	get points() {
		return this._points.val;
	}
	set points(val: G2D.Point[]) {
		this._points.val = val;
	}

	constructor(points: FlexibleValue<G2D.Point[]>) {
		this._points = new FlexVal(points);
	}

	toAreaLike2D(options: Omit<G2D.AreaLikeGraphicProps, 'obj'> = {}) {
		const opt = Object.assign(options, { obj: this });
		return new G2D.AreaLikeGraphic(opt);
	}
}
