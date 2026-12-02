import type { ColorMap } from '$lib/ColorMap.svelte';
import { Equation2_1 } from '$lib/Equation2_1';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';

export type EquationColorMapProps = {
	eq: Equation2_1;
	colormap: FlexibleValue<ColorMap>;
	zMin: FlexibleValue<number>;
	zMax: FlexibleValue<number>;
	drawCondition?: FlexibleValue<(x: number, y: number, z: number) => boolean>;
	visible?: FlexibleValue<boolean>;
	opacity?: FlexibleValue<number>;
	drawAboveAxes?: FlexibleValue<boolean>;
};

export class EquationColorMap {
	private _eq: Equation2_1;
	get eq(): Equation2_1 {
		return this._eq;
	}
	private _colormap: FlexVal<ColorMap>;
	private _zMin: FlexVal<number>;
	private _zMax: FlexVal<number>;
	private _drawCondition: FlexVal<(x: number, y: number, z: number) => boolean>;
	private _visible: FlexVal<boolean>;
	private _opacity: FlexVal<number>;
	private _drawAboveAxes: FlexVal<boolean>;
	get colormap() {
		return this._colormap.val;
	}
	get zMin() {
		return this._zMin.val;
	}
	get zMax() {
		return this._zMax.val;
	}
	get drawCondition() {
		return this._drawCondition.val;
	}
	get visible() {
		return this._visible.val;
	}
	get opacity() {
		return this._opacity.val;
	}
	get drawAboveAxes() {
		return this._drawAboveAxes.val;
	}
	set colormap(val: ColorMap) {
		this._colormap.val = val;
	}
	set zMin(val: number) {
		this._zMin.val = val;
	}
	set zMax(val: number) {
		this._zMax.val = val;
	}
	set drawCondition(val: (x: number, y: number, z: number) => boolean) {
		this._drawCondition.val = val;
	}
	set visible(val: boolean) {
		this._visible.val = val;
	}
	set opacity(val: number) {
		this._opacity.val = val;
	}
	set drawAboveAxes(val: boolean) {
		this._drawAboveAxes.val = val;
	}

	constructor({
		eq,
		colormap,
		zMin,
		zMax,
		drawCondition = (x: number, y: number, z: number) => true,
		visible = true,
		opacity = 1,
		drawAboveAxes = false
	}: EquationColorMapProps) {
		this._eq = eq;
		this._colormap = new FlexVal(colormap);
		this._zMin = new FlexVal(zMin);
		this._zMax = new FlexVal(zMax);
		this._drawCondition = new FlexVal(drawCondition);
		this._visible = new FlexVal(visible);
		this._opacity = new FlexVal(opacity);
		this._drawAboveAxes = new FlexVal(drawAboveAxes);
	}
}
