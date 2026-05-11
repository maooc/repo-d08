export type ObjectType = 'frame' | 'rectangle' | 'circle' | 'triangle';

export interface Constraint {
  left: boolean;
  right: boolean;
  top: boolean;
  bottom: boolean;
  centerX: boolean;
  centerY: boolean;
  scale: boolean;
}

export interface LayoutObject {
  id: string;
  type: ObjectType;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  parentId: string | null;
  constraints: Constraint;
  originalX: number;
  originalY: number;
  originalWidth: number;
  originalHeight: number;
}

export interface FrameState {
  id: string;
  originalWidth: number;
  originalHeight: number;
  currentWidth: number;
  currentHeight: number;
}

export interface HistoryState {
  objects: LayoutObject[];
  frameStates: FrameState[];
}

export interface EditorState {
  objects: LayoutObject[];
  selectedObjectId: string | null;
  history: HistoryState[];
  historyIndex: number;
}

export const defaultConstraint: Constraint = {
  left: true,
  right: false,
  top: true,
  bottom: false,
  centerX: false,
  centerY: false,
  scale: false,
};