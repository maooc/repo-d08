<template>
  <div class="canvas-container" @click="handleCanvasClick">
    <div class="canvas-wrapper">
      <div class="canvas" ref="canvasRef">
        <template v-for="obj in sortedObjects" :key="obj.id">
          <div
            :class="['canvas-object', obj.type, { selected: isSelected(obj.id) }]"
            :style="getObjectStyle(obj)"
            @mousedown="handleObjectMouseDown($event, obj)"
            @click.stop
          >
            <div class="canvas-object-label">{{ obj.name }}</div>
            
            <template v-if="isSelected(obj.id) && obj.type === 'frame'">
              <div class="resize-handle nw" @mousedown.stop="handleResizeStart($event, obj, 'nw')"></div>
              <div class="resize-handle ne" @mousedown.stop="handleResizeStart($event, obj, 'ne')"></div>
              <div class="resize-handle sw" @mousedown.stop="handleResizeStart($event, obj, 'sw')"></div>
              <div class="resize-handle se" @mousedown.stop="handleResizeStart($event, obj, 'se')"></div>
              <div class="resize-handle n" @mousedown.stop="handleResizeStart($event, obj, 'n')"></div>
              <div class="resize-handle s" @mousedown.stop="handleResizeStart($event, obj, 's')"></div>
              <div class="resize-handle w" @mousedown.stop="handleResizeStart($event, obj, 'w')"></div>
              <div class="resize-handle e" @mousedown.stop="handleResizeStart($event, obj, 'e')"></div>
            </template>
          </div>
        </template>
        
        <template v-if="selectedObjectWithParent">
          <DistanceAnnotations 
          :object="selectedObjectWithParent.object"
          :parent="selectedObjectWithParent.parent"
          :canvasOffset="{ x: 0, y: 0 }"
          />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import type { LayoutObject } from '@/types';
import { useEditor } from '@/composables/useEditor';
import DistanceAnnotations from './DistanceAnnotations.vue';

const {
  objects,
  selectedObjectId,
  selectObject,
  updateObjectPosition,
  updateObjectSize,
  saveToHistory,
  setObjectParent,
} = useEditor();

const canvasRef = ref<HTMLDivElement | null>(null);

interface DragState {
  isDragging: boolean;
  object: LayoutObject | null;
  startX: number;
  startY: number;
  startObjX: number;
  startObjY: number;
  startGlobalX: number;
  startGlobalY: number;
  originalParentId: string | null;
}

interface ResizeState {
  isResizing: boolean;
  object: LayoutObject | null;
  direction: string;
  startX: number;
  startY: number;
  startWidth: number;
  startHeight: number;
  startObjX: number;
  startObjY: number;
}

const dragState = ref<DragState>({
  isDragging: false,
  object: null,
  startX: 0,
  startY: 0,
  startObjX: 0,
  startObjY: 0,
  startGlobalX: 0,
  startGlobalY: 0,
  originalParentId: null,
});

const resizeState = ref<ResizeState>({
  isResizing: false,
  object: null,
  direction: '',
  startX: 0,
  startY: 0,
  startWidth: 0,
  startHeight: 0,
  startObjX: 0,
  startObjY: 0,
});

const sortedObjects = computed(() => {
  return [...objects.value].sort((a, b) => {
    if (a.type === 'frame' && b.type !== 'frame') return -1;
    if (a.type !== 'frame' && b.type === 'frame') return 1;
    return 0;
  });
});

const selectedObjectWithParent = computed(() => {
  if (!selectedObjectId.value) return null;
  const obj = objects.value.find(o => o.id === selectedObjectId.value);
  if (!obj || !obj.parentId) return null;
  const parent = objects.value.find(o => o.id === obj.parentId);
  if (!parent) return null;
  return { object: obj, parent };
});

function isSelected(id: string): boolean {
  return selectedObjectId.value === id;
}

function getObjectStyle(obj: LayoutObject): Record<string, string> {
  let x = obj.x;
  let y = obj.y;
  
  if (obj.parentId) {
    const parent = objects.value.find(o => o.id === obj.parentId);
    if (parent) {
      x += parent.x;
      y += parent.y;
    }
  }
  
  if (obj.type === 'triangle') {
    return {
      left: `${x}px`,
      top: `${y}px`,
      borderLeft: `${obj.width / 2}px solid transparent`,
      borderRight: `${obj.width / 2}px solid transparent`,
      borderBottom: `${obj.height}px solid #ffeb3b`,
    };
  }
  
  return {
    left: `${x}px`,
    top: `${y}px`,
    width: `${obj.width}px`,
    height: `${obj.height}px`,
  };
}

