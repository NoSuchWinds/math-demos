import { Color, C } from '$lib/Color.svelte';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import { Point } from '.';

export type PointStyle =
	| 'circle-filled'
	| 'circle-outline'
	| 'cross'
	| 'square'
	| 'plus'
	| 'triangle'
	| 'diamond'
	| 'star';

export type PointLikeGraphicObj = Point;

export type PointLikeGraphicProps = {
	obj: PointLikeGraphicObj;
	visible?: FlexibleValue<boolean>;
	color?: FlexibleValue<Color>;
	opacity?: FlexibleValue<number>;
	size?: FlexibleValue<number>;
	style?: FlexibleValue<PointStyle>;
	drawAboveAxes?: FlexibleValue<boolean>;
};

export class PointLikeGraphic {
	private _obj: PointLikeGraphicObj;
	private _visible: FlexVal<boolean>;
	private _color: FlexVal<Color>;
	private _opacity: FlexVal<number>;
	private _size: FlexVal<number>;
	private _style: FlexVal<PointStyle>;
	private _drawAboveAxes: FlexVal<boolean>;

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
	public get size(): number {
		return this._size.val;
	}
	public set size(value: number) {
		this._size.val = value;
	}
	public get style(): PointStyle {
		return this._style.val;
	}
	public set style(value: PointStyle) {
		this._style.val = value;
	}
	public get drawAboveAxes(): boolean {
		return this._drawAboveAxes.val;
	}
	public set drawAboveAxes(value: boolean) {
		this._drawAboveAxes.val = value;
	}
	get obj() {
		return this._obj;
	}

	constructor({
		obj,
		visible = true,
		color = C('#000000'),
		opacity = 1,
		size = 4,
		style = 'circle-filled',
		drawAboveAxes = true
	}: PointLikeGraphicProps) {
		this._obj = obj;
		this._visible = new FlexVal(visible);
		this._color = new FlexVal(color);
		this._opacity = new FlexVal(opacity);
		this._size = new FlexVal(size);
		this._style = new FlexVal(style);
		this._drawAboveAxes = new FlexVal(drawAboveAxes);
	}
}
