import { Color as ThreeColor } from 'three';
import { fracTo255 } from './utils';

export type HSL = { h: number; s: number; l: number };
export type HSV = { h: number; s: number; v: number };
export type RGB = { r: number; g: number; b: number };

export function C(r: number, g: number, b: number): Color;
export function C({ r, g, b }: RGB): Color;
export function C({ h, s, l }: HSL): Color;
export function C({ h, s, v }: HSV): Color;
export function C(cssName: string): Color;
export function C(hex: string): Color;
export function C(obj: RGB | HSL | HSV | string | number, g?: number, b?: number): Color {
	const color = new Color();
	if (typeof obj === 'number') {
		color.r = obj;
		color.g = g!;
		color.b = b!;
	} else if (typeof obj === 'object') {
		if ('r' in obj) color.rgb = obj;
		else if ('l' in obj) color.hsl = obj;
		else if ('v' in obj) color.hsv = obj;
	} else {
		if (obj[0] === '#') color.hex = obj;
		else if (obj in cssColors) color.cssName = obj;
		else if (obj.length === 6 || obj.length === 3) color.hexUnprefixed = obj;
	}
	return color;
}

export class Color {
	r: number = $state(0);
	g: number = $state(0);
	b: number = $state(0);

	get rgb(): RGB {
		return { r: this.r, g: this.g, b: this.b };
	}
	set rgb(v: RGB) {
		this.r = v.r;
		this.g = v.g;
		this.b = v.b;
	}

	set cssName(v: string) {
		const lower = v.toLowerCase();
		if (lower in cssColors) this.hex = cssColors[lower];
	}

	// Svelte $derived rune handles caching automatically
	private hslCache: HSL = $derived(rgbToHsl(this.r, this.g, this.b));
	private hsvCache: HSV = $derived(rgbToHsv(this.r, this.g, this.b));
	get hsl(): HSL {
		return this.hslCache;
	}
	get hsv(): HSV {
		return this.hsvCache;
	}
	set hsl(v: HSL) {
		[this.r, this.g, this.b] = hslToRgb(v.h, v.s, v.l);
	}
	set hsv(v: HSV) {
		[this.r, this.g, this.b] = hsvToRgb(v.h, v.s, v.v);
	}

	get hex(): string {
		return '#' + this.hexUnprefixed;
	}
	set hex(v: string) {
		if (v.length === 7) {
			this.hexUnprefixed = v.substring(1, 7);
		} else if (v.length === 4) {
			this.hexUnprefixed = v.substring(1, 4);
		} else return;
	}
	get hexUnprefixed(): string {
		let r = this.r.toString(16);
		let g = this.g.toString(16);
		let b = this.b.toString(16);
		if (r.length === 1) r = '0' + r;
		if (g.length === 1) g = '0' + g;
		if (b.length === 1) b = '0' + b;
		return r + g + b;
	}
	set hexUnprefixed(v: string) {
		let r: number, g: number, b: number;
		if (v.length === 6) {
			const rHex = v.substring(0, 2);
			const gHex = v.substring(2, 4);
			const bHex = v.substring(4, 6);
			r = parseInt(rHex, 16);
			g = parseInt(gHex, 16);
			b = parseInt(bHex, 16);
		} else if (v.length === 3) {
			r = parseInt(v[0] + v[0], 16);
			g = parseInt(v[1] + v[1], 16);
			b = parseInt(v[2] + v[2], 16);
		} else return;
		if (isNaN(r) || isNaN(g) || isNaN(b)) return;
		[this.r, this.g, this.b] = [r, g, b];
	}

	get rgbString(): string {
		return `rgb(${this.r} ${this.g} ${this.b})`;
	}
	get hslString(): string {
		return `hsl(${this.hsl.h} ${this.hsl.s} ${this.hsl.l})`;
	}
	get hsvString(): string {
		return `hsv(${this.hsv.h} ${this.hsv.s} ${this.hsv.v})`;
	}

	toThreeColor(): ThreeColor {
		return new ThreeColor(this.r * 65536 + this.g * 256 + this.b);
	}
	toHex(opacity?: number): string {
		if (opacity === undefined) return this.hex;
		const opacityNorm = fracTo255(opacity);
		let opacityStr = opacityNorm.toString(16);
		if (opacityStr.length === 1) opacityStr = '0' + opacityStr;
		return this.hex + opacityStr;
	}
}

// {HSL,HSV} <=> RRB functions from
// https://web.archive.org/web/20081227003853/http://mjijackson.com/2008/02/rgb-to-hsl-and-rgb-to-hsv-color-model-conversion-algorithms-in-javascript
// adapted from https://en.wikipedia.org/wiki/HSL_and_HSV

