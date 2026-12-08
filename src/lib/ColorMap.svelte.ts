import { Color, C } from '$lib/Color.svelte';
import { fracTo255 } from './utils';

export const lerpFns = {
	rgb: (c1: Color, c2: Color, t: number): Color => {
		return C({
			r: c1.r + t * (c2.r - c1.r),
			g: c1.g + t * (c2.g - c1.g),
			b: c1.b + t * (c2.b - c1.b)
		});
	}
};

export interface ColorMap {
	evaluate: (t: number) => Color;
}

export class ColorMapFn implements ColorMap {
	evaluate: (t: number) => Color;

	constructor(fn: (t: number) => Color) {
		this.evaluate = fn;
	}
}

export class ColorMapStops implements ColorMap {
	stops: {
		color: Color;
		pos: number;
	}[] = $state([]);
	colorspace: keyof typeof lerpFns = $state('rgb');

	constructor(stops: { color: Color; pos: number }[], colorspace?: keyof typeof lerpFns) {
		this.stops = stops;
		if (colorspace) this.colorspace = colorspace;
	}

	evaluate(t: number): Color {
		if (this.stops.length < 1)
			throw new Error(
				`ColorGradient.prototype.evaluate: cannot evaluate a ColorGradient with 0 stops.`
			);
		const sortedStops = this.stops.toSorted((a, b) => a.pos - b.pos);
		if (t < sortedStops[0].pos) return sortedStops[0].color;
		if (t > sortedStops.at(-1)!.pos) return sortedStops.at(-1)!.color;
		const match = sortedStops.find((e) => e.pos === t);
		if (match) return match.color;
		const stopAboveIndex = sortedStops.findIndex((e) => e.pos > t);
		const stopAbove = sortedStops[stopAboveIndex];
		const stopBelow = sortedStops[stopAboveIndex - 1];
		// if (stopBelow.pos === 0.33) console.log(t, stopBelow.pos, stopAbove.pos);
		const localT = (t - stopBelow.pos) / (stopAbove.pos - stopBelow.pos);
		const fn = lerpFns[this.colorspace];
		return fn(stopBelow.color, stopAbove.color, localT);
	}
}

export class ColorMap256 implements ColorMap {
	stops: Color[];

	constructor(stops: [number, number, number][], outof: 1 | 256 = 1) {
		if (stops.length !== 256)
			throw new Error(`ColorMap256 constructor: provided ${stops.length} stops, needs 256`);
		const mul = outof === 1 ? 256 : 1;
		this.stops = stops.map((stop) => C(stop[0] * mul, stop[1] * mul, stop[2] * mul));
	}

	evaluate(t: number): Color {
		// let target = t * 256;
		// if (target <= 0) target = 0;
		// if (target >= 255) target = 255;
		const target = fracTo255(t);
		return this.stops[target];
	}
}

export class ColorMapConstant implements ColorMap {
	color: Color;
	evaluate() {
		return this.color;
	}

	constructor(color: Color) {
		this.color = color;
	}
}
