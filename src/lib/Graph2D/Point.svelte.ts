import { PointLikeGraphic, type PointLikeGraphicProps } from '.';
import { type FlexibleValue, FlexVal, type GetSet, GS, gsValue } from '$lib/FlexVal.svelte';

export class Point {
	private _x: FlexVal<number>;
	private _y: FlexVal<number>;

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

	constructor(x: FlexibleValue<number>, y: FlexibleValue<number>) {
		this._x = new FlexVal(x);
		this._y = new FlexVal(y);
	}

	toGraphic(options: Omit<PointLikeGraphicProps, 'obj'> = {}): PointLikeGraphic {
		const opt: PointLikeGraphicProps = Object.assign(options, { obj: this });
		return new PointLikeGraphic(opt);
	}

	xGetSet(): GetSet<number> {
		return GS(
			() => this.x,
			(val: number) => (this.x = val)
		);
	}
	yGetSet(): GetSet<number> {
		return GS(
			() => this.y,
			(val: number) => (this.y = val)
		);
	}

	distanceTo(point: Point): number {
		const dx = this.x - point.x;
		const dy = this.y - point.y;
		return Math.sqrt(dx ** 2 + dy ** 2);
	}
}
