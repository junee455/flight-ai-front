import type { Polygon2, Vector2 } from './types';

export function mergeTwoPolygons(polygons: [Polygon2, Polygon2]): Polygon2 {
	let [p1, p2] = polygons;

	if (p1.length > p2.length) {
		[p1, p2] = [p2, p1];
	}

	let P1double = [...p1, ...p1].toReversed();

	let P2double = [...p2, ...p2];

	// slide p1 over p2

	let slideOffset = 0;

	let p1Start = 0;
	let p2Start = 0;
	let commonLen = 0;

	while (slideOffset < p2.length) {
		let sequenceLen = 0;
		let _p1Start = -1;

		for (let i = 0; i < P1double.length; i++) {
			if (P1double[i] === P2double[slideOffset + i]) {
				if (_p1Start < 0) {
					_p1Start = i;
				}

				sequenceLen++;
			} else {
				// sequence breaks
				if (sequenceLen > commonLen) {
					// save result
					p1Start = _p1Start;
					p2Start = slideOffset + p1Start;
					commonLen = sequenceLen;
				}

				_p1Start = -1;
				sequenceLen = 0;
			}
		}

		slideOffset++;
	}

	if (commonLen < 2) {
		return [];
	}

	let resultPoints: Vector2[];

	let p1Slice = P1double.slice(
		(p1Start + commonLen) % p1.length,
		((p1Start + commonLen) % p1.length) + p1.length - commonLen
	).toReversed();

	commonLen -= 2;
	p2Start++;

	resultPoints = [
		...p1Slice,
		...P2double.slice(
			(p2Start + commonLen) % p2.length,
			((p2Start + commonLen) % p2.length) + p2.length - commonLen
		)
	];

	return resultPoints;
}
