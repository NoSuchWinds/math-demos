import { Color, C } from '$lib/Color.svelte';
import { type Cuboid, type Plane } from '.';
import type { Equation2_1 } from '$lib/Equation2_1';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';

export type SurfaceLikeGraphicObj = Equation2_1 | Cuboid | Plane;

export type SurfaceLikeGraphicProps = {
	obj: SurfaceLikeGraphicObj;
	visible?: FlexibleValue<boolean>;
	color?: FlexibleValue<Color>;
	opacity?: FlexibleValue<number>;
	clipBox?: Cuboid;
};

export class SurfaceLikeGraphic {
	private _obj: SurfaceLikeGraphicObj;
	private _visible: FlexVal<boolean>;
	private _color: FlexVal<Color>;
	private _opacity: FlexVal<number>;
	clipBox?: Cuboid;

	get obj() {
		return this._obj;
	}
	get visible(): boolean {
		return this._visible.val;
	}
	set visible(val: boolean) {
		this._visible.val = val;
	}
	public get color(): Color {
		return this._color.val;
	}
	public set color(value: Color) {
		this._color.val = value;
	}
	public get opacity(): number {
		return this._opacity.val;
	}
	public set opacity(value: number) {
		this._opacity.val = value;
	}

	constructor({
		obj,
		visible = true,
		color = C('#000'),
		opacity = 1,
		clipBox
	}: SurfaceLikeGraphicProps) {
		this._obj = obj;
		this._visible = new FlexVal(visible);
		this._color = new FlexVal(color);
		this._opacity = new FlexVal(opacity);
		this.clipBox = $state(clipBox);
	}
}
