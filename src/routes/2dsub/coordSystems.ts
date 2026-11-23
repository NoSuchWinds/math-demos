import { Equation2_1 } from '$lib/Equation2_1';

export type coordSystem = {
	xFn: Equation2_1;
	yFn: Equation2_1;
	uFn: Equation2_1;
	vFn: Equation2_1;
};

export const polar: coordSystem = {
	xFn: new Equation2_1((u: number, v: number) => u * Math.cos(v)),
	yFn: new Equation2_1((u: number, v: number) => u * Math.sin(v)),
	uFn: new Equation2_1((x: number, y: number) => Math.sqrt(x * x + y * y)),
	vFn: new Equation2_1((x: number, y: number) => Math.atan2(y, x))
};

export const polar_reverse: coordSystem = {
	xFn: new Equation2_1((u: number, v: number) => Math.sqrt(u * u + v * v)),
	yFn: new Equation2_1((u: number, v: number) => Math.atan2(v, u)),
	uFn: new Equation2_1((x: number, y: number) => x * Math.cos(y)),
	vFn: new Equation2_1((x: number, y: number) => x * Math.sin(y))
};

export const eisenstein: coordSystem = {
	xFn: new Equation2_1((u: number, v: number) => u - 0.5 * v),
	yFn: new Equation2_1((u: number, v: number) => (Math.sqrt(3) / 2) * v),
	uFn: new Equation2_1((x: number, y: number) => x + (1 / Math.sqrt(3)) * y),
	vFn: new Equation2_1((x: number, y: number) => (2 / Math.sqrt(3)) * y)
};

export const eisenstein_reverse: coordSystem = {
	xFn: new Equation2_1((u: number, v: number) => u + (1 / Math.sqrt(3)) * v),
	yFn: new Equation2_1((u: number, v: number) => (2 / Math.sqrt(3)) * v),
	uFn: new Equation2_1((x: number, y: number) => x - 0.5 * y),
	vFn: new Equation2_1((x: number, y: number) => (Math.sqrt(3) / 2) * y)
};
