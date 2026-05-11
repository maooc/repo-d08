import { ref, computed } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import type { LayoutObject, ObjectType, Constraint, HistoryState } from '@/types';
import { defaultConstraint } from '@/types';
import { updateChildrenOnParentResize, isObjectInParent, isPointInObject, applyConstraints } from '@/utils/constraints';

const objects = ref<LayoutObject[]>([]);
const selectedObjectId = ref<string | null>(null);
const history = ref<HistoryState[]>([]);
const historyIndex = ref<number>(-1);

let objectCounter = { frame: 0, rectangle: 0, circle: 0, triangle: 0 };

export function useEditor() {
  const selectedObject = computed(() => {
    return objects.value.find(obj => obj.id === selectedObjectId.value) || null;
  });

  const canUndo = computed(() => historyIndex.value > 0);
  const canRedo = computed(() => historyIndex.value < history.value.length - 1);

  function saveToHistory() {
    if (historyIndex.value < history.value.length - 1) {
      history.value = history.value.slice(0, historyIndex.value + 1);
    }
    history.value.push({
      objects: JSON.parse(JSON.stringify(objects.value)),
      frameStates: []
    });
    historyIndex.value = history.value.length - 1;
  }

  function createObject(type: ObjectType, x: number, y: number, width: number, height: number): LayoutObject {
    objectCounter[type]++;
    const name = type === 'frame' 
      ? `Frame ${objectCounter[type]}`
      : type === 'rectangle'
      ? `Rect ${objectCounter[type]}`
      : type === 'circle'
      ? `Circle ${objectCounter[type]}`
      : `Triangle ${objectCounter[type]}`;

    return {
      id: uuidv4(),
      type,
      name,
      x,
      y,
      width,
      height,
      parentId: null,
      constraints: { ...defaultConstraint },
      originalX: x,
      originalY: y,
      originalWidth: width,
      originalHeight: height,
    };
  }

  function addObject(type: ObjectType, x: number, y: number, width: number, height: number) {
    saveToHistory();
    const newObject = createObject(type, x, y, width, height);
    objects.value.push(newObject);
    selectedObjectId.value = newObject.id;
  }

  function deleteObject(id: string) {
    saveToHistory();
    
    function deleteWithChildren(objectId: string) {
      const children = objects.value.filter(obj => obj.parentId === objectId);
      children.forEach(child => deleteWithChildren(child.id));
      objects.value = objects.value.filter(obj => obj.id !== objectId);
    }
    
    deleteWithChildren(id);
    
    if (selectedObjectId.value === id) {
      selectedObjectId.value = null;
    }
  }

  function selectObject(id: string | null) {
    selectedObjectId.value = id;
  }

  function updateObjectPosition(id: string, x: number, y: number) {
    const obj = objects.value.find(o => o.id === id);
    if (obj) {
      obj.x = x;
      obj.y = y;
    }
  }

  function updateObjectSize(id: string, width: number, height: number) {
    const obj = objects.value.find(o => o.id === id);
    if (obj) {
      if (obj.type === 'frame') {
        obj.width = width;
        obj.height = height;
        
        objects.value = updateChildrenOnParentResize(
          objects.value,
          id,
          width,
          height
        );
      } else {
        obj.width = width;
        obj.height = height;
      }
    }
  }

  function updateObjectConstraints(id: string, constraints: Partial<Constraint>) {
    saveToHistory();
    const obj = objects.value.find(o => o.id === id);
    if (obj) {
      obj.constraints = { ...obj.constraints, ...constraints };
      
      if (obj.parentId) {
        const parent = objects.value.find(o => o.id === obj.parentId);
        if (parent && parent.type === 'frame') {
          const { x, y, width, height } = applyConstraints(
            obj,
            parent,
            parent.width,
            parent.height
          );
          obj.x = x;
          obj.y = y;
          obj.width = width;
          obj.height = height;
        }
      }
    }
  }

  function setObjectParent(childId: string, parentId: string | null) {
    saveToHistory();
    const child = objects.value.find(o => o.id === childId);
    if (!child) return;

    if (parentId) {
      const parent = objects.value.find(o => o.id === parentId);
      if (parent && parent.type === 'frame') {
        const oldParent = child.parentId ? objects.value.find(o => o.id === child.parentId) : null;
        
        let globalX = child.x;
        let globalY = child.y;
        if (oldParent) {
          globalX += oldParent.x;
          globalY += oldParent.y;
        }
        
        child.originalX = globalX - parent.x;
        child.originalY = globalY - parent.y;
        child.originalWidth = child.width;
        child.originalHeight = child.height;
        child.parentId = parentId;
        child.x = child.originalX;
        child.y = child.originalY;
      }
    } else {
      const oldParent = child.parentId ? objects.value.find(o => o.id === child.parentId) : null;
      if (oldParent) {
        child.x += oldParent.x;
        child.y += oldParent.y;
      }
      child.parentId = null;
      child.originalX = child.x;
      child.originalY = child.y;
      child.originalWidth = child.width;
      child.originalHeight = child.height;
    }
  }

  function findObjectAtPoint(x: number, y: number): LayoutObject | null {
    const sortedObjects = [...objects.value].sort((a, b) => {
      if (a.type === 'frame' && b.type !== 'frame') return -1;
      if (a.type !== 'frame' && b.type === 'frame') return 1;
      return 0;
    });

    for (let i = sortedObjects.length - 1; i >= 0; i--) {
      const obj = sortedObjects[i];
      if (isPointInObject(x, y, obj)) {
        return obj;
      }
    }
    return null;
  }

  function findParentForObject(obj: LayoutObject): LayoutObject | null {
    const frames = objects.value.filter(o => o.type === 'frame' && o.id !== obj.id);
    for (const frame of frames) {
      if (isObjectInParent(obj, frame)) {
        return frame;
      }
    }
    return null;
  }

  function undo() {
    if (canUndo.value) {
      historyIndex.value--;
      const state = history.value[historyIndex.value];
      objects.value = JSON.parse(JSON.stringify(state.objects));
    }
  }

  function redo() {
    if (canRedo.value) {
      historyIndex.value++;
      const state = history.value[historyIndex.value];
      objects.value = JSON.parse(JSON.stringify(state.objects));
    }
  }

  function exportToJSON(): string {
    return JSON.stringify(objects.value, null, 2);
  }

  function importFromJSON(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        saveToHistory();
        objects.value = parsed;
        selectedObjectId.value = null;
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  }

  function initializeWithSampleData() {
    const frame1 = createObject('frame', 100, 100, 400, 300);
    const rect1 = createObject('rectangle', 50, 50, 100, 80);
    const circle1 = createObject('circle', 250, 100, 60, 60);
    
    rect1.parentId = frame1.id;
    rect1.originalX = 50;
    rect1.originalY = 50;
    rect1.originalWidth = 100;
    rect1.originalHeight = 80;
    rect1.constraints = { left: true, top: true, right: false, bottom: false, centerX: false, centerY: false, scale: false };
    
    circle1.parentId = frame1.id;
    circle1.originalX = 250;
    circle1.originalY = 100;
    circle1.originalWidth = 60;
    circle1.originalHeight = 60;
    circle1.constraints = { left: false, top: true, right: true, bottom: false, centerX: false, centerY: false, scale: false };
    
    objects.value = [frame1, rect1, circle1];
    saveToHistory();
  }

  return {
    objects,
    selectedObjectId,
    selectedObject,
    canUndo,
    canRedo,
    history,
    historyIndex,
    saveToHistory,
    createObject,
    addObject,
    deleteObject,
    selectObject,
    updateObjectPosition,
    updateObjectSize,
    updateObjectConstraints,
    setObjectParent,
    findObjectAtPoint,
    findParentForObject,
    undo,
    redo,
    exportToJSON,
    importFromJSON,
    initializeWithSampleData,
  };
}
