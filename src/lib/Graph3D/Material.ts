import type { Color } from '$lib/Color.svelte';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '.';

export class Material {
	private _color: FlexVal<Color>;
	private _opacity: FlexVal<number>;
	public get color(): Color {
		return this._color.val;
	}
	public set color(val: Color) {
		this._color.val = val;
	}
	public get opacity(): number {
		return this._opacity.val;
	}
	public set opacity(val: number) {
		this._opacity.val = val;
	}

	constructor(color: FlexibleValue<Color>, opacity: FlexibleValue<number> = 1) {
		this._color = new FlexVal(color);
		this._opacity = new FlexVal(opacity);
	}
}
