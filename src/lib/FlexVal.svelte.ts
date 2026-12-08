import { uuid } from '@nosuchwinds/unidentified-sv/utils';

export class Getter<T> {
	getter: () => T;
	constructor(getter: () => T) {
		this.getter = getter;
	}
}
export class GetSet<T> {
	getter: () => T;
	setter: (val: T) => void;
	constructor(getter: () => T, setter: (val: T) => void) {
		this.getter = getter;
		this.setter = setter;
	}
}
export type FlexibleValue<T> = T | Getter<T> | GetSet<T>;

export function G<T>(getter: () => T): Getter<T> {
	return new Getter(getter);
}
export function GS<T>(getter: () => T, setter: (val: T) => void): GetSet<T> {
	return new GetSet(getter, setter);
}

/**
 * Parses a `FlexibleValue` into its static value.
 * @param {FlexibleValue<T>} input The value to be parsed. Either a value, a Getter, or a GetSet pair.
 * @returns {T} `input` if `input` is a value, otherwise the return value of the getter.
 */
export function gsValue<T>(input: FlexibleValue<T>): T {
	if (input instanceof GetSet) return input.getter();
	else if (input instanceof Getter) return input.getter();
	else return input;
}

export class FlexVal<T> {
	private _val: T;
	private getter = () => this._val;
	private setter = (val: T) => {
		this._val = val;
	};
	get val(): T {
		return this.getter();
	}
	set val(val: T) {
		const oldVal = this.val;
		this.setter(val);
		Object.keys(this.hooks).forEach((id) => this.hooks[id](oldVal, val));
	}
	private hooks: Record<string, (oldVal: T, newVal: T) => void> = {};

	constructor(val: FlexibleValue<T>) {
		this._val = $state(gsValue(val));
		if (val instanceof GetSet) {
			this.getter = val.getter;
			this.setter = val.setter;
		} else if (val instanceof Getter) {
			this.getter = val.getter;
		}
	}

	getSet(): GetSet<T> {
		return GS(
			() => this.val,
			(val: T) => (this.val = val)
		);
	}

	addHook(fn: (oldVal: T, newVal: T) => void): string {
		const id = uuid();
		this.hooks[id] = fn;
		return id;
	}
	removeHook(id: string): boolean {
		if (id in this.hooks) {
			delete this.hooks[id];
			return true;
		} else return false;
	}
}
