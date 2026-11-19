import { Cell, buildTree } from './cell';
import { binarySearchZero, type Func, Point2, ValuedPoint } from './point';

export function plotIsoline(
	fn: Func,
	pmin: Point2,
	pmax: Point2,
	minDepth: number = 5,
	maxQuads: number = 10_000,
	tolerance?: [number, number]
): Point2[][] {
	// Get the curve representing fn([x,y])=0 on pmin.x ≤ x ≤ pmax.x ∩ pmin.y ≤ y ≤ pmax.y
	// Returns as a list of curves, where each curve is a list of points
	if (tolerance === undefined) tolerance = [(pmax.x - pmin.x) / 1000, (pmax.y - pmin.y) / 1000];
	const quadTree = buildTree(fn, pmin, pmax, minDepth, maxQuads, tolerance);
	const triangles = new Triangulator(quadTree, fn, tolerance).triangulate();
	return new CurveTracer(triangles, fn, tolerance).trace();
}

class Triangle {
	vertices: ValuedPoint[];
	// The order of triangle "next" is such that, when walking along the isoline in the direction of next,
	// you keep positive function values on your right and negative function values on your left.
	next: Triangle | null = null;
	nextBisectPoint: ValuedPoint | null = null;
	prev: Triangle | null = null;
	visited: boolean = false;

	constructor(vertices: ValuedPoint[]) {
		this.vertices = vertices;
	}
}

function fourTriangles(
	a: ValuedPoint,
	b: ValuedPoint,
	c: ValuedPoint,
	d: ValuedPoint,
	center: ValuedPoint
): [Triangle, Triangle, Triangle, Triangle] {
	// a,b,c,d should be clockwise oriented, with center on the inside of that quad
	return [
		new Triangle([a, b, center]),
		new Triangle([b, c, center]),
		new Triangle([c, d, center]),
		new Triangle([d, a, center])
	];
}

class Triangulator {
	// While triangulating, also compute the isolines.
	// Divides each quad into 8 triangles from the quad's center. This simplifies
	// adjacencies between triangles for the general case of multiresolution quadtrees.
	// Based on Manson, Josiah, and Scott Schaefer. "Isosurfaces
	// over simplicial partitions of multiresolution grids." Computer Graphics Forum.
	// Vol. 29. No. 2. Oxford, UK: Blackwell Publishing Ltd, 2010.
	// (https://people.engr.tamu.edu/schaefer/research/iso_simplicial.pdf), but this
	// does not currently implement placing dual vertices based on the gradient.

	triangles: Triangle[] = [];
	hangingNext: Record<string, Triangle> = {};
	root: Cell;
	fn: Func;
	tolerance: [number, number];

	constructor(root: Cell, fn: Func, tolerance: [number, number]) {
		this.root = root;
		this.fn = fn;
		this.tolerance = tolerance;
	}

	triangulate(): Triangle[] {
		this.triangulateInside(this.root);
		return this.triangles;
	}

	triangulateInside(quad: Cell): void {
		if (quad.children.length > 0) {
			quad.children.forEach((child) => this.triangulateInside(child));
			// console.log(quad.children);
			this.triangulateCrossingRow(quad.children[0], quad.children[1]);
			this.triangulateCrossingRow(quad.children[2], quad.children[3]);
			this.triangulateCrossingCol(quad.children[0], quad.children[2]);
			this.triangulateCrossingCol(quad.children[1], quad.children[3]);
		}
	}

