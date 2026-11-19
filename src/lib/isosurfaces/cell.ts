import { type Func, Point2, ValuedPoint } from './point';

export function verticesFromExtremes(pmin: Point2, pmax: Point2, fn: Func): ValuedPoint[] {
	// Requires pmin.x ≤ pmax.x, pmin.y ≤ pmax.y
	const points = [pmin, new Point2(pmax.x, pmin.y), new Point2(pmin.x, pmax.y), pmax];
	return points.map((pt) => new ValuedPoint(pt, fn(pt)));
}

export class MinimalCell {
	vertices: ValuedPoint[];

	constructor(vertices: ValuedPoint[]) {
		this.vertices = vertices;
	}

	// getSubcell(axis: number, dir: number): MinimalCell {
	//   // Given an n-cell, this returns an (n-1)-cell (with half the vertices)
	// }

	getDual(fn: Func): ValuedPoint {
		return ValuedPoint.midPoint(this.vertices[0], this.vertices[3], fn);
	}
}

export class Cell extends MinimalCell {
	depth: number;
	children: Cell[];
	parent: Cell | null;
	childDirection: number;

	constructor(
		vertices: ValuedPoint[],
		depth: number,
		children: Cell[],
		parent: Cell | null,
		childDirection: number
	) {
		super(vertices);
		this.depth = depth;
		this.children = children;
		this.parent = parent;
		this.childDirection = childDirection;
	}

	computeChildren(fn: Func): void {
		if (this.children.length !== 0) return;
		this.vertices.forEach((vertex, i) => {
			const pmin = Point2.add(this.vertices[0].pos, vertex.pos).times(0.5);
			const pmax = Point2.add(this.vertices.at(-1)!.pos, vertex.pos).times(0.5);
			const vertices = verticesFromExtremes(pmin, pmax, fn);
			const newQuad = new Cell(vertices, this.depth + 1, [], this, i);
			this.children.push(newQuad);
		});
	}
}

function shouldDescendDeepCell(cell: Cell, tolerance: [number, number]): boolean {
	if (
		cell.vertices.at(-1)!.pos.x - cell.vertices[0].pos.x < 10 * tolerance[0] &&
		cell.vertices.at(-1)!.pos.y - cell.vertices[0].pos.y < 10 * tolerance[1]
		// too small of a cell to be worth descending
		// We compare 10*tolerance instead of tolerance because the simplices
		// are smaller than the quads. The factor of 10 itself is arbitrary.
	)
		return false;
	else if (cell.vertices.every((v) => isNaN(v.val))) {
		// in a region where the function is undefined
		return false;
	} else if (cell.vertices.some((v) => isNaN(v.val))) {
		// straddling defined and undefined
		return true;
	} else {
		// simple approach: only descend if we cross the isoline
		// TODO: this could very much be improved, e.g. by incorporating gradient or
		// second-derivative tests, etc., to cancel descending in approximately linear regions
		return cell.vertices
			.toSpliced(0, 1)
			.some((v) => Math.sign(v.val) !== Math.sign(cell.vertices[0].val));
	}
}

export function buildTree(
	fn: Func,
	pmin: Point2,
	pmax: Point2,
	minDepth: number,
	maxCells: number,
	tolerance: [number, number]
): Cell {
	const branchingFactor = 4;
	// min_depth takes precedence over max_quads
	maxCells = Math.max(branchingFactor ** minDepth, maxCells);
	const vertices = verticesFromExtremes(pmin, pmax, fn);
	// root's childDirection is 0, even though none is reasonable
	const root = new Cell(vertices, 0, [], null, 0);
	let currentQuad = root;
	const quadQueue: Cell[] = [root];
	let leafCount = 1;

	while (quadQueue.length > 0 && leafCount < maxCells) {
		currentQuad = quadQueue.shift()!;
		if (currentQuad.depth < minDepth || shouldDescendDeepCell(currentQuad, tolerance)) {
			currentQuad.computeChildren(fn);
			quadQueue.push(...currentQuad.children);
			// Add 4 for new quads, subtract 1 for the old quad not beign a leaf anymore
			leafCount += branchingFactor - 1;
		}
	}
	return root;
}
