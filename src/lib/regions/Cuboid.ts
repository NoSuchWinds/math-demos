import { type GetSet, type FlexibleValue, FlexVal } from '$lib/FlexVal.svelte';
import * as G3D from '../Graph3D';

export type Cuboid = Cuboid_Dimensions | Cuboid_Bounds;

export class Cuboid_Dimensions {
	private _x: FlexVal<number>;
	private _y: FlexVal<number>;
	private _z: FlexVal<number>;
	private _width: FlexVal<number>;
	private _depth: FlexVal<number>;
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
	get z(): number {
		return this._z.val;
	}
	set z(val: number) {
		this._z.val = val;
	}
	get width(): number {
		return this._width.val;
	}
	set width(val: number) {
		this._width.val = val;
	}
	get depth(): number {
		return this._depth.val;
	}
	set depth(val: number) {
		this._depth.val = val;
	}
	get height(): number {
		return this._height.val;
	}
	set height(val: number) {
		this._height.val = val;
	}

	constructor(
		x: FlexibleValue<number>,
		y: FlexibleValue<number>,
		z: FlexibleValue<number>,
		width: FlexibleValue<number>,
		depth: FlexibleValue<number>,
		height: FlexibleValue<number>
	) {
		this._x = new FlexVal(x);
		this._y = new FlexVal(y);
		this._z = new FlexVal(z);
		this._width = new FlexVal(width);
		this._depth = new FlexVal(depth);
		this._height = new FlexVal(height);
	}

	get x1(): number {
		return this.x;
	}
	get y1(): number {
		return this.y;
	}
	get z1(): number {
		return this.z;
	}
	get x2(): number {
		return this.x + this.width;
	}
	get y2(): number {
		return this.y + this.depth;
	}
	get z2(): number {
		return this.z + this.height;
	}

	get xMin(): number {
		return Math.min(this.x1, this.x2);
	}
	get yMin(): number {
		return Math.min(this.y1, this.y2);
	}
	get zMin(): number {
		return Math.min(this.z1, this.z2);
	}
	get xMax(): number {
		return Math.max(this.x1, this.x2);
	}
	get yMax(): number {
		return Math.max(this.y1, this.y2);
	}
	get zMax(): number {
		return Math.max(this.z1, this.z2);
	}

	get center(): G3D.Point {
		return new G3D.Point(
			this.xMin + this.width / 2,
			this.yMin + this.depth / 2,
			this.zMin + this.height / 2
		);
	}

	toSurfaceLike3D(options: Omit<G3D.SurfaceLikeGraphicProps, 'obj'> = {}): G3D.SurfaceLikeGraphic {
		const opt: G3D.SurfaceLikeGraphicProps = Object.assign(options, { obj: this });
		return new G3D.SurfaceLikeGraphic(opt);
	}

	isInside(point: G3D.Point): boolean {
		return (
			point.x >= this.xMin &&
			point.x <= this.xMax &&
			point.y >= this.yMin &&
			point.y <= this.yMax &&
			point.z >= this.zMin &&
			point.z <= this.zMax
		);
	}
}

export class Cuboid_Bounds {
	private _x1: FlexVal<number>;
	private _y1: FlexVal<number>;
	private _z1: FlexVal<number>;
	private _x2: FlexVal<number>;
	private _y2: FlexVal<number>;
	private _z2: FlexVal<number>;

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
	get z1(): number {
		return this._z1.val;
	}
	set z1(val: number) {
		this._z1.val = val;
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
	get z2(): number {
		return this._z2.val;
	}
	set z2(val: number) {
		this._z2.val = val;
	}

	constructor(
		x1: FlexibleValue<number>,
		y1: FlexibleValue<number>,
		z1: FlexibleValue<number>,
		x2: FlexibleValue<number>,
		y2: FlexibleValue<number>,
		z2: FlexibleValue<number>
	) {
		this._x1 = new FlexVal(x1);
		this._y1 = new FlexVal(y1);
		this._z1 = new FlexVal(z1);
		this._x2 = new FlexVal(x2);
		this._y2 = new FlexVal(y2);
		this._z2 = new FlexVal(z2);
	}

	get x(): number {
		return this.x1;
	}
	get y(): number {
		return this.y1;
	}
	get z(): number {
		return this.z1;
	}
	get width(): number {
		return this.x2 - this.x1;
	}
	get depth(): number {
		return this.y2 - this.y1;
	}
	get height(): number {
		return this.z2 - this.z1;
	}

	get xMin(): number {
		return Math.min(this.x1, this.x2);
	}
	get yMin(): number {
		return Math.min(this.y1, this.y2);
	}
	get zMin(): number {
		return Math.min(this.z1, this.z2);
	}
	get xMax(): number {
		return Math.max(this.x1, this.x2);
	}
	get yMax(): number {
		return Math.max(this.y1, this.y2);
	}
	get zMax(): number {
		return Math.max(this.z1, this.z2);
	}

	get center(): G3D.Point {
		return new G3D.Point(
			this.xMin + this.width / 2,
			this.yMin + this.depth / 2,
			this.zMin + this.height / 2
		);
	}

	toSurfaceLike3D(options: Omit<G3D.SurfaceLikeGraphicProps, 'obj'> = {}): G3D.SurfaceLikeGraphic {
		const opt: G3D.SurfaceLikeGraphicProps = Object.assign(options, { obj: this });
		return new G3D.SurfaceLikeGraphic(opt);
	}

	isInside(point: G3D.Point): boolean {
		return (
			point.x >= this.xMin &&
			point.x <= this.xMax &&
			point.y >= this.yMin &&
			point.y <= this.yMax &&
			point.z >= this.zMin &&
			point.z <= this.zMax
		);
	}
}
