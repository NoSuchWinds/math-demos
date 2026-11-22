import { constants } from './constants.ts';
import { Operations, type Argument, Variable, Num, type Operation } from './types.ts';

// prettier-ignore
// const parenFns = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'asin', 'acos', 'atan', 'acsc', 'asec', 'acot', 'sinh', 'cosh', 'tanh', 'csch', 'sech', 'coth', 'asinh', 'acosh', 'atanh', 'acsch', 'asech', 'acoth', 'sqrt', 'log', 'ln', 'log2', 'log10', 'abs', 'floor', 'ceil', 'round', 'sign', 'logn', 'min', 'max', 'mod', 'atan2'];
const singleVarParenthesesFns = {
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
const multiVarParenthesesFns = {
	logn: Operations.LogN,
	min: Operations.Min,
	max: Operations.Max,
	mod: Operations.Mod,
	atan2: Operations.Atan2,
	nthroot: Operations.NthRoot
};
const parenFns = [
	Object.keys(singleVarParenthesesFns),
	Object.keys(multiVarParenthesesFns)
].flat() as (keyof typeof singleVarParenthesesFns | keyof typeof multiVarParenthesesFns)[];
type binaryInfixOperation =
	| typeof Operations.Add
	| typeof Operations.Sub
	| typeof Operations.Mul
	| typeof Operations.Div
	| typeof Operations.Exp;

/**
 * Parse formulas in the form "[expression]=[expression]"
 * @param input Formula string, like "y=x^2"
 * @param varList Dictionary of variables allowed in `input`
 * @param defaultVar (optional) If `input` has no equals sign, coerce it to be equal to this variable ("x^2" becomes "y=x^2")
 * @param constList Dictionary of constants allowed in `input`
 * @returns An evaluable `Argument`
 */
export function parseEquality(
	input: string,
	varList: Record<string, Argument>,
	defaultVar?: Variable,
	constList: Record<string, Num> = constants
): Argument | null {
	const parts = input.split('=');
	if (defaultVar && parts.length === 1 && !parts[0].includes(defaultVar.name)) {
		const parsed = parse(parts[0], varList, constList);
		if (parsed === null) return null;
		return new Operations.Sub(defaultVar, parsed);
	}
	if (parts.length !== 2) return null;
	const leftParsed = parse(parts[0], varList, constList);
	const rightParsed = parse(parts[1], varList, constList);
	if (leftParsed === null || rightParsed === null) return null;
	return new Operations.Sub(leftParsed, rightParsed);
}

/**
 * Parses a string into an Argument. Returns null if the input contains syntax errors.
 * @param input A formula represented as a string
 * @param varList A dictionary of all valid named variables
 * @returns An Operation or Variable, or null if the input is invalid
 */
export function parse(
	input: string,
	varList: Record<string, Argument>,
	constList: Record<string, Num> = constants
): Argument | null {
	if (input === '') return null;

	const singlet = parseSinglet(input);
	if (singlet !== null) return singlet;

	// Parentheses
	if (input.matchAll(/\(/g).toArray().length !== input.matchAll(/\)/g).toArray().length)
		return null;
	const splitByParens: (string | Argument)[] = [];
	let pos = 0;
	while (pos < input.length) {
		const parenPair = findFirstParenPair(input, pos);
		if (parenPair === null) {
			splitByParens.push(input.substring(pos));
			break;
		}
		const beforeParenStr = input.substring(pos, parenPair[0]);
		const innerParenStr = input.substring(parenPair[0] + 1, parenPair[1]);
		pos = parenPair[1] + 1;

		// Handle parentheses functions

		// paren function direclty preceding `(`
		const matchingFn = parenFns.find(
			(fn) => beforeParenStr.substring(beforeParenStr.length - fn.length) === fn
		);
		if (matchingFn !== undefined) {
			// "4+" given "4+sin(1+2)"
			const beforeFnStr = beforeParenStr.substring(0, beforeParenStr.length - matchingFn.length);
			if (beforeFnStr.length > 0) splitByParens.push(beforeFnStr);

			if (matchingFn in singleVarParenthesesFns) {
				const argument = parse(innerParenStr, varList, constList);
				if (argument === null) return null;
				const operation = new singleVarParenthesesFns[
					matchingFn as keyof typeof singleVarParenthesesFns
				](argument);
				splitByParens.push(operation);
				continue;
			} else if (
				matchingFn === 'logn' ||
				matchingFn === 'mod' ||
				matchingFn === 'atan2' ||
				matchingFn === 'nthroot'
			) {
				const argumentStrs = splitByCommas(innerParenStr);
				const args = argumentStrs.map((e) => {
					return parse(e, varList, constList);
				});
				if (args.length !== 2) return null;
				if (args[0] === null || args[1] === null) return null;
				const operation = new multiVarParenthesesFns[matchingFn](args[0], args[1]);
				splitByParens.push(operation);
				continue;
			} else if (matchingFn === 'min' || matchingFn === 'max') {
				const argumentStrs = splitByCommas(innerParenStr);
				const args = argumentStrs.map((e) => {
					return parse(e, varList, constList);
				});
				if (args.some((e) => e === null)) return null;
				const operation = new multiVarParenthesesFns[matchingFn](...(args as Argument[]));
				splitByParens.push(operation);
				continue;
			}
		}

		const innerParenValue = parse(innerParenStr, varList, constList);
		if (innerParenValue === null) return null;
		if (beforeParenStr.length > 0) splitByParens.push(beforeParenStr);
		splitByParens.push(innerParenValue);
	}

	// Order of operations is reversed because in the traditional conception, operators take the
	// smallest possible unit next to them (a number, variable, or paren group), but here they take
	// the biggest possible (until the next operator)

	const combinedByAS = parseInfixes(splitByParens, ['+', '-'], [Operations.Add, Operations.Sub]);
	if (combinedByAS === null) return null;

	const combinedByMD = parseInfixes(combinedByAS, ['*', '/'], [Operations.Mul, Operations.Div]);
	if (combinedByMD === null) return null;

	const combinedByExponent = parseInfixes(combinedByMD, ['^'], [Operations.Exp]);
	if (combinedByExponent === null) return null;

	if (combinedByExponent.length !== 1) return null;
	if (typeof combinedByExponent[0] === 'string') return null;
	return combinedByExponent[0];

	// Parses "2.5", "-2", "x", "-x", "-2pi", "e", etc.
	function parseSinglet(input: string): Argument | null {
		// Number, e.g. "4", "1.5", "-7"
		const asFloat = Number(input);
		if (!isNaN(asFloat)) return new Num(asFloat);

		// Variable, e.g. "x"
		if (input in varList) return varList[input];

		// Constant, e.g. "pi"
		if (input in constList) return constList[input];

		// Implicit multiplication, e.g. 2x, 3pi
		for (const varName of Object.keys(varList)) {
			if (input.substring(input.length - varName.length) === varName) {
				const beforeVar = input.substring(0, input.length - varName.length);
				let asFloat = Number(beforeVar);
				if (beforeVar === '-') asFloat = -1;
				if (!isNaN(asFloat)) return new Operations.Mul(new Num(asFloat), varList[varName]);
			}
		}
		for (const constName of Object.keys(constList)) {
			if (input.substring(input.length - constName.length) === constName) {
				const beforeConst = input.substring(0, input.length - constName.length);
				let asFloat = Number(beforeConst);
				if (beforeConst === '-') asFloat = -1;
				if (!isNaN(asFloat)) return new Operations.Mul(new Num(asFloat), constList[constName]);
			}
		}

		// Not a singlet
		return null;
	}

	function parseInfixes(
		input: (string | Argument)[],
		operators: string[],
		operations: binaryInfixOperation[]
	): (string | Argument)[] | null {
		let output: (string | Argument)[] = [];
		for (let i = 0; i < input.length; i++) {
			const element = input[i];

			if (!(typeof element === 'string')) {
				output.push(element);
				continue;
			}

			let operatorPos: number = Infinity;
			let whichOperatorIndex = NaN;
			for (let i = 0; i < operations.length; i++) {
				const pos = element.indexOf(operators[i]);
				if (pos !== -1 && pos < operatorPos) {
					operatorPos = pos;
					whichOperatorIndex = i;
				}
			}
			if (isNaN(whichOperatorIndex)) {
				output.push(element);
				continue;
			}

			const preOpStr = element.substring(0, operatorPos);
			let preOpArg: Argument;
			if (preOpStr === '') {
				const previous = output.pop();
				if (previous === undefined) return null;
				if (typeof previous === 'string') {
					const previousParsed = parse(previous, varList, constList);
					if (previousParsed === null) return null;
					preOpArg = previousParsed;
				} else preOpArg = previous;
			} else {
				const preOpParsed = parse(preOpStr, varList, constList);
				if (preOpParsed === null) return null;
				preOpArg = preOpParsed;
			}

			const postOpStr = element.substring(operatorPos + 1);
			let postOpArg: Argument;
			if (postOpStr === '') {
				i++;
				const next = input[i];
				if (next === undefined) return null;
				if (typeof next === 'string') {
					const nextParsed = parse(next, varList, constList);
					if (nextParsed === null) return null;
					postOpArg = nextParsed;
				} else postOpArg = next;
			} else {
				const postOpParsed = parse(postOpStr, varList, constList);
				if (postOpParsed === null) return null;
				postOpArg = postOpParsed;
			}

			output.push(new operations[whichOperatorIndex](preOpArg, postOpArg));
		}
		return output;
	}
}

function findFirstParenPair(str: string, startFrom: number): [number, number] | null {
	const startPos = str.indexOf('(', startFrom);
	if (startPos === -1) return null;
	let opens = 0;
	let closes = 0;
	for (let i = startPos; i < str.length; i++) {
		if (str[i] === '(') opens++;
		else if (str[i] === ')') closes++;
		if (opens === closes) return [startPos, i];
	}
	return null;
}

function splitByCommas(str: string): string[] {
	const commaLocations: number[] = [-1];
	let openParens = 0;
	let closeParens = 0;
	for (let i = 0; i < str.length; i++) {
		if (str[i] === '(') openParens++;
		if (str[i] === ')') closeParens++;
		if (str[i] === ',' && openParens === closeParens) commaLocations.push(i);
	}
	if (commaLocations.length === 1) return [str];
	const result: string[] = [];
	for (let i = 0; i < commaLocations.length; i++) {
		const start = commaLocations[i] + 1;
		const end = i === commaLocations.length - 1 ? str.length : commaLocations[i + 1];
		result.push(str.substring(start, end));
	}
	return result;
}

/**
 * Finds the positions of parentheses pairs in a string.
 * Check that the number of opens and closes are equal before calling.
 * @param str String to search
 * @returns An array of [openPos, closePos] tuples
 */
function findParenPairs(str: string, lookFrom: number = 0): [number, number][] {
	const openPos = str.indexOf('(', lookFrom);
	if (openPos === -1) return [];
	const children = findParenPairs(str, openPos + 1);
	const childrenStart = Math.min(...children.map((e) => e[0]));
	const childrenEnd = Math.max(...children.map((e) => e[1]));
	console.log(openPos, childrenStart, childrenEnd);
	const firstClose = str.indexOf(')', openPos + 1);
	if (firstClose < childrenStart) {
		// children are after this pair's close, e.g. "( ) (chi(ld)ren)"
		return [[openPos, firstClose], ...children];
	} else {
		const closePos = str.indexOf(')', childrenEnd + 1);
		return [[openPos, closePos], ...children];
	}
}
