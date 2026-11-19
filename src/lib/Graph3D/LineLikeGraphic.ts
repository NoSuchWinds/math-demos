import { Color, C } from '$lib/Color.svelte';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import type { Vec3 } from '$lib/vec.svelte';

// export type LineStyle = 'solid' | 'dashed' | 'dotted';

export type LineLikeGraphicObj = Vec3;

export type LineLikeGraphicProps = {
	obj: LineLikeGraphicObj;
	visible?: FlexibleValue<boolean>;
	color?: FlexibleValue<Color>;
	opacity?: FlexibleValue<number>;
	thickness?: FlexibleValue<number>;
	// style?: FlexibleValue<LineStyle>;
};

export class LineLikeGraphic {
	private _obj: LineLikeGraphicObj;
	private _visible: FlexVal<boolean>;
	private _color: FlexVal<Color>;
	private _opacity: FlexVal<number>;
	private _thickness: FlexVal<number>;
	// private _style: FlexVal<LineStyle>;

	public get visible(): boolean {
		return this._visible.val;
	}
	public set visible(value: boolean) {
		this._visible.val = value;
	}
	public get color(): Color {
		return this._color.val;
	}
	public set color(value: Color) {
		this._color.val = value;
	}
	public get opacity(): number {
		return this._opacity.val;
	}
	public set opacity(value: number) {
		this._opacity.val = value;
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
	}: LineLikeGraphicProps) {
		this._obj = obj;
		this._visible = new FlexVal(visible);
		this._color = new FlexVal(color);
		this._opacity = new FlexVal(opacity);
		this._thickness = new FlexVal(thickness);
		// this._style = new FlexVal(style);
	}
}
