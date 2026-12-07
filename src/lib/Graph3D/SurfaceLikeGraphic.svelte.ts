import { Color, C } from '$lib/Color.svelte';
import * as G3D from '.';
import type { Equation2_1 } from '$lib/Equation2_1';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import type { Equation2_3 } from '$lib/Equation2_3';

export type SurfaceLikeGraphicObj =
	Equation2_1 | G3D.Cuboid | G3D.Plane | G3D.Polygon | Equation2_3;

export type SurfaceLikeGraphicProps<Obj extends SurfaceLikeGraphicObj = SurfaceLikeGraphicObj> = {
	obj: Obj;
	visible?: FlexibleValue<boolean>;
	color?: FlexibleValue<Color>;
	opacity?: FlexibleValue<number>;
	clipBox?: G3D.Cuboid;
};

export class SurfaceLikeGraphic<Obj extends SurfaceLikeGraphicObj = SurfaceLikeGraphicObj> {
	private _obj: Obj;
	private _visible: FlexVal<boolean>;
	material: G3D.Material;
	clipBox?: G3D.Cuboid;

	get obj() {
		return this._obj;
	}
	get visible(): boolean {
		return this._visible.val;
	}
	set visible(val: boolean) {
		this._visible.val = val;
	}

	constructor({
		obj,
		visible = true,
		color = C('#000'),
		opacity = 1,
		clipBox
	}: SurfaceLikeGraphicProps<Obj>) {
		this._obj = obj;
		this._visible = new FlexVal(visible);
		this.material = new G3D.Material(color, opacity);
		this.clipBox = $state(clipBox);
	}
}
