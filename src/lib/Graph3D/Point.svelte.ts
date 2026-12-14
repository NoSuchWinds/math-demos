import * as THREE from 'three';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '.';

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
}
