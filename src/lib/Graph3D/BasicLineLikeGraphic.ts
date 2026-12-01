import { Color, C } from '$lib/Color.svelte';
import { FlexVal, Getter, type FlexibleValue } from '$lib/FlexVal.svelte';
import type { Vec3 } from '$lib/vec.svelte';
import * as G3D from '.';

// export type LineStyle = 'solid' | 'dashed' | 'dotted';

export type BasicLineLikeGraphicObj = G3D.LineSegments;

export type BasicLineLikeGraphicProps<
	Obj extends BasicLineLikeGraphicObj = BasicLineLikeGraphicObj
> = {
	obj: Obj;
	visible?: FlexibleValue<boolean>;
	color?: FlexibleValue<Color>;
	opacity?: FlexibleValue<number>;
	thickness?: FlexibleValue<number>;
	// style?: FlexibleValue<LineStyle>;
};

export class BasicLineLikeGraphic<Obj extends BasicLineLikeGraphicObj = BasicLineLikeGraphicObj> {
	private _obj: Obj;
	private _visible: FlexVal<boolean>;
	private _thickness: FlexVal<number>;
	material: G3D.Material;
	// private _style: FlexVal<LineStyle>;

	public get visible(): boolean {
		return this._visible.val;
	}
	public set visible(value: boolean) {
		this._visible.val = value;
	}
	public get thickness(): number {
		return this._thickness.val;
	}
	public set thickness(value: number) {
		this._thickness.val = value;
	}
	// public get style(): LineStyle {
	// 	return this._style.val;
	// }
	// public set style(value: LineStyle) {
	// 	this._style.val = value;
	// }
	get obj() {
		return this._obj;
	}

	constructor({
		obj,
		visible = true,
		color = C(0, 0, 0),
		opacity = 1,
		thickness = 2
		// style = 'solid',
	}: BasicLineLikeGraphicProps<Obj>) {
		this._obj = obj;
		this._visible = new FlexVal(visible);
		this.material = new G3D.Material(color, opacity);
		this._thickness = new FlexVal(thickness);
		// this._style = new FlexVal(style);
	}

	getThicknessGetter(): () => number {
		return this._thickness.getSet().getter;
	}
}
