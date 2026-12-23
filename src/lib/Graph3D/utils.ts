import * as G3D from '$lib/Graph3D';

export function findIntersection(
	ray: G3D.PlacedVec3,
	planes: { dir: 'x' | 'y' | 'z'; val: number }[],
	allowBackwards: boolean = false
): G3D.Point | null {
	// Distance to the plane, relative to that component of the ray's direction
	const distances: number[] = [];
	for (let i = 0; i < planes.length; i++) {
		const plane = planes[i];
		const distance = plane.val - ray.pos[plane.dir];
		const relativeDistance = distance / ray.dir[plane.dir];
		distances.push(relativeDistance);
	}

	// Relative distance to the plane that is relatively closest
	let closest = Infinity;
	for (let i = 0; i < distances.length; i++) {
		const distance = distances[i];

		let condition: boolean;
		if (allowBackwards) condition = Math.abs(distance) < Math.abs(closest);
		else condition = distance > 0 && distance < closest;

		if (condition) closest = distance;
	}

	// The ray does not intersect any of the given planes
	if (!isFinite(closest)) return null;

	return new G3D.Point(
		ray.pos.x + ray.dir.x * closest,
		ray.pos.y + ray.dir.y * closest,
		ray.pos.z + ray.dir.z * closest
	);
}
