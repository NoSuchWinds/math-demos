import { Operations } from './types';

export const singleVarParenthesesFns = {
	sin: Operations.Sin,
	cos: Operations.Cos,
	tan: Operations.Tan,
	csc: Operations.Csc,
	sec: Operations.Sec,
	cot: Operations.Cot,
	asin: Operations.Asin,
	acos: Operations.Acos,
	atan: Operations.Atan,
	acsc: Operations.Acsc,
	asec: Operations.Asec,
	acot: Operations.Acot,
	sinh: Operations.Sinh,
	cosh: Operations.Cosh,
	tanh: Operations.Tanh,
	csch: Operations.Csch,
	sech: Operations.Sech,
	coth: Operations.Coth,
	asinh: Operations.Asinh,
	acosh: Operations.Acosh,
	atanh: Operations.Atanh,
	acsch: Operations.Acsch,
	asech: Operations.Asech,
	acoth: Operations.Acoth,
	sqrt: Operations.Sqrt,
	'√': Operations.Sqrt,
	log: Operations.LogE,
	ln: Operations.LogE,
	log2: Operations.Log2,
	log10: Operations.Log10,
	abs: Operations.Abs,
	floor: Operations.Floor,
	ceil: Operations.Ceil,
	round: Operations.Round,
	sign: Operations.Sign
};
export const multiVarParenthesesFns = {
	logn: Operations.LogN,
	min: Operations.Min,
	max: Operations.Max,
	mod: Operations.Mod,
	atan2: Operations.Atan2,
	nthroot: Operations.NthRoot
};
export const parenFns = [
	Object.keys(singleVarParenthesesFns),
	Object.keys(multiVarParenthesesFns)
].flat() as (keyof typeof singleVarParenthesesFns | keyof typeof multiVarParenthesesFns)[];
export type binaryInfixOperation =
	| typeof Operations.Add
	| typeof Operations.Sub
	| typeof Operations.Mul
	| typeof Operations.Div
	| typeof Operations.Exp;
