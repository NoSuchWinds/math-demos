import type { Operation, Argument, Point } from './types';

// Arithmetic
export class Add implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		const b = this.arguments[1].evaluate(point);
		return a + b;
	}

	constructor(a: Argument, b: Argument) {
		this.arguments = [a, b];
	}
}
export class Sub implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		const b = this.arguments[1].evaluate(point);
		return a - b;
	}

	constructor(a: Argument, b: Argument) {
		this.arguments = [a, b];
	}
}
export class Mul implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		const b = this.arguments[1].evaluate(point);
		return a * b;
	}

	constructor(a: Argument, b: Argument) {
		this.arguments = [a, b];
	}
}
export class Div implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	evaluate(point: Point) {
		const b = this.arguments[1].evaluate(point);
		if (b === 0) return NaN;
		const a = this.arguments[0].evaluate(point);
		return a / b;
	}

	constructor(a: Argument, b: Argument) {
		this.arguments = [a, b];
	}
}
export class Sqrt implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.sqrt(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}

// Exponentiation
export class LogE implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.log(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Log2 implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.log2(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Log10 implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.log10(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class LogN implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	evaluate(point: Point) {
		const base = this.arguments[0].evaluate(point);
		const arg = this.arguments[1].evaluate(point);
		return Math.log(arg) / Math.log(base);
	}

	constructor(base: Argument, arg: Argument) {
		this.arguments = [base, arg];
	}
}
export class Exp implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	evaluate(point: Point) {
		const base = this.arguments[0].evaluate(point);
		const exponent = this.arguments[1].evaluate(point);
		return Math.pow(base, exponent);
	}

	constructor(base: Argument, exponent: Argument) {
		this.arguments = [base, exponent];
	}
}
export class NthRoot implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	evaluate(point: Point) {
		const degree = this.arguments[0].evaluate(point);
		const radicand = this.arguments[1].evaluate(point);
		return Math.pow(radicand, 1 / degree);
	}

	constructor(degree: Argument, radicand: Argument) {
		this.arguments = [degree, radicand];
	}
}

// Numbers
export class Abs implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.abs(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Floor implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.floor(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Ceil implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.ceil(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Round implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.round(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Factorial implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		if (a < 0) return NaN;
		if (a !== Math.floor(a)) return NaN;
		let result = 1;
		for (let i = 1; i < a + 1; i++) result *= i;
		return result;
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Sign implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.sign(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Min implements Operation {
	arguments: Argument[];
	static numArguments = undefined;

	evaluate(point: Point) {
		const args = this.arguments.map((e) => e.evaluate(point));
		return Math.min(...args);
	}

	constructor(...args: Argument[]) {
		this.arguments = args;
	}
}
export class Max implements Operation {
	arguments: Argument[];
	static numArguments = undefined;

	evaluate(point: Point) {
		const args = this.arguments.map((e) => e.evaluate(point));
		return Math.max(...args);
	}

	constructor(...args: Argument[]) {
		this.arguments = args;
	}
}
export class Mod implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	evaluate(point: Point) {
		const arg = this.arguments[0].evaluate(point);
		const modulus = this.arguments[1].evaluate(point);
		return arg % modulus;
	}

	constructor(arg: Argument, modulus: Argument) {
		this.arguments = [arg, modulus];
	}
}

// Trig
export class Sin implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.sin(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Cos implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.cos(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Tan implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.tan(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Csc implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return 1 / Math.sin(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Sec implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return 1 / Math.cos(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Cot implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return 1 / Math.tan(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}

// Inverse trig
export class Asin implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.asin(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Acos implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.acos(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Atan implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.atan(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Atan2 implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	evaluate(point: Point) {
		const y = this.arguments[0].evaluate(point);
		const x = this.arguments[1].evaluate(point);
		return Math.atan2(y, x);
	}

	constructor(y: Argument, x: Argument) {
		this.arguments = [y, x];
	}
}
export class Acsc implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.asin(1 / a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Asec implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.acos(1 / a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Acot implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.PI / 2 - Math.atan(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}

// Hyperbolic trig
export class Sinh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.sinh(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Cosh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.cosh(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Tanh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.tanh(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Csch implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return 1 / Math.sinh(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Sech implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return 1 / Math.cosh(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Coth implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return 1 / Math.tanh(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}

// Inverse hyperbolic trig
export class Asinh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.asinh(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Acosh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.acosh(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Atanh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.atanh(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Acsch implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.asinh(1 / a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Asech implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.acosh(1 / a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Acoth implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	evaluate(point: Point) {
		const a = this.arguments[0].evaluate(point);
		return Math.atanh(1 / a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}

// TODO: integrals
// TODO: derivatives
