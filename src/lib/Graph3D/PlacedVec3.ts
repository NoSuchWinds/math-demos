import { FlexVal, G, type FlexibleValue } from '$lib/FlexVal.svelte';
import { Vec3 } from '$lib/vec.svelte';
import * as G3D from '.';
import * as THREE from 'three';

export type PlacedVec3 = PlacedVec3_Cartesian | PlacedVec3_Spherical;

class Triplet {
	private _x: FlexVal<number>;
	private _y: FlexVal<number>;
	private _z: FlexVal<number>;
	get x(): number {
		return this._x.val;
	}
	get y(): number {
		return this._y.val;
	}
	get z(): number {
		return this._z.val;
	}
	set x(val: number) {
		this._x.val = val;
	}
	set y(val: number) {
		this._y.val = val;
	}
	set z(val: number) {
		this._z.val = val;
	}

	constructor(x: FlexibleValue<number>, y: FlexibleValue<number>, z: FlexibleValue<number>) {
		this._x = new FlexVal(x);
		this._y = new FlexVal(y);
		this._z = new FlexVal(z);
	}

	set(x: number, y: number, z: number) {
		this.x = x;
		this.y = y;
		this.z = z;
	}

	toThreeVector(zScale: (val: number) => number = (v) => v): THREE.Vector3 {
		return new THREE.Vector3(this.x, zScale(this.z), -this.y);
	}

	toPointReactive(): G3D.Point {
		return new G3D.Point(
			G(() => this.x),
			G(() => this.y),
			G(() => this.z)
		);
	}

	toPoint(): G3D.Point {
		return new G3D.Point(this.x, this.y, this.z);
	}

	hasNaN(): boolean {
		return isNaN(this.x) || isNaN(this.y) || isNaN(this.z);
	}
}

export class PlacedVec3_Cartesian {
	pos: Triplet;
	dir: Triplet;
	focus: Triplet;

	constructor(
		posX: FlexibleValue<number>,
		posY: FlexibleValue<number>,
		posZ: FlexibleValue<number>,
		dirX: FlexibleValue<number>,
		dirY: FlexibleValue<number>,
		dirZ: FlexibleValue<number>
	) {
		this.pos = new Triplet(posX, posY, posZ);
		this.dir = new Triplet(dirX, dirY, dirZ);
		this.focus = new Triplet(
			G(() => this.pos.x + this.dir.x),
			G(() => this.pos.y + this.dir.y),
			G(() => this.pos.z + this.dir.z)
		);
	}

	norm(): number {
		return Math.sqrt(this.dir.x ** 2 + this.dir.y ** 2 + this.dir.z ** 2);
	}

	normedDir(): Vec3 {
		const dirLength = this.norm();
		return new Vec3([this.dir.x / dirLength, this.dir.y / dirLength, this.dir.z / dirLength]);
	}

	lookAt(p: G3D.Point): void;
	lookAt(x: number, y: number, z: number): void;
	lookAt(x: G3D.Point | number, y?: number, z?: number) {
		if (x instanceof G3D.Point) [x, y, z] = [x.x, x.y, x.z];
		const dx = x - this.pos.x;
		const dy = y! - this.pos.y;
		const dz = z! - this.pos.z;
		this.dir.set(dx, dy, dz);
	}

	normalize() {
		const norm = this.norm();
		this.dir.x /= norm;
		this.dir.y /= norm;
		this.dir.z /= norm;
	}

	toLineLike3D(options: Omit<G3D.LineLikeGraphicProps, 'obj'>): G3D.LineLikeGraphic {
		const opt = Object.assign(options, { obj: this });
		return new G3D.LineLikeGraphic(opt);
	}
}

class Spherical {
	private _phi: FlexVal<number>;
	private _theta: FlexVal<number>;
	private _r: FlexVal<number>;
	get phi(): number {
		return this._phi.val;
	}
	get theta(): number {
		return this._theta.val;
	}
	get r(): number {
		return this._r.val;
	}
	set phi(val: number) {
		this._phi.val = val;
	}
	set theta(val: number) {
		this._theta.val = val;
	}
	set r(val: number) {
		this._r.val = val;
	}

	constructor(phi: FlexibleValue<number>, theta: FlexibleValue<number>, r: FlexibleValue<number>) {
		this._phi = new FlexVal(phi);
		this._theta = new FlexVal(theta);
		this._r = new FlexVal(r);
	}

	get x(): number {
		return this.r * Math.cos(this.phi) * Math.sin(this.theta);
	}
	get y(): number {
		return this.r * Math.sin(this.phi) * Math.sin(this.theta);
	}
	get z(): number {
		return this.r * Math.cos(this.theta);
	}

	set(phi: number, theta: number, r: number) {
		this.phi = phi;
		this.theta = theta;
		this.r = r;
	}

	toThreeVector(zScale: (val: number) => number = (v) => v): THREE.Vector3 {
		return new THREE.Vector3(this.x, zScale(this.z), -this.y);
	}

	toPointReactive(): G3D.Point {
		return new G3D.Point(
			G(() => this.x),
			G(() => this.y),
			G(() => this.z)
		);
	}

	hasNaN(): boolean {
		return isNaN(this.phi) || isNaN(this.theta) || isNaN(this.r);
	}
}

export class PlacedVec3_Spherical {
	pos: Triplet;
	dir: Spherical;
	focus: Triplet;

	constructor(
		posX: FlexibleValue<number>,
		posY: FlexibleValue<number>,
		posZ: FlexibleValue<number>,
		phi: FlexibleValue<number>,
		theta: FlexibleValue<number>,
		r: FlexibleValue<number>
	) {
		this.pos = new Triplet(posX, posY, posZ);
		this.dir = new Spherical(phi, theta, r);
		this.focus = new Triplet(
			G(() => this.pos.x + this.dir.x),
			G(() => this.pos.y + this.dir.y),
			G(() => this.pos.z + this.dir.z)
		);
	}

	norm(): number {
		return this.dir.r;
	}

	normedDir(): Vec3 {
		const dirLength = this.norm();
		return new Vec3([this.dir.x / dirLength, this.dir.y / dirLength, this.dir.z / dirLength]);
	}

	lookAt(p: G3D.Point): void;
	lookAt(x: number, y: number, z: number): void;
	lookAt(x: G3D.Point | number, y?: number, z?: number) {
		if (x instanceof G3D.Point) [x, y, z] = [x.x, x.y, x.z];
		const dx = x - this.pos.x;
		const dy = y! - this.pos.y;
		const dz = z! - this.pos.z;
		const r = Math.sqrt(dx ** 2 + dy ** 2 + dz ** 2);
		const phi = Math.atan2(dy, dx);
		const theta = Math.acos(dz / r);
		this.dir.set(phi, theta, r);
	}

	normalize() {
		this.dir.r = 1;
	}

	toLineLike3D(options: Omit<G3D.LineLikeGraphicProps, 'obj'>): G3D.LineLikeGraphic {
		const opt = Object.assign(options, { obj: this });
		return new G3D.LineLikeGraphic(opt);
	}
}
