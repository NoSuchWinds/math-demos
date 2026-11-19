import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import { Vec2 } from '$lib/vec.svelte';

export class Vec2Flex extends Vec2 {
	private _x: FlexVal<number>;
	private _y: FlexVal<number>;
	get x(): number {
		return this._x.val;
	}
	set x(val: number) {
		this._x.val = val;
	}
	get y(): number {
		return this._y.val;
	}
	set y(val: number) {
		this._y.val = val;
	}

	constructor(x: FlexibleValue<number>, y: FlexibleValue<number>) {
		let _x = new FlexVal(x);
		let _y = new FlexVal(y);
		super(_x.val, _y.val);
		this._x = _x;
		this._y = _y;
	}
}
