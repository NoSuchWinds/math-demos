import { type FlexibleValue } from '$lib/FlexVal.svelte';
import * as G3D from '.';

export class Line {
	v: G3D.PlacedVec3_Cartesian;

	constructor(
		posX: FlexibleValue<number>,
		posY: FlexibleValue<number>,
		posZ: FlexibleValue<number>,
		dirX: FlexibleValue<number>,
		dirY: FlexibleValue<number>,
		dirZ: FlexibleValue<number>
	) {
		this.v = new G3D.PlacedVec3_Cartesian(posX, posY, posZ, dirX, dirY, dirZ);
	}

	toLineLike3D(options: Omit<G3D.LineLikeGraphicProps, 'obj'> = {}): G3D.LineLikeGraphic {
		const opt = Object.assign(options, { obj: this });
		return new G3D.LineLikeGraphic(opt);
	}
}
