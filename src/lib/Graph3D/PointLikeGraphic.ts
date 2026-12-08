import { Color, C } from '$lib/Color.svelte';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '.';

// export type PointStyle =
// 	| 'circle-filled'
// 	| 'circle-outline'
// 	| 'cross'
// 	| 'square'
// 	| 'plus'
// 	| 'triangle'
// 	| 'diamond'
// 	| 'star';

export type PointLikeGraphicObj = G3D.Point;

export type PointLikeGraphicProps<Obj extends PointLikeGraphicObj = PointLikeGraphicObj> = {
	obj: Obj;
	visible?: FlexibleValue<boolean>;
	color?: FlexibleValue<Color>;
	opacity?: FlexibleValue<number>;
	size?: FlexibleValue<number>;
	// style?: FlexibleValue<PointStyle>;
};

export class PointLikeGraphic<Obj extends PointLikeGraphicObj = PointLikeGraphicObj> {
	private _obj: Obj;
	private _visible: FlexVal<boolean>;
	material: G3D.Material;
	private _size: FlexVal<number>;
	// private _style: FlexVal<PointStyle>;

	public get visible(): boolean {
		return this._visible.val;
	}
	public set visible(value: boolean) {
		this._visible.val = value;
	}
	public get size(): number {
		return this._size.val;
	}
	public set size(value: number) {
		this._size.val = value;
	}
	// public get style(): PointStyle {
	// 	return this._style.val;
	// }
	// public set style(value: PointStyle) {
	// 	this._style.val = value;
	// }
	get obj() {
		return this._obj;
	}

	constructor({
		obj,
		visible = true,
		color = C('#000000'),
		opacity = 1,
		size = 4
		// style = 'circle-filled'
	}: PointLikeGraphicProps<Obj>) {
		this._obj = obj;
		this._visible = new FlexVal(visible);
		this.material = new G3D.Material(color, opacity);
		this._size = new FlexVal(size);
		// this._style = new FlexVal(style);
	}
}
