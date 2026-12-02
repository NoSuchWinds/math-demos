import { Equation1_2 } from '$lib/Equation1_2';
import { type GetSet, type FlexibleValue, FlexVal } from '$lib/FlexVal.svelte';
import * as G2D from '$lib/Graph2D';

export type Rectangle = Rectangle_Dimensions | Rectangle_Bounds;

export class Rectangle_Dimensions {
	private _x: FlexVal<number>;
	private _y: FlexVal<number>;
	private _width: FlexVal<number>;
	private _height: FlexVal<number>;

	get x(): number {
		return this._x.val;
	}
	set x(val: number) {
		this._x.val = val;
	}
	get y(): number {
		return this._y.val;
	}
	set y(val: number) {
		this._y.val = val;
	}
	get width(): number {
		return this._width.val;
	}
	set width(val: number) {
		if (val < 0) val = 0;
		this._width.val = val;
	}
	get height(): number {
		return this._height.val;
	}
	set height(val: number) {
		if (val < 0) val = 0;
		this._height.val = val;
	}

	constructor(
		x: FlexibleValue<number>,
		y: FlexibleValue<number>,
		width: FlexibleValue<number>,
		height: FlexibleValue<number>
	) {
		this._x = new FlexVal(x);
		this._y = new FlexVal(y);
		this._width = new FlexVal(width);
		this._height = new FlexVal(height);
	}

	get left(): number {
		if (this.width >= 0) return this.x;
		else return this.x + this.width;
	}
	get right(): number {
		if (this.width <= 0) return this.x;
		else return this.x + this.width;
	}
	get bottom(): number {
		if (this.height >= 0) return this.y;
		else return this.y + this.height;
	}
	get top(): number {
		if (this.height <= 0) return this.y;
		else return this.y + this.height;
	}

	get xMin(): number {
		return this.left;
	}
	get xMax(): number {
		return this.right;
	}
	get yMin(): number {
		return this.bottom;
	}
	get yMax(): number {
		return this.top;
	}

	xGetSet(): GetSet<number> {
		return this._x.getSet();
	}
	yGetSet(): GetSet<number> {
		return this._y.getSet();
	}
	widthGetSet(): GetSet<number> {
		return this._width.getSet();
	}
	heightGetSet(): GetSet<number> {
		return this._height.getSet();
	}

	toAreaLike2D(options: Omit<G2D.AreaLikeGraphicProps, 'obj'> = {}): G2D.AreaLikeGraphic {
		const opt: G2D.AreaLikeGraphicProps = Object.assign(options, { obj: this });
		return new G2D.AreaLikeGraphic(opt);
	}
	toLineLike2D(options: Omit<G2D.LineLikeGraphicProps, 'obj'> = {}): G2D.LineLikeGraphic {
		const opt: G2D.LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new G2D.LineLikeGraphic(opt);
	}

	toParametric(): [Equation1_2, Equation1_2, Equation1_2, Equation1_2] {
		return [
			new Equation1_2((t: number) => [this.left, this.bottom + this.height * t]),
			new Equation1_2((t: number) => [this.right, this.top - this.height * t]),
			new Equation1_2((t: number) => [this.left + this.width * t, this.top]),
			new Equation1_2((t: number) => [this.right - this.width * t, this.bottom])
		];
	}
}

export class Rectangle_Bounds {
	private _left: FlexVal<number>;
	private _right: FlexVal<number>;
	private _bottom: FlexVal<number>;
	private _top: FlexVal<number>;

	get left(): number {
		return this._left.val;
	}
	set left(val: number) {
		if (val > this.right) val = this.right;
		this._left.val = val;
	}
	get right(): number {
		return this._right.val;
	}
	set right(val: number) {
		if (val < this.left) val = this.left;
		this._right.val = val;
	}
	get bottom(): number {
		return this._bottom.val;
	}
	set bottom(val: number) {
		if (val > this.top) val = this.top;
		this._bottom.val = val;
	}
	get top(): number {
		return this._top.val;
	}
	set top(val: number) {
		if (val < this.bottom) val = this.bottom;
		this._top.val = val;
	}

	constructor(
		left: FlexibleValue<number>,
		right: FlexibleValue<number>,
		bottom: FlexibleValue<number>,
		top: FlexibleValue<number>
	) {
		this._left = new FlexVal(left);
		this._right = new FlexVal(right);
		this._bottom = new FlexVal(bottom);
		this._top = new FlexVal(top);
	}

	get x(): number {
		return this.left;
	}
	get y(): number {
		return this.bottom;
	}
	get width(): number {
		return this.right - this.left;
	}
	get height(): number {
		return this.top - this.bottom;
	}

	get xMin(): number {
		return this.left;
	}
	get xMax(): number {
		return this.right;
	}
	get yMin(): number {
		return this.bottom;
	}
	get yMax(): number {
		return this.top;
	}
	set xMin(val: number) {
		this.left = val;
	}
	set xMax(val: number) {
		this.right = val;
	}
	set yMin(val: number) {
		this.bottom = val;
	}
	set yMax(val: number) {
		this.top = val;
	}

	get center(): G2D.Point {
		return new G2D.Point(this.xMin + this.width / 2, this.yMin + this.height / 2);
	}

	leftGetSet(): GetSet<number> {
		return this._left.getSet();
	}
	bottomGetSet(): GetSet<number> {
		return this._bottom.getSet();
	}
	rightGetSet(): GetSet<number> {
		return this._right.getSet();
	}
	topGetSet(): GetSet<number> {
		return this._top.getSet();
	}

	toAreaLike2D(options: Omit<G2D.AreaLikeGraphicProps, 'obj'> = {}): G2D.AreaLikeGraphic {
		const opt: G2D.AreaLikeGraphicProps = Object.assign(options, { obj: this });
		return new G2D.AreaLikeGraphic(opt);
	}
	toLineLike2D(options: Omit<G2D.LineLikeGraphicProps, 'obj'> = {}): G2D.LineLikeGraphic {
		const opt: G2D.LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new G2D.LineLikeGraphic(opt);
	}

	toParametric(): Equation1_2[] {
		return [
			new Equation1_2((t: number) => [this.left, this.bottom + this.height * t]),
			new Equation1_2((t: number) => [this.right, this.top - this.height * t]),
			new Equation1_2((t: number) => [this.left + this.width * t, this.top]),
			new Equation1_2((t: number) => [this.right - this.width * t, this.bottom])
		];
	}
}
