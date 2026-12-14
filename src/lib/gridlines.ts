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
			// TODO: floating point has a way of evading this rounding in some cases
			const textValue = (Math.round(pos / majorSpacing) * majorSpacing).toString();
			result.majorLabels.push(textValue);
		}
	}

	return result;
}
