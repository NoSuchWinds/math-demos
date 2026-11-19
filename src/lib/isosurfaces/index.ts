// Ported from python "isosurfaces" by Jared Hughes
// https://github.com/jared-hughes/isosurfaces
// The original python supports 2d and 3d; only 2d is included here

// MIT License

// Copyright (c) 2024 Jared Hughes

// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:

// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.

// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import { plotIsoline } from './isoline';
import { type Func, Point2 } from './point';

export function computeCurves(
	eq: (x: number, y: number) => number,
	left: number,
	right: number,
	bottom: number,
	top: number
): [number, number][][] {
	const fn: Func = (p: Point2) => {
		return eq(p.x, p.y);
	};
	const pmin = new Point2(left, bottom);
	const pmax = new Point2(right, top);
	const curves = plotIsoline(fn, pmin, pmax);
	return curves.map((curve) => curve.map((point) => [point.x, point.y]));
}
