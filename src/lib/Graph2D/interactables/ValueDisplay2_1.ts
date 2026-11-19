import type { Snippet } from 'svelte';
import type { Equation2_1 } from '$lib/Equation2_1';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';

export class ValueDisplay2_1 {
	obj: Equation2_1;
	tooltipContent: Snippet<[[number, number], number]>;
	private _visible: FlexVal<boolean>;
	get visible(): boolean {
		return this._visible.val;
	}
	set visible(val: boolean) {
		this._visible.val = val;
	}

	constructor(
		eq: Equation2_1,
		tooltipContent: Snippet<[[number, number], number]>,
		visible: FlexibleValue<boolean> = true
	) {
		this.obj = eq;
		this.tooltipContent = tooltipContent;
		this._visible = new FlexVal(visible);
	}
}
