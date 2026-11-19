import { Point } from '$lib/Graph2D';
import { GS, type GetSet } from './FlexVal.svelte';

export class Vec {
	data: number[];
	private _dimension: number;
	get dimension(): number {
		return this._dimension;
	}

	constructor(data: number[]);
	constructor(dimension: number, data: number[]);
	constructor(dimension: number, fillWith: number);
	constructor(a: number[] | number, b?: number[] | number) {
		let dimension: number;
		let data: number[];
		if (Array.isArray(a)) [dimension, data] = [a.length, a];
		else if (Array.isArray(b)) {
			if (b.length !== a)
				throw new Error(
					`Dimension mismatch in Vec constructor: dimension specified as ${a} but passed data of length ${b.length}`
				);
			[dimension, data] = [a, b];
		} else [dimension, data] = [a, Array(a).fill(b!)];
		this._dimension = dimension;
		this.data = $state(data);
	}

	toString(): string {
		return `Vec(${this.dimension}) [${this.data.join(',')}]`;
	}

	get norm(): number {
		return Math.sqrt(this.data.reduce((a, b) => a + b * b, 0));
	}

	static do(fn: (...vars: number[]) => number, vecs: Vec[]): Vec {
		const dimension = vecs[0].dimension;
		for (const v of vecs)
			if (v.dimension !== dimension)
				throw new Error(
					`Vec.do: cannot combine Vec of dimension ${v.dimension} with Vec of dimension ${dimension}`
				);
		const newData: number[] = [];
		for (let i = 0; i < dimension; i++) {
			const inputVars = vecs.map((vec) => vec.data[i]);
			const output = fn(...inputVars);
			newData.push(output);
		}
		return new Vec(dimension, newData);
	}

	static add(...vecs: Vec[]): Vec {
		return Vec.do((...vars) => vars.reduce((a, b) => a + b), vecs);
	}

	plus(...vecs: Vec[]): Vec {
		return Vec.do((...vars) => vars.reduce((a, b) => a + b), [this, ...vecs]);
	}
	minus(vec: Vec): Vec {
		return Vec.do((a, b) => a - b, [this, vec]);
	}
	scaledBy(scale: number): Vec {
		return Vec.do((a) => scale * a, [this]);
	}
	inverse(): Vec {
		return Vec.do((a) => -a, [this]);
	}

	do(fn: (a: number, ...vars: number[]) => number, vecs: Vec[] = []): Vec {
		for (const v of vecs)
			if (v.dimension !== this.dimension)
				throw new Error(
					`Vec.prototype.do: cannot combine Vec of dimension ${v.dimension} with Vec of dimension ${this.dimension}`
				);
		for (let i = 0; i < this.dimension; i++) {
			const inputVars = vecs.map((vec) => vec.data[i]);
			this.data[i] = fn(this.data[i], ...inputVars);
		}
		return this;
	}

	add(...vecs: Vec[]): Vec {
		return this.do((a, ...vars) => [a, ...vars].reduce((a, b) => a + b), vecs);
	}
	subtract(vec: Vec): Vec {
		return this.do((a, b) => a - b, [vec]);
	}
	scaleBy(scale: number): Vec {
		return this.do((a) => scale * a);
	}
	invert(): Vec {
		return this.do((a) => -a);
	}

	static dotProd(a: Vec, b: Vec): number {
		if (a.dimension !== b.dimension)
			throw new Error(
				`Vec.dotProd: cannot multiply Vec of dimension ${b.dimension} with Vec of dimension ${a.dimension}`
			);
		let result = 0;
		for (let i = 0; i < a.dimension; i++) result += a.data[i] * b.data[i];
		return result;
	}
	dotProd(vec: Vec): number {
		return Vec.dotProd(this, vec);
	}

	static cosBetween(a: Vec, b: Vec): number {
		if (a.dimension !== b.dimension)
			throw new Error(
				`Vec.cosBetween: cannot measure cos between Vec of dimension ${b.dimension} with Vec of dimension ${a.dimension}`
			);
		return Vec.dotProd(a, b) / (a.norm * b.norm);
	}
	cosWith(vec: Vec): number {
		return Vec.cosBetween(this, vec);
	}
	static angleBetween(a: Vec, b: Vec): number {
		return Math.acos(Vec.cosBetween(a, b));
	}
	angleWith(vec: Vec): number {
		return Vec.angleBetween(this, vec);
	}

