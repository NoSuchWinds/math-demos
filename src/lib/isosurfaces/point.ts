export type Dim = 2 | 3;

export type Point<D extends Dim = Dim> = D extends 2 ? Point2 : Point2;

export type Func = (p: Point) => number;

export class Point2 {
	x: number;
	y: number;

	constructor(x: number, y: number) {
		this.x = x;
		this.y = y;
	}

	static add(...points: Point2[]): Point2 {
		let [x, y] = [0, 0];
		points.forEach((point) => {
			x += point.x;
			y += point.y;
		});
		return new Point2(x, y);
	}
	plus(p: Point2): Point2 {
		return new Point2(this.x + p.x, this.y + p.y);
	}
	minus(p: Point2): Point2 {
		return new Point2(this.x - p.x, this.y - p.y);
	}
	times(scale: number): Point2 {
		return new Point2(this.x * scale, this.y * scale);
	}
	abs(): Point2 {
		return new Point2(Math.abs(this.x), Math.abs(this.y));
	}

	toString(): string {
		return `[${this.x},${this.y}]`;
	}
}

export class Point3 {
	x: number;
	y: number;
	z: number;

	constructor(x: number, y: number, z: number) {
		this.x = x;
		this.y = y;
		this.z = z;
	}

	plus(p: Point3): Point3 {
		return new Point3(this.x + p.x, this.y + p.y, this.z + p.z);
	}
	minus(p: Point3): Point3 {
		return new Point3(this.x - p.x, this.y - p.y, this.z - p.z);
	}
	times(scale: number): Point3 {
		return new Point3(this.x * scale, this.y * scale, this.z * scale);
	}
	abs(): Point3 {
		return new Point3(Math.abs(this.x), Math.abs(this.y), Math.abs(this.z));
	}

	toString(): string {
		return `[${this.x},${this.y},${this.z}]`;
	}
}

// export function addPoints<D extends Dim>(
// 	...points: D extends 2 ? Point2[] : Point3[]
// ): D extends 2 ? Point2 : Point3 {
// 	if (points.length === 0) throw new Error('addPoints: 0 points passed');
// 	if (points[0] instanceof Point2) {
// 		let [x, y] = [0, 0];
// 		for (const point of points) {
// 			x += point.x;
// 			y += point.y;
// 		}
// 		return new Point2(x, y);
// 	}
// }

export class ValuedPoint {
	pos: Point;
	val: number;

	constructor(pos: Point, val: number) {
		this.pos = pos;
		this.val = val;
	}

	calc(fn: Func): ValuedPoint {
		this.val = fn(this.pos);
		return this;
	}

	toString(): string {
		return `(${this.pos.x},${this.pos.y}; ${this.val})`;
	}

	static midPoint(p1: ValuedPoint, p2: ValuedPoint, fn: Func): ValuedPoint {
		const mid = p1.pos.plus(p2.pos).times(0.5);
		return new ValuedPoint(mid, fn(mid));
	}

	static intersectZero(p1: ValuedPoint, p2: ValuedPoint, fn: Func): ValuedPoint {
		// Find the point on line p1--p2 with value 0
		const denom = p1.val - p2.val;
		const k1 = -p2.val / denom;
		const k2 = p1.val / denom;
		const pt = Point2.add(p1.pos.times(k1), p2.pos.times(k2));
		return new ValuedPoint(pt, fn(pt));
	}
}

export function binarySearchZero(
	p1: ValuedPoint,
	p2: ValuedPoint,
	fn: Func,
	tolerance: [number, number]
): [ValuedPoint, boolean] {
	// Returns a pair `(point, isZero: boolean)`
	// Use isZero to make sure it's not an asymptote like at x=0 in f(x,y) = 1/(xy) - 1

	const error = p2.pos.minus(p1.pos).abs();
	if (error.x < tolerance[0] && error.y < tolerance[1]) {
		// Binary search stop condition: too small to matter
		const pt = ValuedPoint.intersectZero(p1, p2, fn);
		const isZero: boolean =
			pt.val === 0 ||
			(Math.sign(pt.val - p1.val) === Math.sign(p2.val - pt.val) &&
				// Just want to prevent ≈inf from registering as a zero
				Math.abs(pt.val) < 1e200);
		return [pt, isZero];
	} else {
		// binary search
		const mid = ValuedPoint.midPoint(p1, p2, fn);
		if (mid.val === 0) return [mid, true];
		else if (mid.val > 0 === p1.val > 0) return binarySearchZero(mid, p2, fn, tolerance);
		else return binarySearchZero(p1, mid, fn, tolerance);
	}
}