/**
 * Converts an RGB color value to HSL.
 * Assumes r, g, and b are contained in the set [0, 255] and
 * returns h, s, and l in the set [0, 1].
 */
function rgbToHsl(r: number, g: number, b: number): HSL {
	((r /= 255), (g /= 255), (b /= 255));
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	let h,
		s,
		l = (max + min) / 2;

	if (max == min) {
		h = s = 0; // achromatic
	} else {
		const d = max - min;
		s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
		switch (max) {
			case r:
				h = (g - b) / d + (g < b ? 6 : 0);
				break;
			case g:
				h = (b - r) / d + 2;
				break;
			case b:
			default:
				h = (r - g) / d + 4;
				break;
		}
		h /= 6;
	}

	return { h, s, l };
}

/**
 * Converts an HSL color value to RGB.
 * Assumes h, s, and l are contained in the set [0, 1] and
 * returns r, g, and b in the set [0, 255].
 */
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
	var r, g, b;

	if (s == 0) {
		r = g = b = l; // achromatic
	} else {
		function hue2rgb(p: number, q: number, t: number): number {
			if (t < 0) t += 1;
			if (t > 1) t -= 1;
			if (t < 1 / 6) return p + (q - p) * 6 * t;
			if (t < 1 / 2) return q;
			if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
			return p;
		}

		var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
		var p = 2 * l - q;
		r = hue2rgb(p, q, h + 1 / 3);
		g = hue2rgb(p, q, h);
		b = hue2rgb(p, q, h - 1 / 3);
	}

	return [r * 255, g * 255, b * 255];
}

/**
 * Converts an RGB color value to HSV.
 * Assumes r, g, and b are contained in the set [0, 255] and
 * returns h, s, and v in the set [0, 1].
 */
function rgbToHsv(r: number, g: number, b: number): HSV {
	((r = r / 255), (g = g / 255), (b = b / 255));
	var max = Math.max(r, g, b),
		min = Math.min(r, g, b);
	var h,
		s,
		v = max;

	var d = max - min;
	s = max == 0 ? 0 : d / max;

	if (max == min) {
		h = 0; // achromatic
	} else {
		switch (max) {
			case r:
				h = (g - b) / d + (g < b ? 6 : 0);
				break;
			case g:
				h = (b - r) / d + 2;
				break;
			case b:
			default:
				h = (r - g) / d + 4;
				break;
		}
		h /= 6;
	}

	return { h, s, v };
}

/**
 * Converts an HSV color value to RGB.
 * Assumes h, s, and v are contained in the set [0, 1] and
 * returns r, g, and b in the set [0, 255].
 */
function hsvToRgb(h: number, s: number, v: number): [number, number, number] {
	var r, g, b;

	var i = Math.floor(h * 6);
	var f = h * 6 - i;
	var p = v * (1 - s);
	var q = v * (1 - f * s);
	var t = v * (1 - (1 - f) * s);

	switch (i % 6) {
		case 0:
			((r = v), (g = t), (b = p));
			break;
		case 1:
			((r = q), (g = v), (b = p));
			break;
		case 2:
			((r = p), (g = v), (b = t));
			break;
		case 3:
			((r = p), (g = q), (b = v));
			break;
		case 4:
			((r = t), (g = p), (b = v));
			break;
		case 5:
		default:
			((r = v), (g = p), (b = q));
			break;
	}

	return [r * 255, g * 255, b * 255];
}

