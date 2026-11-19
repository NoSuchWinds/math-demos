import { Equation1_2 } from '$lib/Equation1_2';
import { FlexVal, type FlexibleValue } from '$lib/FlexVal.svelte';
import {
	AreaLikeGraphic,
	LineLikeGraphic,
	type AreaLikeGraphicProps,
	type LineLikeGraphicProps
} from '$lib/Graph2D';

export class Circle {
	private _x: FlexVal<number>;
	private _y: FlexVal<number>;
	private _radius: FlexVal<number>;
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
	get radius(): number {
		return this._radius.val;
	}
	set radius(val: number) {
		if (val < 0) val = 0;
		this._radius.val = val;
	}

	constructor(x: FlexibleValue<number>, y: FlexibleValue<number>, radius: FlexibleValue<number>) {
		this._x = new FlexVal(x);
		this._y = new FlexVal(y);
		this._radius = new FlexVal(radius);
	}

	toParametric(): Equation1_2 {
		return new Equation1_2((t: number) => [
			this.radius * Math.cos(2 * Math.PI * t) + this.x,
			this.radius * Math.sin(2 * Math.PI * t) + this.y
		]);
	}

	toLineLike2D(options: Omit<LineLikeGraphicProps, 'obj'> = {}): LineLikeGraphic {
		const opt: LineLikeGraphicProps = Object.assign(options, { obj: this });
		return new LineLikeGraphic(opt);
	}
	toAreaLike2D(options: Omit<AreaLikeGraphicProps, 'obj'> = {}): AreaLikeGraphic {
		const opt: AreaLikeGraphicProps = Object.assign(options, { obj: this });
		return new AreaLikeGraphic(opt);
	}
}
