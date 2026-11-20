import type { Operation, Argument, Point } from '.';

// Arithmetic
export class Add implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	fn(a: number, b: number) {
		return a + b;
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point), this.arguments[1].evaluate(point));
	}

	constructor(a: Argument, b: Argument) {
		this.arguments = [a, b];
	}
}
export class Sub implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	fn(a: number, b: number) {
		return a - b;
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point), this.arguments[1].evaluate(point));
	}

	constructor(a: Argument, b: Argument) {
		this.arguments = [a, b];
	}
}
export class Mul implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	fn(a: number, b: number) {
		return a * b;
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point), this.arguments[1].evaluate(point));
	}

	constructor(a: Argument, b: Argument) {
		this.arguments = [a, b];
	}
}
export class Div implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	fn(a: number, b: number) {
		if (b === 0) return NaN;
		return a / b;
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point), this.arguments[1].evaluate(point));
	}

	constructor(a: Argument, b: Argument) {
		this.arguments = [a, b];
	}
}
export class Square implements Operation {
	arguments: [Argument];
	static numArguments = 2;

	fn(a: number) {
		return a * a;
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Cube implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return a * a * a;
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Sqrt implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.sqrt(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}

// Exponentiation
export class LogE implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.log(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Log2 implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.log2(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Log10 implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.log10(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class LogN implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	fn(arg: number, base: number) {
		return Math.log(arg) / Math.log(base);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point), this.arguments[1].evaluate(point));
	}

	constructor(arg: Argument, base: Argument) {
		this.arguments = [arg, base];
	}
}
export class Exp implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	fn(base: number, exponent: number) {
		return Math.pow(base, exponent);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point), this.arguments[1].evaluate(point));
	}

	constructor(base: Argument, exponent: Argument) {
		this.arguments = [base, exponent];
	}
}
export class NthRoot implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	fn(degree: number, radicand: number) {
		return Math.pow(radicand, 1 / degree);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point), this.arguments[1].evaluate(point));
	}

	constructor(degree: Argument, radicand: Argument) {
		this.arguments = [degree, radicand];
	}
}

// Numbers
export class Abs implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.abs(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Floor implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.floor(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Ceil implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.ceil(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Round implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.round(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Factorial implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		// TODO: implement fractional factorials with the gamma function
		if (a < 0) return NaN;
		if (a !== Math.floor(a)) return NaN;
		let result = 1;
		for (let i = 1; i < a + 1; i++) result *= i;
		return result;
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Sign implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.sign(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Min implements Operation {
	arguments: Argument[];
	static numArguments = undefined;

	fn(...args: number[]) {
		return Math.min(...args);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(...args: Argument[]) {
		this.arguments = args;
	}
}
export class Max implements Operation {
	arguments: Argument[];
	static numArguments = undefined;

	fn(...args: number[]) {
		return Math.max(...args);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(...args: Argument[]) {
		this.arguments = args;
	}
}
export class Mod implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	fn(arg: number, modulus: number) {
		return arg % modulus;
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point), this.arguments[1].evaluate(point));
	}

	constructor(arg: Argument, modulus: Argument) {
		this.arguments = [arg, modulus];
	}
}

// Trig
export class Sin implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.sin(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Cos implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.cos(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Tan implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.tan(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Csc implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return 1 / Math.sin(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Sec implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return 1 / Math.cos(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Cot implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return 1 / Math.tan(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}

// Inverse trig
export class Asin implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.asin(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Acos implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.acos(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Atan implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.atan(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Atan2 implements Operation {
	arguments: [Argument, Argument];
	static numArguments = 2;

	fn(y: number, x: number) {
		return Math.atan2(y, x);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point), this.arguments[1].evaluate(point));
	}

	constructor(y: Argument, x: Argument) {
		this.arguments = [y, x];
	}
}
export class Acsc implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.asin(1 / a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Asec implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.acos(1 / a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Acot implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.PI / 2 - Math.atan(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}

// Hyperbolic trig
export class Sinh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.sinh(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Cosh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.cosh(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Tanh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.tanh(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Csch implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return 1 / Math.sinh(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Sech implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return 1 / Math.cosh(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Coth implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return 1 / Math.tanh(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}

// Inverse hyperbolic trig
export class Asinh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.asinh(a);
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}
}
export class Acosh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.acosh(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Atanh implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.atanh(a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Acsch implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.asinh(1 / a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Asech implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.acosh(1 / a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}
export class Acoth implements Operation {
	arguments: [Argument];
	static numArguments = 1;

	fn(a: number) {
		return Math.atanh(1 / a);
	}
	evaluate(point: Point) {
		return this.fn(this.arguments[0].evaluate(point));
	}

	constructor(a: Argument) {
		this.arguments = [a];
	}
}

// TODO: integrals
// TODO: derivatives
