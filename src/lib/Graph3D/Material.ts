import type { Color } from '$lib/Color.svelte';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '.';

export class Material {
	private _color: FlexVal<Color>;
	private _opacity: FlexVal<number>;
	private _side: FlexVal<'back' | 'front' | 'double'>;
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
	public get side(): 'back' | 'front' | 'double' {
		return this._side.val;
	}
	public set side(val: 'back' | 'front' | 'double') {
		this._side.val = val;
	}

	constructor(
		color: FlexibleValue<Color>,
		opacity: FlexibleValue<number> = 1,
		side: FlexibleValue<'back' | 'front' | 'double'> = 'front'
	) {
		this._color = new FlexVal(color);
		this._opacity = new FlexVal(opacity);
		this._side = new FlexVal(side);
	}
}
