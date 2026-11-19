import { Color } from './Color.svelte';
import { DraggablePoint, LineLikeGraphic } from '$lib/Graph2D';
import { Vec, Vec2 } from './vec.svelte';
import { GetSet, Getter, FlexVal, type FlexibleValue } from './FlexVal.svelte';

type VarType = 'scalar' | 'vector';

export type Var = NumberVar | VecVar | Vec2Var;

class BaseVar<T> {
	type: string;
	private _n: FlexVal<T>;
	name: string;
	color: Color;
	get n(): T {
		return this._n.val;
	}
	set n(val: T) {
		this._n.val = val;
	}

	constructor({
		type,
		n,
		name,
		color
	}: {
		type: string;
		n: FlexibleValue<T>;
		name: string;
		color: Color;
	}) {
		this.type = $state(type);
		this._n = new FlexVal(n);
		this.name = $state(name);
		this.color = $state(color);
	}

	get nGetter(): Getter<T> {
		return new Getter(() => this.n);
	}
	get nGetSet(): GetSet<T> {
		return new GetSet(
			() => this.n,
			(val: T) => (this.n = val)
		);
	}
}

export class NumberVar extends BaseVar<number> {
	declare type: 'number';
	constructor({ n, name, color }: { n: FlexibleValue<number>; name: string; color: Color }) {
		super({ type: 'number', n, name, color });
	}
}

export class VecVar extends BaseVar<Vec> {
	declare type: 'Vec';
	constructor({ n, name, color }: { n: FlexibleValue<Vec>; name: string; color: Color }) {
		super({ type: 'Vec', n, name, color });
	}
}

export class Vec2Var extends BaseVar<Vec2> {
	declare type: 'Vec2';
	constructor({ n, name, color }: { n: FlexibleValue<Vec2>; name: string; color: Color }) {
		super({ type: 'Vec2', n, name, color });
	}

	toGraph2DObject(): LineLikeGraphic {
		return new LineLikeGraphic({ obj: this.n, color: this.color });
	}
	toDraggablePoint(): DraggablePoint {
		return new DraggablePoint({ obj: this.n.toPoint(), color: this.color });
	}
}
