import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G2D from '$lib/Graph2D';

export type MoveableVerticalLineProps = {
	obj: G2D.VerticalLine;
	visible?: FlexibleValue<boolean>;
};

export class MoveableVerticalLine {
	obj: G2D.VerticalLine;
	private _visible: FlexVal<boolean>;
	get visible(): boolean {
		return this._visible.val;
	}
	set visible(val: boolean) {
		this._visible.val = val;
	}

	constructor({ obj, visible = true }: MoveableVerticalLineProps) {
		this.obj = obj;
		this._visible = new FlexVal(visible);
	}
}
