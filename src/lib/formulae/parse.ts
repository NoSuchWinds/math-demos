import { Operations, type Argument, Variable } from '.';

export function parseXY(input: string): Argument | null {
	const x = new Variable('x');
	const y = new Variable('y');
	const r = new Operations.Sqrt(new Operations.Add(new Operations.Sqrt(x), new Operations.Sqrt(y)));
	const theta = new Operations.Atan2(y, x);
	const varList = { x, y, r, theta };
	return parse(input, varList);
}
export function parseXYZ(input: string): Argument | null {
	const x = new Variable('x');
	const y = new Variable('y');
	const z = new Variable('z');
	const varList = { x, y, z };
	return parse(input, varList);
}

export function parse(input: string, varList: Record<string, Argument>): Argument | null {
	return null;
}
