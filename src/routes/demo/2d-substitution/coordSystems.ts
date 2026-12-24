import { Equation2_1 } from '$lib/Equation2_1';

export type coordSystem = {
	name: string;
	xFn: Equation2_1;
	yFn: Equation2_1;
	uFn: Equation2_1;
	vFn: Equation2_1;
	xFnLabel: string;
	yFnLabel: string;
	uFnLabel: string;
	vFnLabel: string;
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
	xFnLabel: 'x=r\\cos(\\theta)',
	yFnLabel: 'y=r\\sin(\\theta)',
	uFnLabel: 'r=\\sqrt{x^2+y^2}',
	vFnLabel: '\\theta=\\arctan(\\frac{y}{x})',
	xLabel: 'x',
	yLabel: 'y',
	uLabel: 'r',
	vLabel: 'θ',
	xBounds: [-2, 2],
	yBounds: [-2, 2],
	uBounds: [-0.2, Math.sqrt(8)],
	vBounds: [-Math.PI, Math.PI]
};

export const hyperbolic: coordSystem = {
	name: 'Hyperbolic',
	xFn: new Equation2_1((u: number, v: number) => v * Math.exp(u)),
	yFn: new Equation2_1((u: number, v: number) => v * Math.exp(-u)),
	uFn: new Equation2_1((x: number, y: number) => Math.log(Math.sqrt(x / y))),
	vFn: new Equation2_1((x: number, y: number) => Math.sqrt(x * y)),
	xFnLabel: 'x=ve^u',
	yFnLabel: 'y=ve^{-u}',
	uFnLabel: 'u=\\ln\\sqrt{\\frac{x}{y}}',
	vFnLabel: 'v=\\sqrt{xy}',
	xLabel: 'x',
	yLabel: 'y',
	uLabel: 'u',
	vLabel: 'v',
	xBounds: [-0.1, 2],
	yBounds: [-0.1, 2],
	uBounds: [-1, 1],
	vBounds: [-0.1, 2]
};

export const parabolic: coordSystem = {
	name: 'Parabolic',
	xFn: new Equation2_1((sigma: number, tau: number) => sigma * tau),
	yFn: new Equation2_1((sigma: number, tau: number) => 0.5 * (tau * tau - sigma * sigma)),
	uFn: new Equation2_1(
		(x: number, y: number) => Math.sign(x) * Math.sqrt(Math.sqrt(x * x + y * y) - y)
	),
	vFn: new Equation2_1((x: number, y: number) => Math.sqrt(Math.sqrt(x * x + y * y) + y)),
	xFnLabel: 'x=\\sigma\\tau',
	yFnLabel: 'y=\\frac{1}{2}(\\tau^2-\\sigma^2)',
	uFnLabel: '\\sigma=\\operatorname{sign}(x)\\sqrt{\\sqrt{x^2+y^2}-y}',
	vFnLabel: '\\tau=\\sqrt{\\sqrt{x^2+y^2}+y}',
	xLabel: 'x',
	yLabel: 'y',
	uLabel: 'σ',
	vLabel: 'τ',
	xBounds: [-2, 2],
	yBounds: [-2, 2],
	uBounds: [-2, 2],
	vBounds: [-0.2, 3]
};

export const eisenstein: coordSystem = {
	name: 'Eisenstein',
	xFn: new Equation2_1((u: number, v: number) => u - 0.5 * v),
	yFn: new Equation2_1((u: number, v: number) => (Math.sqrt(3) / 2) * v),
	uFn: new Equation2_1((x: number, y: number) => x + (1 / Math.sqrt(3)) * y),
	vFn: new Equation2_1((x: number, y: number) => (2 / Math.sqrt(3)) * y),
	xFnLabel: 'x=u-\\frac{1}{2}v',
	yFnLabel: 'y=\\frac{\\sqrt{3}}{2}v',
	uFnLabel: 'u=x+\\frac{1}{\\sqrt{3}}y',
	vFnLabel: 'v=\\frac{2}{\\sqrt{3}}y',
	xLabel: 'x',
	yLabel: 'y',
	uLabel: 'u',
	vLabel: 'v',
	xBounds: [-2, 2],
	yBounds: [-2, 2],
	uBounds: [-2, 2],
	vBounds: [-2, 2]
};

export const coordSystems: coordSystem[] = [polar, hyperbolic, parabolic, eisenstein];