	triangulateCrossingRow(a: Cell, b: Cell): void {
		// Quad b should be to the right (greater x values) than quad a
		if (a.children.length > 0 && b.children.length > 0) {
			this.triangulateCrossingRow(a.children[1], b.children[0]);
			this.triangulateCrossingRow(a.children[3], b.children[2]);
		} else if (a.children.length > 0) {
			this.triangulateCrossingRow(a.children[1], b);
			this.triangulateCrossingRow(a.children[3], b);
		} else if (b.children.length > 0) {
			this.triangulateCrossingRow(a, b.children[0]);
			this.triangulateCrossingRow(a, b.children[2]);
		} else {
			// a and b are minimal 2-cells
			// console.log(a, b);
			const faceDualA = this.getFaceDual(a);
			const faceDualB = this.getFaceDual(b);
			// Add the four triangles from the centers of a and b to the shared edge between them
			let triangles: [Triangle, Triangle, Triangle, Triangle];
			if (a.depth < b.depth) {
				// b is smaller
				const edgeDual = this.getEdgeDual(b.vertices[2], b.vertices[0]);
				triangles = fourTriangles(b.vertices[2], faceDualB, b.vertices[0], faceDualA, edgeDual);
			} else {
				const edgeDual = this.getEdgeDual(a.vertices[3], a.vertices[1]);
				triangles = fourTriangles(a.vertices[3], faceDualB, a.vertices[1], faceDualA, edgeDual);
			}
			this.addFourTriangles(triangles);
		}
	}

	triangulateCrossingCol(a: Cell, b: Cell): void {
		if (a.children.length > 0 && b.children.length > 0) {
			this.triangulateCrossingCol(a.children[2], b.children[0]);
			this.triangulateCrossingCol(a.children[3], b.children[1]);
		} else if (a.children.length > 0) {
			this.triangulateCrossingCol(a.children[2], b);
			this.triangulateCrossingCol(a.children[3], b);
		} else if (b.children.length > 0) {
			this.triangulateCrossingCol(a, b.children[0]);
			this.triangulateCrossingCol(a, b.children[1]);
		} else {
			// a and b are minimal 2-cells
			const faceDualA = this.getFaceDual(a);
			const faceDualB = this.getFaceDual(b);
			// Add the four triangles from the centers of a and b to the shared edge between them
			let triangles: [Triangle, Triangle, Triangle, Triangle];
			if (a.depth < b.depth) {
				// b is smaller
				const edgeDual = this.getEdgeDual(b.vertices[0], b.vertices[1]);
				triangles = fourTriangles(b.vertices[0], faceDualB, b.vertices[1], faceDualA, edgeDual);
			} else {
				const edgeDual = this.getEdgeDual(a.vertices[2], a.vertices[3]);
				triangles = fourTriangles(a.vertices[2], faceDualB, a.vertices[3], faceDualA, edgeDual);
			}
			this.addFourTriangles(triangles);
		}
	}

	addFourTriangles(triangles: [Triangle, Triangle, Triangle, Triangle]): void {
		for (let i = 0; i < 4; i++) {
			this.nextSandwichTriangles(triangles[i], triangles[(i + 1) % 4], triangles[(i + 2) % 4]);
		}
		this.triangles.push(...triangles);
	}

	setNext(tri1: Triangle, tri2: Triangle, vpos: ValuedPoint, vneg: ValuedPoint): void {
		if (!(vpos.val > 0 && 0 >= vneg.val)) return;
		const [intersection, isZero] = binarySearchZero(vpos, vneg, this.fn, this.tolerance);
		if (!isZero) return;
		tri1.nextBisectPoint = intersection;
		((tri1.next = tri2), (tri2.prev = tri1));
	}

	nextSandwichTriangles(a: Triangle, b: Triangle, c: Triangle): void {
		// Find the "next" triangle for the triangle b. See Triangle for a description of the curve orientation.
		// We assume the triangles are oriented such that they share common vertices
		// center←a[2]≡b[2]≡c[2] and x←a[1]≡b[0], y←b[1]≡c[0]

		const center = b.vertices[2];
		const x = b.vertices[0];
		const y = b.vertices[1];

		// Simple connections: inside the same four tirangles
		// (Group 0 with negatives)
		if (center.val > 0 && 0 >= y.val) {
			this.setNext(b, c, center, y);
		}
		// (Group 0 with negatives)
		if (x.val > 0 && 0 >= center.val) {
			this.setNext(b, a, x, center);
		}

		// More difficult connections: complete a hanging connection
		// or wait for another tirnagle to complete this
		// We index using (double) the midpoint of the hanging edge
		const id = Point2.add(x.pos, y.pos).toString();

		// (Group 0 with negatives)
		if (y.val > 0 && 0 >= x.val) {
			if (id in this.hangingNext) {
				this.setNext(b, this.hangingNext[id], y, x);
				delete this.hangingNext[id];
			} else this.hangingNext[id] = b;
		} else if (y.val <= 0 && 0 < x.val) {
			if (id in this.hangingNext) {
				this.setNext(this.hangingNext[id], b, x, y);
				delete this.hangingNext[id];
			} else this.hangingNext[id] = b;
		}
	}

