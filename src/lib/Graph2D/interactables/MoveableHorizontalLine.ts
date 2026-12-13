import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G2D from '$lib/Graph2D';

export type MoveableHorizontalLineProps = {
	obj: G2D.HorizontalLine;
	visible?: FlexibleValue<boolean>;
};

export class MoveableHorizontalLine {
	obj: G2D.HorizontalLine;
	private _visible: FlexVal<boolean>;
	get visible(): boolean {
		return this._visible.val;
	}
	set visible(val: boolean) {
		this._visible.val = val;
	}

	constructor({ obj, visible = true }: MoveableHorizontalLineProps) {
		this.obj = obj;
		this._visible = new FlexVal(visible);
	}
}
