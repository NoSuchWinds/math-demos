import { Color, C, type RGB } from '$lib/Color.svelte';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import { type VisualObject, type Interactable, Rectangle_Bounds } from './';
import { Graph2DLayer as GraphLayer } from './GraphLayer.svelte';

export type Graph2DConstructorProps = {
	bounds?: Rectangle_Bounds;
	axes?: Partial<{
		show: FlexibleValue<boolean>;
		color: FlexibleValue<Color>;
		width: FlexibleValue<number>;
		showArrows: FlexibleValue<boolean>;
		xLabel: FlexibleValue<string | null>;
		yLabel: FlexibleValue<string | null>;
		layer: FlexibleValue<number>;
	}>;
	gridlines?: Partial<{
		show: FlexibleValue<boolean>;
		showMinor: FlexibleValue<boolean>;
		showNumbers: FlexibleValue<boolean>;
		layer: FlexibleValue<number>;
	}>;
	numLayers?: number;
	defaultLayer?: number;
};

class Axes {
	_show: FlexVal<boolean>;
	_color: FlexVal<Color>;
	_width: FlexVal<number>;
	_showArrows: FlexVal<boolean>;
	_xLabel: FlexVal<string | null>;
	_yLabel: FlexVal<string | null>;
	_layer: FlexVal<number>;
	get show() {
		return this._show.val;
	}
	get color() {
		return this._color.val;
	}
	get width() {
		return this._width.val;
	}
	get showArrows() {
		return this._showArrows.val;
	}
	get xLabel() {
		return this._xLabel.val;
	}
	get yLabel() {
		return this._yLabel.val;
	}
	get layer() {
		return this._layer.val;
	}
	set show(val: boolean) {
		this._show.val = val;
	}
	set color(val: Color) {
		this._color.val = val;
	}
	set width(val: number) {
		this._width.val = val;
	}
	set showArrows(val: boolean) {
		this._showArrows.val = val;
	}
	set xLabel(val: string | null) {
		this._xLabel.val = val;
	}
	set yLabel(val: string | null) {
		this._yLabel.val = val;
	}
	set layer(val: number) {
		this._layer.val = val;
	}

	constructor(
		opt?: Partial<{
			show: FlexibleValue<boolean>;
			color: FlexibleValue<Color>;
			width: FlexibleValue<number>;
			showArrows: FlexibleValue<boolean>;
			xLabel: FlexibleValue<string | null>;
			yLabel: FlexibleValue<string | null>;
			layer: FlexibleValue<number>;
		}>
	) {
		const show = opt?.show ?? true;
		const color = opt?.color ?? C(0, 0, 0);
		const width = opt?.width ?? 2;
		const showArrows = opt?.showArrows ?? true;
		const xLabel = opt?.xLabel !== undefined ? opt?.xLabel : 'x';
		const yLabel = opt?.yLabel !== undefined ? opt?.yLabel : 'y';
		const layer = opt?.layer ?? 0;
		this._show = new FlexVal(show);
		this._color = new FlexVal(color);
		this._width = new FlexVal(width);
		this._showArrows = new FlexVal(showArrows);
		this._xLabel = new FlexVal(xLabel);
		this._yLabel = new FlexVal(yLabel);
		this._layer = new FlexVal(layer);
	}
}

class Gridlines {
	_show: FlexVal<boolean>;
	_showMinor: FlexVal<boolean>;
	_showNumbers: FlexVal<boolean>;
	_layer: FlexVal<number>;
	get show() {
		return this._show.val;
	}
	get showMinor() {
		return this._showMinor.val;
	}
	get showNumbers() {
		return this._showNumbers.val;
	}
	get layer() {
		return this._layer.val;
	}
	set show(val: boolean) {
		this._show.val = val;
	}
	set showMinor(val: boolean) {
		this._showMinor.val = val;
	}
	set showNumbers(val: boolean) {
		this._showNumbers.val = val;
	}
	set layer(val: number) {
		this._layer.val = val;
	}

	constructor(
		opt?: Partial<{
			show: FlexibleValue<boolean>;
			showMinor: FlexibleValue<boolean>;
			showNumbers: FlexibleValue<boolean>;
			layer: FlexibleValue<number>;
		}>
	) {
		const show = opt?.show ?? true;
		const showMinor = opt?.showMinor ?? true;
		const showNumbers = opt?.showNumbers ?? true;
		const layer = opt?.layer ?? 0;
		this._show = new FlexVal(show);
		this._showMinor = new FlexVal(showMinor);
		this._showNumbers = new FlexVal(showNumbers);
		this._layer = new FlexVal(layer);
	}
}

export class Graph2D {
	bounds: Rectangle_Bounds;
	widthPx: number = $state(1);
	heightPx: number = $state(1);
	objects: VisualObject[] = $state([]);
	interactables: Interactable[] = $state([]);
	axes: Axes;
	gridlines: Gridlines;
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
		if (bounds) this.bounds = bounds;
		else this.bounds = new Rectangle_Bounds(-1, 1, -1, 1);
		this.axes = new Axes(axes);
		this.gridlines = new Gridlines(gridlines);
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
