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