function getCanvasCoordinates(event: MouseEvent): { x: number; y: number } {
  if (!canvasRef.value) return { x: 0, y: 0 };
  const rect = canvasRef.value.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

function handleCanvasClick() {
  selectObject(null);
}

function getGlobalPosition(obj: LayoutObject): { x: number; y: number } {
  let x = obj.x;
  let y = obj.y;
  
  if (obj.parentId) {
    const parent = objects.value.find(o => o.id === obj.parentId);
    if (parent) {
      x += parent.x;
      y += parent.y;
    }
  }
  
  return { x, y };
}

function handleObjectMouseDown(event: MouseEvent, obj: LayoutObject) {
  event.preventDefault();
  selectObject(obj.id);
  
  const coords = getCanvasCoordinates(event);
  const globalPos = getGlobalPosition(obj);
  
  dragState.value = {
    isDragging: true,
    object: obj,
    startX: coords.x,
    startY: coords.y,
    startObjX: obj.x,
    startObjY: obj.y,
    startGlobalX: globalPos.x,
    startGlobalY: globalPos.y,
    originalParentId: obj.parentId,
  };
}

function handleResizeStart(event: MouseEvent, obj: LayoutObject, direction: string) {
  event.preventDefault();
  
  const coords = getCanvasCoordinates(event);
  
  resizeState.value = {
    isResizing: true,
    object: obj,
    direction,
    startX: coords.x,
    startY: coords.y,
    startWidth: obj.width,
    startHeight: obj.height,
    startObjX: obj.x,
    startObjY: obj.y,
  };
  
  saveToHistory();
}

function handleMouseMove(event: MouseEvent) {
  if (dragState.value.isDragging && dragState.value.object) {
    const coords = getCanvasCoordinates(event);
    const dx = coords.x - dragState.value.startX;
    const dy = coords.y - dragState.value.startY;
    
    const newGlobalX = dragState.value.startGlobalX + dx;
    const newGlobalY = dragState.value.startGlobalY + dy;
    
    const obj = dragState.value.object;
    
    if (obj.parentId) {
      const parent = objects.value.find(o => o.id === obj.parentId);
      if (parent) {
        const newX = newGlobalX - parent.x;
        const newY = newGlobalY - parent.y;
        updateObjectPosition(obj.id, newX, newY);
      } else {
        updateObjectPosition(obj.id, newGlobalX, newGlobalY);
      }
    } else {
      updateObjectPosition(obj.id, newGlobalX, newGlobalY);
    }
  }
  
  if (resizeState.value.isResizing && resizeState.value.object) {
    const coords = getCanvasCoordinates(event);
    const dx = coords.x - resizeState.value.startX;
    const dy = coords.y - resizeState.value.startY;
    
    let newWidth = resizeState.value.startWidth;
    let newHeight = resizeState.value.startHeight;
    let newX = resizeState.value.startObjX;
    let newY = resizeState.value.startObjY;
    
    const dir = resizeState.value.direction;
    
    if (dir.includes('e')) {
      newWidth = Math.max(50, resizeState.value.startWidth + dx);
    }
    if (dir.includes('w')) {
      newWidth = Math.max(50, resizeState.value.startWidth - dx);
      if (newWidth !== resizeState.value.startWidth) {
        newX = resizeState.value.startObjX + (resizeState.value.startWidth - newWidth);
      }
    }
    if (dir.includes('s')) {
      newHeight = Math.max(50, resizeState.value.startHeight + dy);
    }
    if (dir.includes('n')) {
      newHeight = Math.max(50, resizeState.value.startHeight - dy);
      if (newHeight !== resizeState.value.startHeight) {
        newY = resizeState.value.startObjY + (resizeState.value.startHeight - newHeight);
      }
    }
    
    if (resizeState.value.direction !== 'nw' && 
        resizeState.value.direction !== 'sw' &&
        resizeState.value.direction !== 'ne' &&
        resizeState.value.direction !== 'se') {
      updateObjectPosition(resizeState.value.object.id, newX, newY);
    }
    updateObjectSize(resizeState.value.object.id, newWidth, newHeight);
  }
}

function isPointInRect(
  x: number,
  y: number,
  rectX: number,
  rectY: number,
  rectWidth: number,
  rectHeight: number
): boolean {
  return (
    x >= rectX &&
    x <= rectX + rectWidth &&
    y >= rectY &&
    y <= rectY + rectHeight
  );
}

function isObjectCompletelyInFrame(
  objGlobalX: number,
  objGlobalY: number,
  objWidth: number,
  objHeight: number,
  frame: LayoutObject
): boolean {
  return (
    isPointInRect(objGlobalX, objGlobalY, frame.x, frame.y, frame.width, frame.height) &&
    isPointInRect(objGlobalX + objWidth, objGlobalY, frame.x, frame.y, frame.width, frame.height) &&
    isPointInRect(objGlobalX, objGlobalY + objHeight, frame.x, frame.y, frame.width, frame.height) &&
    isPointInRect(objGlobalX + objWidth, objGlobalY + objHeight, frame.x, frame.y, frame.width, frame.height)
  );
}

function findFrameForObject(obj: LayoutObject): LayoutObject | null {
  const globalPos = getGlobalPosition(obj);
  const frames = objects.value.filter(o => o.type === 'frame' && o.id !== obj.id);
  
  for (const frame of frames) {
    if (isObjectCompletelyInFrame(
      globalPos.x,
      globalPos.y,
      obj.width,
      obj.height,
      frame
    )) {
      return frame;
    }
  }
  
  return null;
}

function handleMouseUp() {
  if (dragState.value.isDragging && dragState.value.object) {
    const obj = dragState.value.object;
    
    if (obj.type !== 'frame') {
      const targetFrame = findFrameForObject(obj);
      
      if (targetFrame) {
        if (obj.parentId !== targetFrame.id) {
          setObjectParent(obj.id, targetFrame.id);
        }
      } else {
        if (obj.parentId) {
          setObjectParent(obj.id, null);
        }
      }
    }
    
    dragState.value.isDragging = false;
    dragState.value.object = null;
  }
  
  if (resizeState.value.isResizing) {
    resizeState.value.isResizing = false;
    resizeState.value.object = null;
  }
}

onMounted(() => {
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseup', handleMouseUp);
});

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove);
  window.removeEventListener('mouseup', handleMouseUp);
});
</script>
