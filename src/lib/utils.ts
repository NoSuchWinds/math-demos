import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs));
}

export function clamp(min: number | undefined, val: number, max: number | undefined): number {
	if (min !== undefined && val < min) return min;
	if (max !== undefined && val > max) return max;
	return val;
}

export function fracTo255(fraction: number): number {
	return clamp(0, Math.floor(fraction * 256), 255);
}

export function randRange(min: number, max: number): number {
	return Math.random() * (max - min) + min;
}

export function convertRange(
	inputRange: [number, number],
	outputRange: [number, number],
	input: number
): number {
	const progress = (input - inputRange[0]) / (inputRange[1] - inputRange[0]);
	return outputRange[0] + progress * (outputRange[1] - outputRange[0]);
}

/**
 * Stringifies a number to `fractionDigits` decimal points, or fewer if necessary.
 * @param num Number to parse
 * @param fractionDigits Digits after the decimal point (default: 2)
 * @param includeLatex If true, output includes "\\approx" or "=" depending on whether the stringified output is approximate (default: false)
 * @example approx(1.125, 2)  // "1.13"
 * @example approx(1.1, 2)  // "1.1"
 * @example approx(1, 2, true)  // "= 1"
 * @example approx(Math.PI, 1, true) // "\\approx 3.1"
 */
export function approx(
	num: number,
	fractionDigits: number = 2,
	includeLatex: boolean = false
): string {
	let result: string;
	const fixed = num.toFixed(fractionDigits);
	if (num.toString().length < fixed.length) result = num.toString();
	else result = fixed;
	if (includeLatex) {
		result = (parseFloat(result) === num ? '= ' : '\\approx ') + result;
	}
	return result;
}

export function degToRad(deg: number): number {
	return (deg / 180) * Math.PI;
}

export function radToDeg(rad: number): number {
	return (rad / Math.PI) * 180;
}
