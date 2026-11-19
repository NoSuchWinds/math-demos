import type { ColorMap } from '$lib/ColorMap.svelte';
import { Equation2_1 } from '$lib/Equation2_1';

export class EquationColorMap {
	private _eq: Equation2_1;
	get eq(): Equation2_1 {
		return this._eq;
	}
	colormap: ColorMap;
	zMin: number;
	zMax: number;
	drawCondition: (x: number, y: number, z: number) => boolean;
	visible: boolean;
	opacity: number;
	drawAboveAxes: boolean;

	constructor({
		eq,
		colormap,
		zMin,
		zMax,
		drawCondition = (x: number, y: number, z: number) => true,
		visible = true,
		opacity = 1,
		drawAboveAxes = false
	}: {
		eq: Equation2_1;
		colormap: ColorMap;
		zMin: number;
		zMax: number;
		drawCondition?: (x: number, y: number, z: number) => boolean;
		visible?: boolean;
		opacity?: number;
		drawAboveAxes?: boolean;
	}) {
		this._eq = eq;
		this.colormap = $state(colormap);
		this.zMin = $state(zMin);
		this.zMax = $state(zMax);
		this.drawCondition = $state(drawCondition);
		this.visible = $state(visible);
		this.opacity = $state(opacity);
		this.drawAboveAxes = $state(drawAboveAxes);
	}
}
