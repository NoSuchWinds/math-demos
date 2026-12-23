import * as THREE from 'three';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '.';
import { approx } from '$lib/utils';

export class Point {
	private _x: FlexVal<number>;
	private _y: FlexVal<number>;
	private _z: FlexVal<number>;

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

	constructor(x: FlexibleValue<number>, y: FlexibleValue<number>, z: FlexibleValue<number>) {
		this._x = new FlexVal(x);
		this._y = new FlexVal(y);
		this._z = new FlexVal(z);
	}

	toString(): string {
		return `P3(${approx(this.x, 2)},${approx(this.y, 2)},${approx(this.z, 2)})`;
	}

	toThreeVector(zScale: (val: number) => number = (v) => v): THREE.Vector3 {
		return new THREE.Vector3(this.x, zScale(this.z), -this.y);
	}

	toPointLike3D(options: Omit<G3D.PointLikeGraphicProps, 'obj'> = {}): G3D.PointLikeGraphic {
		const opt = Object.assign(options, { obj: this });
		return new G3D.PointLikeGraphic(opt);
	}

	hasNaN(): boolean {
		return isNaN(this.x) || isNaN(this.y) || isNaN(this.z);
	}

	distanceTo(point: Point): number {
		const dx = this.x - point.x;
		const dy = this.y - point.y;
		const dz = this.z - point.z;
		return Math.sqrt(dx ** 2 + dy ** 2 + dz ** 2);
	}
}
