import type { Color } from '$lib/Color.svelte';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '.';

export class Material {
	private _color: FlexVal<Color>;
	private _opacity: FlexVal<number>;
	private _side: FlexVal<'back' | 'front' | 'double'>;
	private _transparent: boolean;
	get color(): Color {
		return this._color.val;
	}
	set color(val: Color) {
		this._color.val = val;
	}
	get opacity(): number {
		return this._opacity.val;
	}
	set opacity(val: number) {
		this._opacity.val = val;
	}
	get side(): 'back' | 'front' | 'double' {
		return this._side.val;
	}
	set side(val: 'back' | 'front' | 'double') {
		this._side.val = val;
	}
	get transparent(): boolean {
		return this._transparent;
	}

	constructor(
		color: FlexibleValue<Color>,
		opacity: FlexibleValue<number> = 1,
		transparent: boolean = false,
		side: FlexibleValue<'back' | 'front' | 'double'> = 'front'
	) {
		this._color = new FlexVal(color);
		this._opacity = new FlexVal(opacity);
		this._side = new FlexVal(side);
		if (typeof opacity === 'number' && opacity < 1) transparent = true;
		this._transparent = transparent;
	}
}
