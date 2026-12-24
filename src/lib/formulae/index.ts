import { Num, Variable } from './types.ts';
import { parseEquality } from './parseEquality.ts';
import * as Operations from './operations.ts';
import { parse } from './parse.ts';

export { Variable, parse, parseEquality };

export function parseEqualityXY(input: string): ((x: number, y: number) => number) | null {
	const x = new Variable('x');
	const y = new Variable('y');
	const r = new Operations.Sqrt(
		new Operations.Add(new Operations.Exp(x, new Num(2)), new Operations.Exp(y, new Num(2)))
	);
	const theta = new Operations.Atan2(y, x);
	const varList = { x, y, r, theta };
	const parsed = parseEquality(input, varList, y);
	if (parsed === null) return null;
	return (x: number, y: number) => {
		return parsed.evaluate({ x, y });
	};
}

export function parseEqualityXYZ(
	input: string
): ((x: number, y: number, z: number) => number) | null {
	const x = new Variable('x');
	const y = new Variable('y');
	const z = new Variable('z');
	const varList = { x, y, z };
	const parsed = parseEquality(input, varList, z);
	if (parsed === null) return null;
	return (x: number, y: number, z: number) => {
		return parsed.evaluate({ x, y, z });
	};
}

export function parseXY(input: string): ((x: number, y: number) => number) | null {
	const x = new Variable('x');
	const y = new Variable('y');
	const varList = { x, y };
	const parsed = parse(input, varList);
	if (parsed === null) return null;
	return (x: number, y: number) => {
		return parsed.evaluate({ x, y });
	};
}

export function parseX(input: string): ((x: number) => number) | null {
	const varList = { x: new Variable('x') };
	const parsed = parse(input, varList);
	if (parsed === null) return null;
	return (x: number) => parsed.evaluate({ x });
}
