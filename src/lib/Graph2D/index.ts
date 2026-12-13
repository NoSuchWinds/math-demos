import Renderer from './Renderer.svelte';
import FormulaList from './FormulaList.svelte';
import LineLikeStyleEditor, { type LineLikeStyleEditorProps } from './LikeLikeStyleEditor.svelte';
import { Graph2D, type Graph2DConstructorProps } from './Graph.svelte';
import { Point } from './Point.svelte';
import { type LineSegment, LineSegmentPoints, LineSegmentValues } from './LineSegment.svelte';
import { HorizontalLine } from './HorizontalLine';
import { VerticalLine } from './VerticalLine';
import { PlacedVec2 } from './PlacedVec2';
import { type Rectangle, Rectangle_Dimensions, Rectangle_Bounds, Circle } from '$lib/regions';
import { Polygon } from './Polygon';
import {
	PointLikeGraphic,
	type PointStyle,
	type PointLikeGraphicObj,
	type PointLikeGraphicProps
} from './PointLikeGraphic.svelte';
import {
	LineLikeGraphic,
	type LineStyle,
	type LineLikeGraphicObj,
	type LineLikeGraphicProps
} from './LineLikeGraphic.svelte';
import {
	AreaLikeGraphic,
	type FillStyle,
	type AreaLikeGraphicObj,
	type AreaLikeGraphicProps
} from './AreaLikeGraphic.svelte';
import { EquationColorMap } from './EquationColorMapGraphic.svelte';
import { VectorFieldVisualizer } from './VectorFieldVisualizer.svelte';
import { CompoundObject } from './CompoundObject.svelte';
import { DraggablePoint } from './interactables/DraggablePoint';
import { ValueDisplay2_1 } from './interactables/ValueDisplay2_1';
import { MoveableRectangle } from './interactables/MoveableRectangle';
import { MoveableCircle } from './interactables/MoveableCircle';
import {
	MoveableVerticalLine,
	type MoveableVerticalLineProps
} from './interactables/MoveableVerticalLine';
import {
	MoveableHorizontalLine,
	type MoveableHorizontalLineProps
} from './interactables/MoveableHorizontalLine';

type VisualObject =
	| PointLikeGraphic
	| LineLikeGraphic
	| AreaLikeGraphic
	| EquationColorMap
	| CompoundObject
	| VectorFieldVisualizer;
type Interactable =
	| DraggablePoint
	| ValueDisplay2_1
	| MoveableRectangle
	| MoveableCircle
	| MoveableVerticalLine
	| MoveableHorizontalLine;

export {
	Renderer,
	FormulaList,
	LineLikeStyleEditor,
	type LineLikeStyleEditorProps,
	Graph2D as Graph,
	type Graph2DConstructorProps as GraphConstructorProps,
	//
	Point,
	type LineSegment,
	LineSegmentPoints,
	LineSegmentValues,
	HorizontalLine,
	VerticalLine,
	PlacedVec2,
	//
	type Rectangle,
	Rectangle_Dimensions,
	Rectangle_Bounds,
	//
	Circle,
	//
	Polygon,
	//
	PointLikeGraphic,
	type PointStyle,
	type PointLikeGraphicObj,
	type PointLikeGraphicProps,
	//
	LineLikeGraphic,
	type LineStyle,
	type LineLikeGraphicObj,
	type LineLikeGraphicProps,
	//
	AreaLikeGraphic,
	type FillStyle,
	type AreaLikeGraphicObj,
	type AreaLikeGraphicProps,
	//
	EquationColorMap,
	//
	VectorFieldVisualizer,
	//
	CompoundObject,
	//
	type VisualObject,
	//
	DraggablePoint,
	ValueDisplay2_1,
	MoveableRectangle,
	MoveableCircle,
	MoveableVerticalLine,
	type MoveableVerticalLineProps,
	MoveableHorizontalLine,
	type MoveableHorizontalLineProps,
	type Interactable
};
