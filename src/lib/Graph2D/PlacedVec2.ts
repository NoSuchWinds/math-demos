import { FlexVal, G, type FlexibleValue } from '$lib/FlexVal.svelte';
import { Vec2, Vec3 } from '$lib/vec.svelte';
import * as G2D from '.';

class Double {
	private _x: FlexVal<number>;
	private _y: FlexVal<number>;
	get x(): number {
		return this._x.val;
	}
	get y(): number {
		return this._y.val;
	}
	set x(val: number) {
		this._x.val = val;
	}
	set y(val: number) {
		this._y.val = val;
	}

	constructor(x: FlexibleValue<number>, y: FlexibleValue<number>) {
		this._x = new FlexVal(x);
		this._y = new FlexVal(y);
	}

	set(x: number, y: number) {
		this.x = x;
		this.y = y;
	}

	toPointReactive(): G2D.Point {
		return new G2D.Point(
			G(() => this.x),
			G(() => this.y)
		);
	}
}

export class PlacedVec2 {
	pos: Double;
	dir: Double;
	focus: Double;

	constructor(
		posX: FlexibleValue<number>,
		posY: FlexibleValue<number>,
		dirX: FlexibleValue<number>,
		dirY: FlexibleValue<number>
	) {
		this.pos = new Double(posX, posY);
		this.dir = new Double(dirX, dirY);
		this.focus = new Double(
			G(() => this.pos.x + this.dir.x),
			G(() => this.pos.y + this.dir.y)
		);
	}

	norm(): number {
		return Math.sqrt(this.dir.x ** 2 + this.dir.y ** 2);
	}
	theta(): number {
		return Math.atan2(this.dir.y, this.dir.x);
	}

	normedDir(): Vec2 {
		const dirLength = this.norm();
		return new Vec2([this.dir.x / dirLength, this.dir.y / dirLength]);
	}

	lookAt(p: G2D.Point): void;
	lookAt(x: number, y: number): void;
	lookAt(x: G2D.Point | number, y?: number) {
		if (x instanceof G2D.Point) [x, y] = [x.x, x.y];
		const dx = x - this.pos.x;
		const dy = y! - this.pos.y;
		this.dir.set(dx, dy);
	}

	normalize() {
		const norm = this.norm();
		this.dir.x /= norm;
		this.dir.y /= norm;
	}

	toLineLike2D(options: Omit<G2D.LineLikeGraphicProps, 'obj'>): G2D.LineLikeGraphic {
		const opt = Object.assign(options, { obj: this });
		return new G2D.LineLikeGraphic(opt);
	}
}
