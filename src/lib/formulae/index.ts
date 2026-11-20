import * as Operations from './operations.ts';

export { Operations };

export type Argument = Operation | Variable | Num;

export type Point = Record<string, number>;
// This definition is flexible for any combination of variables
// (2, 4) => { x: 2, y: 4 }
// (1, 2, 3) => { x: 1, y: 2, z: 3 }

export interface Operation {
	arguments: Argument[];
	fn: (...args: number[]) => number;
	evaluate: (point: Point) => number;
}

export class Variable {
	name: string;
	constructor(name: string) {
		this.name = name;
	}
	evaluate(point: Point): number {
		for (const key in point) {
			if (key === this.name) return point[key];
		}
		return NaN;
	}
}

export class Num {
	value: number;
	constructor(value: number) {
		this.value = value;
	}
	evaluate(point: Point): number {
		return this.value;
	}
}
