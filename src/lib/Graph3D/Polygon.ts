import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '.';

export class Polygon {
	private _vertices: FlexVal<G3D.Point[]>;
	get vertices() {
		return this._vertices.val;
	}
	set vertices(val: G3D.Point[]) {
		this._vertices.val = val;
	}
	private _center: FlexVal<G3D.Point>;
	get center() {
		return this._center.val;
	}
	set center(val: G3D.Point) {
		this._center.val = val;
	}

	constructor(points: FlexibleValue<G3D.Point[]>, center: FlexibleValue<G3D.Point>) {
		this._vertices = new FlexVal(points);
		this._center = new FlexVal(center);
	}

	toSurfaceLike3D(
		options: Omit<G3D.SurfaceLikeGraphicProps, 'obj'> = {}
	): G3D.SurfaceLikeGraphic<G3D.Polygon> {
		const opt = Object.assign(options, { obj: this });
		return new G3D.SurfaceLikeGraphic(opt);
	}
}
