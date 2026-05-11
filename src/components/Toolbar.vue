<template>
  <div class="toolbar">
    <span style="font-weight: 600; margin-right: 16px;">约束布局编辑器</span>
    
    <div style="height: 24px; width: 1px; background-color: #ddd; margin: 0 8px;"></div>
    
    <button 
      class="toolbar-btn"
      @click="createFrame"
    >
      创建 Frame
    </button>
    <button 
      class="toolbar-btn"
      @click="createRectangle"
    >
      创建矩形
    </button>
    <button 
      class="toolbar-btn"
      @click="createCircle"
    >
      创建圆形
    </button>
    <button 
      class="toolbar-btn"
      @click="createTriangle"
    >
      创建三角形
    </button>
    
    <div style="height: 24px; width: 1px; background-color: #ddd; margin: 0 8px;"></div>
    
    <button 
      class="toolbar-btn"
      :disabled="!canUndo"
      @click="handleUndo"
    >
      撤销 (Ctrl+Z)
    </button>
    <button 
      class="toolbar-btn"
      :disabled="!canRedo"
      @click="handleRedo"
    >
      重做 (Ctrl+Y)
    </button>
    
    <div style="height: 24px; width: 1px; background-color: #ddd; margin: 0 8px;"></div>
    
    <button 
      class="toolbar-btn"
      :disabled="!selectedObjectId"
      @click="handleDelete"
    >
      删除 (Delete)
    </button>
    
    <div style="flex: 1;"></div>
    
    <button 
      class="toolbar-btn"
      @click="loadSampleData"
    >
      加载示例数据
    </button>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { useEditor } from '@/composables/useEditor';

const {
  addObject,
  deleteObject,
  selectedObjectId,
  canUndo,
  canRedo,
  undo,
  redo,
  initializeWithSampleData,
} = useEditor();

let nextX = 200;
let nextY = 200;

function createFrame() {
  addObject('frame', nextX, nextY, 300, 200);
  nextX += 20;
  nextY += 20;
}

function createRectangle() {
  addObject('rectangle', nextX, nextY, 100, 80);
  nextX += 20;
  nextY += 20;
}

function createCircle() {
  addObject('circle', nextX, nextY, 60, 60);
  nextX += 20;
  nextY += 20;
}

function createTriangle() {
  addObject('triangle', nextX, nextY, 80, 80);
  nextX += 20;
  nextY += 20;
}

function handleDelete() {
  if (selectedObjectId.value) {
    deleteObject(selectedObjectId.value);
  }
}

function handleUndo() {
  undo();
}

function handleRedo() {
  redo();
}

function loadSampleData() {
  initializeWithSampleData();
  nextX = 200;
  nextY = 200;
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey) {
    if (event.key === 'z') {
      event.preventDefault();
      if (event.shiftKey) {
        handleRedo();
      } else {
        handleUndo();
      }
    } else if (event.key === 'y') {
      event.preventDefault();
      handleRedo();
    }
  } else if (event.key === 'Delete' || event.key === 'Backspace') {
    if (selectedObjectId.value) {
      const tagName = (event.target as HTMLElement)?.tagName;
      if (tagName !== 'INPUT' && tagName !== 'TEXTAREA') {
        event.preventDefault();
        handleDelete();
      }
    }
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
});
</script>
