import * as THREE from 'three';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';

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

	toThreeVector(): THREE.Vector3 {
		return new THREE.Vector3(this.x, this.z, this.y);
	}
}
