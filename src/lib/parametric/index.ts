/**
 * If the approximated midpoint and the actual midpoint are less than `ERR_FACTOR`
 * times as far apart as the two points, stop recursing.
 */
const ERR_FACTOR = 0.004; // we might need a more nuanced criteron that takes into account broader curvature; this is too small in some cases and too large in others.
/**
 * Keep recursing to at least this depth, regardless of error.
 * (Guarantees at least 2^`MIN_DEPTH`+1 points)
 */
const MIN_DEPTH = 3;
const MAX_DEPTH = 11;

type Dim = 2 | 3;
type Point<D extends Dim> = D extends 2 ? [number, number] : [number, number, number];
type PointT<D extends Dim> = { t: number; point: Point<D> };
type Eq<D extends Dim> = (t: number) => Point<D>;

export function renderParametric2(eq: (t: number) => [number, number]): [number, number][] {
	const p1: PointT<2> = { t: 0, point: eq(0) };
	const p2: PointT<2> = { t: 1, point: eq(1) };
	return [p1.point, ...recurse(eq, p1, p2, 1), p2.point];
}
export function renderParametric3(
	eq: (t: number) => [number, number, number]
): [number, number, number][] {
	const p1: PointT<3> = { t: 0, point: eq(0) };
	const p2: PointT<3> = { t: 1, point: eq(1) };
	return [p1.point, ...recurse(eq, p1, p2, 1), p2.point];
}

function recurse<D extends Dim>(
	eq: Eq<D>,
	p1: PointT<D>,
	p2: PointT<D>,
	depth: number
): Point<D>[] {
	const midAvg = midpoint(p1.point, p2.point);
	const middleT = avg(p1.t, p2.t);
	const midEq = eq(middleT);
	const error = nycDistance(midAvg, midEq);
	const scale = nycDistance(p1.point, p2.point);
	const keepRecursing = (error > ERR_FACTOR * scale || depth < MIN_DEPTH) && depth < MAX_DEPTH;
	if (keepRecursing) {
		const midEqT: PointT<D> = { t: middleT, point: midEq };
		return [...recurse(eq, p1, midEqT, depth + 1), midEq, ...recurse(eq, midEqT, p2, depth + 1)];
	} else return [midEq];
}

function avg(a: number, b: number): number {
	return (a + b) / 2;
}
function midpoint<D extends Dim>(p1: Point<D>, p2: Point<D>): Point<D> {
	if (p1.length === 2) return [avg(p1[0], p2[0]), avg(p1[1], p2[1])] as Point<D>;
	else return [avg(p1[0], p2[0]), avg(p1[1], p2[1]), avg(p1[2], p2[2]!)] as Point<D>;
}
function nycDistance<D extends Dim>(p1: Point<D>, p2: Point<D>): number {
	if (p1.length === 2) return Math.abs(p1[0] - p2[0]) + Math.abs(p1[1] - p2[1]);
	else return Math.abs(p1[0] - p2[0]) + Math.abs(p1[1] - p2[1]) + Math.abs(p1[2] - p2[2]!);
}