	getSetFull(): GetSet<number[]> {
		return GS(
			() => this.data,
			(val: number[]) => {
				if (val.length !== this.dimension)
					throw new Error(
						`Vec full setter: trying to assign data of dimension ${val.length} to a Vec of dimension ${this.dimension}`
					);
				this.data = val;
			}
		);
	}
	getSetItem(index: number): GetSet<number> {
		if (index >= this.dimension)
			throw new Error(
				`Vec.prototype.getSetItem: cannot produce a get/set pair for index ${index} on a Vec that is only dimension ${this.dimension}`
			);
		return GS(
			() => this.data[index],
			(val: number) => (this.data[index] = val)
		);
	}
}

export class Vec2 extends Vec {
	constructor(x: number, y: number);
	constructor(data: [number, number]);
	constructor(fillWith?: number);
	constructor(data: [number, number] | number = 0, y?: number) {
		if (Array.isArray(data)) super(2, data);
		else if (y === undefined) super(2, data);
		else super(2, [data, y]);
	}

	toString(): string {
		return `Vec2(${this.x}, ${this.y})`;
	}

	get x(): number {
		return this.data[0];
	}
	set x(val: number) {
		this.data[0] = val;
	}
	get y(): number {
		return this.data[1];
	}
	set y(val: number) {
		this.data[1] = val;
	}

	get r(): number {
		return this.norm;
	}
	get theta(): number {
		return Math.atan2(this.y, this.x);
	}

	toPoint(): Point {
		return new Point(this.getSetX(), this.getSetY());
	}
	toPointStatic(): Point {
		return new Point(this.x, this.y);
	}

	getSetX(): GetSet<number> {
		return GS(
			() => this.x,
			(val: number) => (this.x = val)
		);
	}
	getSetY(): GetSet<number> {
		return GS(
			() => this.y,
			(val: number) => (this.y = val)
		);
	}
}

export class Vec3 extends Vec {
	constructor(data: number[]);
	constructor(fillWith?: number);
	constructor(data: number[] | number = 0) {
		if (Array.isArray(data)) super(3, data);
		else super(3, data);
	}

	toString(): string {
		return `Vec3(${this.x}, ${this.y}, ${this.z})`;
	}

	get x(): number {
		return this.data[0];
	}
	get y(): number {
		return this.data[1];
	}
	get z(): number {
		return this.data[2];
	}

	static crossProd(a: Vec3, b: Vec3): Vec3 {
		return new Vec3([a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x]);
	}
	crossProd(vec: Vec3): Vec3 {
		return Vec3.crossProd(this, vec);
	}
}

export const iVec: Vec3 = new Vec3([1, 0, 0]);
export const jVec: Vec3 = new Vec3([0, 1, 0]);
export const kVec: Vec3 = new Vec3([0, 0, 1]);

export function V(data: number[]): Vec;
export function V(dimension: number, data: number[]): Vec;
export function V(dimension: number, fillWith: number): Vec;
export function V(a: number[] | number, b?: number[] | number): Vec {
	if (Array.isArray(a)) return new Vec(a);
	if (Array.isArray(b)) return new Vec(a, b);
	if (b !== undefined) return new Vec(a, b);
	throw new Error('V: invalid arguments');
}

export function V2(x: number, y: number): Vec2;
export function V2(data: [number, number]): Vec2;
export function V2(fillWith?: number): Vec2;
export function V2(data?: [number, number] | number, y?: number): Vec2 {
	if (Array.isArray(data)) return new Vec2(data);
	else if (data !== undefined) {
		if (y !== undefined) return new Vec2(data, y);
		else return new Vec2(data);
	} else return new Vec2();
}

export function V3(data: number[]): Vec3;
export function V3(fillWith?: number): Vec3;
export function V3(data?: number[] | number): Vec3 {
	if (Array.isArray(data)) return new Vec3(data);
	if (data !== undefined) return new Vec3(data);
	return new Vec3();
}
