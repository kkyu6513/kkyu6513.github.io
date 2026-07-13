/**
 * Shared serialization schema used by both the rendering backend and the
 * Figma plugin. The backend produces a `LayerNode` tree; the plugin walks the
 * tree and materializes Figma scene nodes from it.
 *
 * All coordinates are absolute (viewport space, top-left origin) in CSS pixels.
 * The plugin converts them to positions relative to each node's parent frame.
 */

export interface RGBA {
  r: number; // 0..1
  g: number; // 0..1
  b: number; // 0..1
  a: number; // 0..1
}

export interface SolidFill {
  type: "SOLID";
  color: RGBA;
}

export interface ImageFill {
  type: "IMAGE";
  /** base64-encoded image bytes (no data: prefix) filled in by the backend. */
  imageBase64: string;
  scaleMode: "FILL" | "FIT";
}

export interface GradientStop {
  position: number; // 0..1
  color: RGBA;
}

export interface LinearGradientFill {
  type: "GRADIENT_LINEAR";
  stops: GradientStop[];
  /** rotation of the gradient in degrees (CSS angle). */
  angle: number;
}

export type Fill = SolidFill | ImageFill | LinearGradientFill;

export interface Stroke {
  color: RGBA;
  weight: number;
}

export interface Shadow {
  type: "DROP_SHADOW" | "INNER_SHADOW";
  color: RGBA;
  offsetX: number;
  offsetY: number;
  blur: number;
  spread: number;
}

export type TextAlign = "LEFT" | "CENTER" | "RIGHT" | "JUSTIFIED";
export type LayerType = "FRAME" | "TEXT";

export interface LayerNode {
  type: LayerType;
  name: string;

  x: number;
  y: number;
  width: number;
  height: number;

  fills?: Fill[];
  strokes?: Stroke[];
  /** [topLeft, topRight, bottomRight, bottomLeft] in px. */
  cornerRadius?: [number, number, number, number];
  opacity?: number;
  effects?: Shadow[];
  clipsContent?: boolean;

  // --- text-only ---
  characters?: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: number;
  fontStyle?: "normal" | "italic";
  letterSpacing?: number; // px
  lineHeight?: number; // px, 0 = auto
  textColor?: RGBA;
  textAlign?: TextAlign;

  children?: LayerNode[];
}

export interface ImportResult {
  /** Human-readable page title, used as the root frame name. */
  title: string;
  width: number;
  height: number;
  root: LayerNode;
}
