import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '.';

export class LineSegments {
	private _geometry: FlexVal<G3D.Point[]>;
	get geometry() {
		return this._geometry.val;
	}
	set geometry(val: G3D.Point[]) {
		this._geometry.val = val;
	}

	constructor(geometry: FlexibleValue<G3D.Point[]>) {
		this._geometry = new FlexVal(geometry);
	}

	toBasicLineLikeGraphic(
		options: Omit<G3D.BasicLineLikeGraphicProps, 'obj'> = {}
	): G3D.BasicLineLikeGraphic {
		const opt = Object.assign(options, { obj: this });
		return new G3D.BasicLineLikeGraphic(opt);
	}
}
