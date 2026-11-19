/**
 * If the approximated midpoint and the actual midpoint are less than `ERR_FACTOR`
 * times as far apart as the two points, stop recursing.
 */
const ERR_FACTOR = 0.02;
/**
 * Keep recursing to at least this depth, regardless of error.
 * (Guarantees at least 2^`MIN_DEPTH`+1 points)
 */
const MIN_DEPTH = 3;
const MAX_DEPTH = 11;

type Point = [number, number];
type PointT = { t: number; point: Point };
type Eq = (t: number) => Point;

export function renderParametric2(eq: (t: number) => [number, number]): [number, number][] {
	const p1: PointT = { t: 0, point: eq(0) };
	const p2: PointT = { t: 1, point: eq(1) };
	return [p1.point, ...recurse(eq, p1, p2, 1), p2.point];
}

function recurse(eq: Eq, p1: PointT, p2: PointT, depth: number): Point[] {
	const midAvg = midpoint(p1.point, p2.point);
	const middleT = avg(p1.t, p2.t);
	const midEq = eq(middleT);
	const error = nycDistance(midAvg, midEq);
	const scale = nycDistance(p1.point, p2.point);
	const keepRecursing = (error > ERR_FACTOR * scale || depth < MIN_DEPTH) && depth < MAX_DEPTH;
	if (keepRecursing) {
		const midEqT: PointT = { t: middleT, point: midEq };
		return [...recurse(eq, p1, midEqT, depth + 1), midEq, ...recurse(eq, midEqT, p2, depth + 1)];
	} else return [midEq];
}

function avg(a: number, b: number): number {
	return (a + b) / 2;
}
function midpoint(p1: Point, p2: Point): Point {
	return [avg(p1[0], p2[0]), avg(p1[1], p2[1])];
}
function nycDistance(p1: Point, p2: Point): number {
	return Math.abs(p1[0] - p2[0]) + Math.abs(p1[1] - p2[1]);
}
