import { Equation2_1 } from '$lib/Equation2_1';

export type coordSystem = {
	name: string;
	xFn: Equation2_1;
	yFn: Equation2_1;
	uFn: Equation2_1;
	vFn: Equation2_1;
	xLabel: string;
	yLabel: string;
	uLabel: string;
	vLabel: string;
	xBounds: [number, number];
	yBounds: [number, number];
	uBounds: [number, number];
	vBounds: [number, number];
};

export const polar: coordSystem = {
	name: 'Polar',
	xFn: new Equation2_1((u: number, v: number) => u * Math.cos(v)),
	yFn: new Equation2_1((u: number, v: number) => u * Math.sin(v)),
	uFn: new Equation2_1((x: number, y: number) => Math.sqrt(x * x + y * y)),
	vFn: new Equation2_1((x: number, y: number) => Math.atan2(y, x)),
	xLabel: 'x',
	yLabel: 'y',
	uLabel: 'r',
	vLabel: 'θ',
	xBounds: [-2, 2],
	yBounds: [-2, 2],
	uBounds: [-0.2, Math.sqrt(8)],
	vBounds: [-Math.PI, Math.PI]
};

export const eisenstein: coordSystem = {
	name: 'Eisenstein',
	xFn: new Equation2_1((u: number, v: number) => u - 0.5 * v),
	yFn: new Equation2_1((u: number, v: number) => (Math.sqrt(3) / 2) * v),
	uFn: new Equation2_1((x: number, y: number) => x + (1 / Math.sqrt(3)) * y),
	vFn: new Equation2_1((x: number, y: number) => (2 / Math.sqrt(3)) * y),
	xLabel: 'x',
	yLabel: 'y',
	uLabel: 'u',
	vLabel: 'v',
	xBounds: [-2, 2],
	yBounds: [-2, 2],
	uBounds: [-2, 2],
	vBounds: [-2, 2]
};

export const coordSystems: coordSystem[] = [polar, eisenstein];
