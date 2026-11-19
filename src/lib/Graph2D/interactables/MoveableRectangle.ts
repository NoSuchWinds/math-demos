import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import type { Rectangle_Bounds } from '$lib/regions';

export type MoveableRectangleProps = {
	obj: Rectangle_Bounds;
	visible?: FlexibleValue<boolean>;
};

export class MoveableRectangle {
	obj: Rectangle_Bounds;
	private _visible: FlexVal<boolean>;
	get visible(): boolean {
		return this._visible.val;
	}
	set visible(val: boolean) {
		this._visible.val = val;
	}

	constructor({ obj, visible = true }: MoveableRectangleProps) {
		this.obj = obj;
		this._visible = new FlexVal(visible);
	}
}
