import { Num } from './types';

export const constants: Record<string, Num> = {
	pi: new Num(Math.PI),
	π: new Num(Math.PI),
	e: new Num(Math.E)
};
