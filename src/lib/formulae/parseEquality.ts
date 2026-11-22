import { constants } from './constants';
import { parse } from './parse';
import { type Argument, type Variable, type Num, Operations } from './types';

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
