export function makeGridlines(
	range: [number, number],
	targetSpacing: number
): { major: number[]; minor: number[]; majorLabels: string[] } {
	const result: { major: number[]; minor: number[]; majorLabels: string[] } = {
		major: [],
		minor: [],
		majorLabels: []
	};

	const snapTo10 = Math.pow(10, Math.floor(Math.log10(targetSpacing)));
	const candidates = [snapTo10 * 2, snapTo10 * 5, snapTo10 * 10];
	const candidateIndex = candidates.findIndex((e) => e >= targetSpacing)!;
	const majorSpacing = candidates[candidateIndex];

	const numMinor = candidateIndex === 0 ? 4 : 5;
	const minorSpacing = majorSpacing / numMinor;

	for (
		let i = 0, pos = Math.floor(range[0] / majorSpacing) * majorSpacing;
		pos < range[1];
		i++, pos += minorSpacing
	) {
		if (pos <= range[0]) continue;
		const isMajor = i % numMinor === 0;
		if (isMajor) result.major.push(pos);
		else result.minor.push(pos);

		if (isMajor) {
			let label = makeLabel();
			if (pos < 0 && label !== '0') label = '-' + label;
			result.majorLabels.push(label);

			// TODO: scientific notation
			function makeLabel(): string {
				const numTens = BigInt(Math.abs(Math.round(pos / snapTo10)));
				const power = Math.log10(snapTo10);
				const numTensString = numTens.toString();
				if (power === 0) return numTensString;
				else if (power < 0) {
					const decimalPlaces = -power;
					const numZeroes = decimalPlaces - numTensString.length;
					let result: string;
					if (numZeroes >= 0) {
						result = '0.';
						for (let i = 0; i < numZeroes; i++) result += '0';
						result += numTensString;
					} else {
						const decimalLocation = numTensString.length - decimalPlaces;
						result =
							numTensString.substring(0, decimalLocation) +
							'.' +
							numTensString.substring(decimalLocation);
					}
					while (result.endsWith('0') || result.endsWith('.'))
						result = result.substring(0, result.length - 1);
					if (result === '') result = '0';
					return result;
				} else {
					if (numTensString === '0') return '0';
					let result = numTensString;
					for (let i = 0; i < power; i++) result += '0';
					return result;
				}
			}
		}
	}

	return result;
}
