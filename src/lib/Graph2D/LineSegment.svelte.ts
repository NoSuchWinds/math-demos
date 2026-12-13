import { type FlexibleValue, FlexVal, type GetSet, gsValue } from '$lib/FlexVal.svelte';
import { type Vec2, V2 } from '$lib/vec.svelte';
import * as G2D from '.';

export type LineSegment = LineSegmentPoints | LineSegmentValues;

export class LineSegmentPoints {
	private _p1: FlexVal<G2D.Point>;
	private _p2: FlexVal<G2D.Point>;

	get p1(): G2D.Point {
		return this._p1.val;
	}
	set p1(val: G2D.Point) {
		this._p1.val = val;
	}
	get p2(): G2D.Point {
		return this._p2.val;
	}
	set p2(val: G2D.Point) {
		this._p2.val = val;
	}

	constructor(p1: FlexibleValue<G2D.Point>, p2: FlexibleValue<G2D.Point>) {
		this._p1 = new FlexVal(p1);
		this._p2 = new FlexVal(p2);
	}

	get x1(): number {
		return this.p1.x;
	}
	get y1(): number {
		return this.p1.y;
	}
	get x2(): number {
		return this.p2.x;
	}
	get y2(): number {
		return this.p2.y;
	}

	get dx(): number {
		return this.p2.x - this.p1.x;
	}
	get dy(): number {
		return this.p2.y - this.p1.y;
	}
	get length(): number {
		const dx = this.dx;
		const dy = this.dy;
		return Math.sqrt(dx * dx + dy * dy);
	}

	toVec2(): Vec2 {
		return V2(this.dx, this.dy);
	}

	toLineLike2D(options: Omit<G2D.LineLikeGraphicProps, 'obj'> = {}): G2D.LineLikeGraphic {
		const opt = Object.assign(options, { obj: this });
		return new G2D.LineLikeGraphic(opt);
	}
}

export class LineSegmentValues {
	private _x1: FlexVal<number>;
	private _y1: FlexVal<number>;
	private _x2: FlexVal<number>;
	private _y2: FlexVal<number>;

	get x1(): number {
		return this._x1.val;
	}
	set x1(val: number) {
		this._x1.val = val;
	}
	get y1(): number {
		return this._y1.val;
	}
	set y1(val: number) {
		this._y1.val = val;
	}
	get x2(): number {
		return this._x2.val;
	}
	set x2(val: number) {
		this._x2.val = val;
	}
	get y2(): number {
		return this._y2.val;
	}
	set y2(val: number) {
		this._y2.val = val;
	}

	constructor(
		x1: FlexibleValue<number>,
		y1: FlexibleValue<number>,
		x2: FlexibleValue<number>,
		y2: FlexibleValue<number>
	) {
		this._x1 = new FlexVal(x1);
		this._y1 = new FlexVal(y1);
		this._x2 = new FlexVal(x2);
		this._y2 = new FlexVal(y2);
	}

	get p1(): G2D.Point {
		return new G2D.Point(this.x1, this.y1);
	}
	get p2(): G2D.Point {
		return new G2D.Point(this.x2, this.y2);
	}

	get dx(): number {
		return this.x2 - this.x1;
	}
	get dy(): number {
		return this.y2 - this.y1;
	}
	get length(): number {
		const dx = this.dx;
		const dy = this.dy;
		return Math.sqrt(dx * dx + dy * dy);
	}

	toVec2(): Vec2 {
		return V2(this.dx, this.dy);
	}

	toLineLike2D(options: Omit<G2D.LineLikeGraphicProps, 'obj'> = {}): G2D.LineLikeGraphic {
		const opt = Object.assign(options, { obj: this });
		return new G2D.LineLikeGraphic(opt);
	}
}