	getEdgeDual(p1: ValuedPoint, p2: ValuedPoint): ValuedPoint {
		// Returns the dual point on an edge p1--p2
		if (p1.val > 0 !== p2.val > 0) {
			// The edge crosses the isoline, so take the midpoint
			return ValuedPoint.midPoint(p1, p2, this.fn);
		}
		const dt = 0.01;
		// We intersect the planes with normals <∇f(p1), -1> and <∇f(p2), -1>
		// move slightly from p1 to p2. df = ∆f, so ∆f/∆t = 100*df1 near p1
		const df1 = this.fn(Point2.add(p1.pos.times(1 - dt), p2.pos.times(dt)));
		// move slightly from p2 to p1. df = ∆f, so ∆f/∆t = -100*df2 near p2
		const df2 = this.fn(Point2.add(p1.pos.times(dt), p2.pos.times(1 - dt)));
		// (Group 0 with negatives)
		if (df1 > 0 === df2 > 0) {
			// The function either increases → ← or ← →, so a lerp would shoot out of bounds
			// Take the midpoint
			return ValuedPoint.midPoint(p1, p2, this.fn);
		} else {
			// Increases → 0 → or ← 0 ←
			const v1 = new ValuedPoint(p1.pos, df1);
			const v2 = new ValuedPoint(p2.pos, df2);
			return ValuedPoint.intersectZero(v1, v2, this.fn);
		}
	}

	getFaceDual(quad: Cell): ValuedPoint {
		// TODO: proper face dual
		return ValuedPoint.midPoint(quad.vertices[0], quad.vertices.at(-1)!, this.fn);
	}
}

class CurveTracer {
	triangles: Triangle[];
	fn: Func;
	tolerance: [number, number];
	activeCurve: ValuedPoint[] = [];

	constructor(triangles: Triangle[], fn: Func, tolerance: [number, number]) {
		this.triangles = triangles;
		this.fn = fn;
		this.tolerance = tolerance;
	}

	trace(): Point2[][] {
		const curves: ValuedPoint[][] = [];
		this.triangles.forEach((triangle) => {
			if (!triangle.visited && triangle.next !== null) {
				this.activeCurve = [];
				this.matchTriangle(triangle);
				// triangle.next !== null, so there should be at least one segment
				curves.push(this.activeCurve);
			}
		});
		return curves.map((curve) => curve.map((v) => v.pos));
	}

	matchTriangle(triangle: Triangle): void {
		let workingTriangle: Triangle | null = triangle;
		const startTriangle = workingTriangle;
		let closedLoop = false;
		// Interate backwards to the start of a conected curve
		while (workingTriangle.prev !== null) {
			workingTriangle = workingTriangle.prev;
			if (workingTriangle === startTriangle) {
				closedLoop = true;
				break;
			}
		}
		while (workingTriangle !== null && !workingTriangle.visited) {
			if (workingTriangle.nextBisectPoint !== null) {
				this.activeCurve.push(workingTriangle.nextBisectPoint);
			}
			workingTriangle.visited = true;
			workingTriangle = workingTriangle.next;
		}
		if (closedLoop) {
			// close back the loop
			this.activeCurve.push(this.activeCurve[0]);
		}
	}
}
