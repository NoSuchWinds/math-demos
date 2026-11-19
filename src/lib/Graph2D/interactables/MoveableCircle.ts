import type { Color } from '$lib/Color.svelte';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import type { Circle } from '$lib/regions';

export type MoveableCircleProps = {
	obj: Circle;
	visible?: FlexibleValue<boolean>;
};

export class MoveableCircle {
	obj: Circle;
	private _visible: FlexVal<boolean>;
	get visible(): boolean {
		return this._visible.val;
	}
	set visible(val: boolean) {
		this._visible.val = val;
	}

	constructor({ obj, visible = true }: MoveableCircleProps) {
		this.obj = obj;
		this._visible = new FlexVal(visible);
	}
}
