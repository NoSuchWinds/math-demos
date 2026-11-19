import type { Color } from '$lib/Color.svelte';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import { Point } from '$lib/Graph2D';

export class DraggablePoint {
	obj: Point;
	color: Color;
	private _visible: FlexVal<boolean>;
	get visible(): boolean {
		return this._visible.val;
	}
	set visible(val: boolean) {
		this._visible.val = val;
	}

	constructor({
		obj,
		color,
		visible = true
	}: {
		obj: Point;
		color: Color;
		visible?: FlexibleValue<boolean>;
	}) {
		this.obj = obj;
		this.color = color;
		this._visible = new FlexVal(visible);
	}
}
