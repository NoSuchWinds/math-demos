import type { Color } from '$lib/Color.svelte';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '.';

export class Material {
	private _color: FlexVal<Color>;
	private _opacity: FlexVal<number>;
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
	get transparent(): boolean {
		return this._transparent;
	}

	constructor(
		color: FlexibleValue<Color>,
		opacity: FlexibleValue<number> = 1,
		transparent: boolean = false
	) {
		this._color = new FlexVal(color);
		this._opacity = new FlexVal(opacity);
		if (typeof opacity === 'number' && opacity < 1) transparent = true;
		if (typeof opacity !== 'number') transparent = true;
		this._transparent = transparent;
	}
}
