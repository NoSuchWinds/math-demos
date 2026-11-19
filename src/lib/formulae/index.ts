import * as Operations from './operations';

export { Operations };

export type Argument = Operation | Variable;

export interface Operation {
	arguments: Argument[];
	evaluate: (...args: number[]) => number;
}

export class Variable {}