// from https://www.w3schools.com/colors/colors_names.asp
// via https://github.com/bahamas10/css-color-names/blob/master/css-color-names.json
const cssColors: Record<string, string> = {
	aliceblue: '#f0f8ff',
	antiquewhite: '#faebd7',
	aqua: '#00ffff',
	aquamarine: '#7fffd4',
	azure: '#f0ffff',
	beige: '#f5f5dc',
	bisque: '#ffe4c4',
	black: '#000000',
	blanchedalmond: '#ffebcd',
	blue: '#0000ff',
	blueviolet: '#8a2be2',
	brown: '#a52a2a',
	burlywood: '#deb887',
	cadetblue: '#5f9ea0',
	chartreuse: '#7fff00',
	chocolate: '#d2691e',
	coral: '#ff7f50',
	cornflowerblue: '#6495ed',
	cornsilk: '#fff8dc',
	crimson: '#dc143c',
	cyan: '#00ffff',
	darkblue: '#00008b',
	darkcyan: '#008b8b',
	darkgoldenrod: '#b8860b',
	darkgray: '#a9a9a9',
	darkgreen: '#006400',
	darkgrey: '#a9a9a9',
	darkkhaki: '#bdb76b',
	darkmagenta: '#8b008b',
	darkolivegreen: '#556b2f',
	darkorange: '#ff8c00',
	darkorchid: '#9932cc',
	darkred: '#8b0000',
	darksalmon: '#e9967a',
	darkseagreen: '#8fbc8f',
	darkslateblue: '#483d8b',
	darkslategray: '#2f4f4f',
	darkslategrey: '#2f4f4f',
	darkturquoise: '#00ced1',
	darkviolet: '#9400d3',
	deeppink: '#ff1493',
	deepskyblue: '#00bfff',
	dimgray: '#696969',
	dimgrey: '#696969',
	dodgerblue: '#1e90ff',
	firebrick: '#b22222',
	floralwhite: '#fffaf0',
	forestgreen: '#228b22',
	fuchsia: '#ff00ff',
	gainsboro: '#dcdcdc',
	ghostwhite: '#f8f8ff',
	goldenrod: '#daa520',
	gold: '#ffd700',
	gray: '#808080',
	green: '#008000',
	greenyellow: '#adff2f',
	grey: '#808080',
	honeydew: '#f0fff0',
	hotpink: '#ff69b4',
	indianred: '#cd5c5c',
	indigo: '#4b0082',
	ivory: '#fffff0',
	khaki: '#f0e68c',
	lavenderblush: '#fff0f5',
	lavender: '#e6e6fa',
	lawngreen: '#7cfc00',
	lemonchiffon: '#fffacd',
	lightblue: '#add8e6',
	lightcoral: '#f08080',
	lightcyan: '#e0ffff',
	lightgoldenrodyellow: '#fafad2',
	lightgray: '#d3d3d3',
	lightgreen: '#90ee90',
	lightgrey: '#d3d3d3',
	lightpink: '#ffb6c1',
	lightsalmon: '#ffa07a',
	lightseagreen: '#20b2aa',
	lightskyblue: '#87cefa',
	lightslategray: '#778899',
	lightslategrey: '#778899',
	lightsteelblue: '#b0c4de',
	lightyellow: '#ffffe0',
	lime: '#00ff00',
	limegreen: '#32cd32',
	linen: '#faf0e6',
	magenta: '#ff00ff',
	maroon: '#800000',
	mediumaquamarine: '#66cdaa',
	mediumblue: '#0000cd',
	mediumorchid: '#ba55d3',
	mediumpurple: '#9370db',
	mediumseagreen: '#3cb371',
	mediumslateblue: '#7b68ee',
	mediumspringgreen: '#00fa9a',
	mediumturquoise: '#48d1cc',
	mediumvioletred: '#c71585',
	midnightblue: '#191970',
	mintcream: '#f5fffa',
	mistyrose: '#ffe4e1',
	moccasin: '#ffe4b5',
	navajowhite: '#ffdead',
	navy: '#000080',
	oldlace: '#fdf5e6',
	olive: '#808000',
	olivedrab: '#6b8e23',
	orange: '#ffa500',
	orangered: '#ff4500',
	orchid: '#da70d6',
	palegoldenrod: '#eee8aa',
	palegreen: '#98fb98',
	paleturquoise: '#afeeee',
	palevioletred: '#db7093',
	papayawhip: '#ffefd5',
	peachpuff: '#ffdab9',
	peru: '#cd853f',
	pink: '#ffc0cb',
	plum: '#dda0dd',
	powderblue: '#b0e0e6',
	purple: '#800080',
	rebeccapurple: '#663399',
	red: '#ff0000',
	rosybrown: '#bc8f8f',
	royalblue: '#4169e1',
	saddlebrown: '#8b4513',
	salmon: '#fa8072',
	sandybrown: '#f4a460',
	seagreen: '#2e8b57',
	seashell: '#fff5ee',
	sienna: '#a0522d',
	silver: '#c0c0c0',
	skyblue: '#87ceeb',
	slateblue: '#6a5acd',
	slategray: '#708090',
	slategrey: '#708090',
	snow: '#fffafa',
	springgreen: '#00ff7f',
	steelblue: '#4682b4',
	tan: '#d2b48c',
	teal: '#008080',
	thistle: '#d8bfd8',
	tomato: '#ff6347',
	turquoise: '#40e0d0',
	violet: '#ee82ee',
	wheat: '#f5deb3',
	white: '#ffffff',
	whitesmoke: '#f5f5f5',
	yellow: '#ffff00',
	yellowgreen: '#9acd32'
};
