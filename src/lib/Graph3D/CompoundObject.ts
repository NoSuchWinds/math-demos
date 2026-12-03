import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import type { VisualObject } from '.';

export class CompoundObject {
	private _objs: FlexVal<VisualObject[]>;
	private _visible: FlexVal<boolean>;
	get objs(): VisualObject[] {
		return this._objs.val;
	}
	set objs(val: VisualObject[]) {
		this._objs.val = val;
	}
	public get visible(): boolean {
		return this._visible.val;
	}
	public set visible(value: boolean) {
		this._visible.val = value;
	}

	constructor(objs: FlexibleValue<VisualObject[]>, visible: FlexibleValue<boolean> = true) {
		this._objs = new FlexVal(objs);
		this._visible = new FlexVal(visible);
	}

	getVisibleGetter(): () => boolean {
		return this._visible.getSet().getter;
	}
}
