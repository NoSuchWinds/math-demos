import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';

export class Plane {
	private _x: FlexVal<number>;
	private _y: FlexVal<number>;
	private _z: FlexVal<number>;
	private _width: FlexVal<number>;
	private _height: FlexVal<number>;
	get x(): number {
		return this._x.val;
	}
	get y(): number {
		return this._y.val;
	}
	get z(): number {
		return this._z.val;
	}
	get width(): number {
		return this._width.val;
	}
	get height(): number {
		return this._height.val;
	}
	set x(val: number) {
		this._x.val = val;
	}
	set y(val: number) {
		this._y.val = val;
	}
	set z(val: number) {
		this._z.val = val;
	}
	set width(val: number) {
		this._width.val = val;
	}
	set height(val: number) {
		this._height.val = val;
	}

	constructor(
		x: FlexibleValue<number>,
		y: FlexibleValue<number>,
		z: FlexibleValue<number>,
		width: FlexibleValue<number>,
		height: FlexibleValue<number>
	) {
		this._x = new FlexVal(x);
		this._y = new FlexVal(y);
		this._z = new FlexVal(z);
		this._width = new FlexVal(width);
		this._height = new FlexVal(height);
	}
}
