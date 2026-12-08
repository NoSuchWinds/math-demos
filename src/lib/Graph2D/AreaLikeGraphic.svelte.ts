import { Color, C } from '$lib/Color.svelte';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import { type Rectangle, type Circle, Polygon } from '.';

export type FillStyle = 'solid' | 'hatched-up' | 'hatched-down' | 'hatched-cross';

export type AreaLikeGraphicObj = Rectangle | Circle | Polygon;

export type AreaLikeGraphicProps = {
	obj: AreaLikeGraphicObj;
	visible?: FlexibleValue<boolean>;
	color?: FlexibleValue<Color>;
	opacity?: FlexibleValue<number>;
	style?: FlexibleValue<FillStyle>;
	drawAboveAxes?: FlexibleValue<boolean>;
};

export class AreaLikeGraphic {
	private _obj: AreaLikeGraphicObj;
	private _visible: FlexVal<boolean>;
	private _color: FlexVal<Color>;
	private _opacity: FlexVal<number>;
	private _style: FlexVal<FillStyle>;
	private _drawAboveAxes: FlexVal<boolean>;

	get obj() {
		return this._obj;
	}
	get visible(): boolean {
		return this._visible.val;
	}
	set visible(val: boolean) {
		this._visible.val = val;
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
	public get style(): FillStyle {
		return this._style.val;
	}
	public set style(value: FillStyle) {
		this._style.val = value;
	}
	public get drawAboveAxes(): boolean {
		return this._drawAboveAxes.val;
	}
	public set drawAboveAxes(value: boolean) {
		this._drawAboveAxes.val = value;
	}

	constructor({
		obj,
		visible = true,
		color = C('#000'),
		opacity = 1,
		style = 'solid',
		drawAboveAxes = true
	}: AreaLikeGraphicProps) {
		this._obj = obj;
		this._visible = new FlexVal(visible);
		this._color = new FlexVal(color);
		this._opacity = new FlexVal(opacity);
		this._style = new FlexVal(style);
		this._drawAboveAxes = new FlexVal(drawAboveAxes);
	}
}
