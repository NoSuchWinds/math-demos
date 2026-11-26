import { Color, C, type RGB } from '$lib/Color.svelte';
import { type VisualObject, type Interactable } from './';
import { Graph2DLayer as GraphLayer } from './GraphLayer.svelte';

export type Graph2DConstructorProps = {
	bounds?:
		| {
				xMin: number;
				xMax: number;
				yMin: number;
				yMax: number;
		  }
		| {
				left: number;
				right: number;
				bottom: number;
				top: number;
		  };
	axes?: Partial<{
		show: boolean;
		color: Color;
		width: number;
		showArrows: boolean;
		xLabel: string | null;
		yLabel: string | null;
		layer: number;
	}>;
	gridlines?: Partial<{
		show: boolean;
		showMinor: boolean;
		showNumbers: boolean;
		layer: number;
	}>;
	numLayers?: number;
	defaultLayer?: number;
};

export class Graph2D {
	bounds = $state({
		xMin: -1,
		xMax: 1,
		yMin: -1,
		yMax: 1,
		get left() {
			return this.xMin;
		},
		set left(val: number) {
			this.xMin = val;
		},
		get right() {
			return this.xMax;
		},
		set right(val: number) {
			this.xMax = val;
		},
		get bottom() {
			return this.yMin;
		},
		set bottom(val: number) {
			this.yMin = val;
		},
		get top() {
			return this.yMax;
		},
		set top(val: number) {
			this.yMax = val;
		},
		get width(): number {
			return this.xMax - this.xMin;
		},
		get height(): number {
			return this.yMax - this.yMin;
		}
	});
	widthPx: number = $state(1);
	heightPx: number = $state(1);
	objects: VisualObject[] = $state([]);
	interactables: Interactable[] = $state([]);
	axes: {
		show: boolean;
		color: Color;
		width: number;
		showArrows: boolean;
		xLabel: string | null;
		yLabel: string | null;
		layer: number;
	} = $state({
		show: true,
		color: C({ r: 0, g: 0, b: 0 }),
		width: 2,
		showArrows: true,
		xLabel: 'x',
		yLabel: 'y',
		layer: 0
	});
	gridlines: {
		show: boolean;
		showMinor: boolean;
		showNumbers: boolean;
		layer: number;
	} = $state({
		show: true,
		showMinor: true,
		showNumbers: true,
		layer: 0
	});
	numLayers: number;
	defaultLayer: number;
	layers: GraphLayer[] = [];

	constructor({
		bounds,
		axes,
		gridlines,
		numLayers = 1,
		defaultLayer = 0
	}: Graph2DConstructorProps = {}) {
		Object.assign(this.bounds, bounds);
		Object.assign(this.axes, axes);
		Object.assign(this.gridlines, gridlines);
		this.numLayers = numLayers;
		this.defaultLayer = defaultLayer;
		for (let i = 0; i < this.numLayers; i++) this.layers.push(new GraphLayer(this, i));
	}

	add(objs: VisualObject | VisualObject[], layer: number = this.defaultLayer) {
		if (Math.floor(layer) !== layer)
			throw new Error(
				`Graph.prototype.add: \`layer\` must be an integer (trying to add to layer ${layer})`
			);
		if (layer > this.numLayers - 1)
			throw new Error(
				`Graph.prototype.add: this graph only has ${this.numLayers} layers; cannot add to layer ${layer}`
			);
		if (Array.isArray(objs)) this.objects.push(...objs);
		else this.objects.push(objs);
		this.layers[layer].add(objs);
	}
	addInteractable(...objs: Interactable[]) {
		this.interactables.push(...objs);
	}

	setAllBounds(val: number) {
		this.bounds.xMin = -val;
		this.bounds.yMin = -val;
		this.bounds.xMax = val;
		this.bounds.yMax = val;
	}

	inBoundsCart(x: number, y: number): boolean {
		if (x < this.bounds.left) return false;
		if (x > this.bounds.right) return false;
		if (y < this.bounds.bottom) return false;
		if (y > this.bounds.top) return false;
		return true;
	}

	cartToPxLengthX(lengthX: number): number {
		return (this.widthPx / this.bounds.width) * lengthX;
	}
	cartToPxLengthY(lengthY: number): number {
		return (this.heightPx / this.bounds.height) * lengthY;
	}
	cartToPxX(x: number): number {
		return ((x - this.bounds.left) / this.bounds.width) * this.widthPx;
	}
	cartToPxY(y: number): number {
		return ((y - this.bounds.top) / (this.bounds.bottom - this.bounds.top)) * this.heightPx;
	}
	cartToPx(x: number, y: number): [number, number] {
		return [this.cartToPxX(x), this.cartToPxY(y)];
	}

	pxToCartLengthX(lengthX: number): number {
		return (this.bounds.width / this.widthPx) * lengthX;
	}
	pxToCartLengthY(lengthY: number): number {
		return (this.bounds.height / this.heightPx) * lengthY;
	}
	pxToCartX(x: number): number {
		return this.bounds.left + (x / this.widthPx) * this.bounds.width;
	}
	pxToCartY(y: number): number {
		return this.bounds.top + (y / this.heightPx) * (this.bounds.bottom - this.bounds.top);
	}
	pxToCart(x: number, y: number): [number, number] {
		return [this.pxToCartX(x), this.pxToCartY(y)];
	}
	mouseEventToCart(e: MouseEvent): [number, number] {
		if (!this.layers[0].cvs || !this.layers[0].ctx) throw new Error('No canvas');
		const rect = this.layers[0].cvs.getBoundingClientRect();
		const xPx = e.clientX - rect.left;
		const yPx = e.clientY - rect.top;
		return this.pxToCart(xPx, yPx);
	}
}
