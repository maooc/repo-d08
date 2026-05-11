<template>
  <div class="properties-panel">
    <template v-if="selectedObject">
      <h3>属性面板</h3>
      
      <div class="property-group">
        <label>基本信息</label>
        <div class="property-row">
          <label>名称:</label>
          <input 
            type="text" 
            :value="selectedObject.name"
            @input="handleNameChange($event)"
          />
        </div>
        <div class="property-row">
          <label>类型:</label>
          <input 
            type="text" 
            :value="selectedObject.type"
            disabled
          />
        </div>
      </div>
      
      <div class="property-group">
        <label>位置与尺寸</label>
        <div class="property-row">
          <label>X:</label>
          <input 
            type="number" 
            :value="Math.round(selectedObject.x)"
            @input="handleXChange($event)"
          />
        </div>
        <div class="property-row">
          <label>Y:</label>
          <input 
            type="number" 
            :value="Math.round(selectedObject.y)"
            @input="handleYChange($event)"
          />
        </div>
        <div class="property-row">
          <label>宽度:</label>
          <input 
            type="number" 
            :value="Math.round(selectedObject.width)"
            @input="handleWidthChange($event)"
          />
        </div>
        <div class="property-row">
          <label>高度:</label>
          <input 
            type="number" 
            :value="Math.round(selectedObject.height)"
            @input="handleHeightChange($event)"
          />
        </div>
      </div>
      
      <div v-if="selectedObject.parentId" class="constraints-section">
        <h4>约束设置</h4>
        
        <div class="constraint-buttons">
          <button 
            class="constraint-btn"
            :class="{ active: selectedObject.constraints.left }"
            @click="toggleConstraint('left')"
          >
            左对齐 (Left)
          </button>
          <button 
            class="constraint-btn"
            :class="{ active: selectedObject.constraints.right }"
            @click="toggleConstraint('right')"
          >
            右对齐 (Right)
          </button>
          <button 
            class="constraint-btn"
            :class="{ active: selectedObject.constraints.top }"
            @click="toggleConstraint('top')"
          >
            上对齐 (Top)
          </button>
          <button 
            class="constraint-btn"
            :class="{ active: selectedObject.constraints.bottom }"
            @click="toggleConstraint('bottom')"
          >
            下对齐 (Bottom)
          </button>
          <button 
            class="constraint-btn"
            :class="{ active: selectedObject.constraints.centerX }"
            @click="toggleConstraint('centerX')"
          >
            水平居中 (Center X)
          </button>
          <button 
            class="constraint-btn"
            :class="{ active: selectedObject.constraints.centerY }"
            @click="toggleConstraint('centerY')"
          >
            垂直居中 (Center Y)
          </button>
          <button 
            class="constraint-btn"
            :class="{ active: selectedObject.constraints.scale }"
            @click="toggleConstraint('scale')"
            :style="{ gridColumn: 'span 2' }"
          >
            比例缩放 (Scale)
          </button>
        </div>
        
        <div class="constraint-margins">
          <div class="constraint-margin-item">
            <label>左边距</label>
            <input 
              type="number" 
              :value="Math.round(selectedObject.originalX)"
              @input="handleMarginChange('left', $event)"
            />
          </div>
          <div class="constraint-margin-item">
            <label>右边距</label>
            <input 
              type="number" 
              :value="Math.round(getRightMargin())"
              @input="handleMarginChange('right', $event)"
            />
          </div>
          <div class="constraint-margin-item">
            <label>上边距</label>
            <input 
              type="number" 
              :value="Math.round(selectedObject.originalY)"
              @input="handleMarginChange('top', $event)"
            />
          </div>
          <div class="constraint-margin-item">
            <label>下边距</label>
            <input 
              type="number" 
              :value="Math.round(getBottomMargin())"
              @input="handleMarginChange('bottom', $event)"
            />
          </div>
        </div>
      </div>
      
      <div v-else class="constraints-section">
        <h4>约束设置</h4>
        <p style="color: #999; font-size: 13px;">
          将对象拖入 Frame 容器后才能设置约束
        </p>
      </div>
      
      <div class="import-export-section">
        <h4>导入/导出</h4>
        <div class="import-export-buttons">
          <button class="import-export-btn primary" @click="handleExport">
            导出 JSON
          </button>
          <button class="import-export-btn" @click="handleImport">
            导入 JSON
          </button>
        </div>
        
        <div v-if="jsonPreview" class="json-preview">
          {{ jsonPreview }}
        </div>
        
        <input 
          ref="fileInput"
          type="file"
          accept=".json"
          style="display: none;"
          @change="handleFileSelect($event)"
        />
      </div>
    </template>
    
    <template v-else>
      <div class="no-selection">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
          <circle cx="8.5" cy="8.5" r="1.5"></circle>
          <polyline points="21 15 16 10 5 21"></polyline>
        </svg>
        <p>请选择一个对象</p>
        <p style="font-size: 12px; margin-top: 8px;">
          或使用工具栏创建新对象
        </p>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { Constraint } from '@/types';
import { useEditor } from '@/composables/useEditor';

const {
  selectedObject,
  objects,
  updateObjectConstraints,
  updateObjectPosition,
  updateObjectSize,
  saveToHistory,
  exportToJSON,
  importFromJSON,
} = useEditor();

const fileInput = ref<HTMLInputElement | null>(null);
const jsonPreview = ref<string>('');

function getRightMargin(): number {
  if (!selectedObject.value || !selectedObject.value.parentId) return 0;
  const parent = objects.value.find(o => o.id === selectedObject.value!.parentId);
  if (!parent) return 0;
  return parent.originalWidth - (selectedObject.value.originalX + selectedObject.value.originalWidth);
}

function getBottomMargin(): number {
  if (!selectedObject.value || !selectedObject.value.parentId) return 0;
  const parent = objects.value.find(o => o.id === selectedObject.value!.parentId);
  if (!parent) return 0;
  return parent.originalHeight - (selectedObject.value.originalY + selectedObject.value.originalHeight);
}

function handleNameChange(event: Event) {
  const input = event.target as HTMLInputElement;
  if (selectedObject.value) {
    saveToHistory();
    selectedObject.value.name = input.value;
  }
}

function handleXChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const value = parseFloat(input.value);
  if (selectedObject.value && !isNaN(value)) {
    saveToHistory();
    updateObjectPosition(selectedObject.value.id, value, selectedObject.value.y);
  }
}

function handleYChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const value = parseFloat(input.value);
  if (selectedObject.value && !isNaN(value)) {
    saveToHistory();
    updateObjectPosition(selectedObject.value.id, selectedObject.value.x, value);
  }
}

function handleWidthChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const value = parseFloat(input.value);
  if (selectedObject.value && !isNaN(value)) {
    saveToHistory();
    updateObjectSize(selectedObject.value.id, value, selectedObject.value.height);
  }
}

function handleHeightChange(event: Event) {
  const input = event.target as HTMLInputElement;
  const value = parseFloat(input.value);
  if (selectedObject.value && !isNaN(value)) {
    saveToHistory();
    updateObjectSize(selectedObject.value.id, selectedObject.value.width, value);
  }
}

function toggleConstraint(key: keyof Constraint) {
  if (!selectedObject.value) return;
  
  const currentValue = selectedObject.value.constraints[key];
  const newConstraints = { ...selectedObject.value.constraints };
  newConstraints[key] = !currentValue;
  
  if (key === 'left' || key === 'right') {
    if (newConstraints[key]) {
      newConstraints.centerX = false;
    }
  }
  if (key === 'top' || key === 'bottom') {
    if (newConstraints[key]) {
      newConstraints.centerY = false;
    }
  }
  if (key === 'centerX' && newConstraints.centerX) {
    newConstraints.left = false;
    newConstraints.right = false;
  }
  if (key === 'centerY' && newConstraints.centerY) {
    newConstraints.top = false;
    newConstraints.bottom = false;
  }
  
  updateObjectConstraints(selectedObject.value.id, newConstraints);
}

function handleMarginChange(side: 'left' | 'right' | 'top' | 'bottom', event: Event) {
  const input = event.target as HTMLInputElement;
  const value = parseFloat(input.value);
  
  if (!selectedObject.value || !selectedObject.value.parentId || isNaN(value)) return;
  
  const parent = objects.value.find(o => o.id === selectedObject.value!.parentId);
  if (!parent) return;
  
  saveToHistory();
  
  const obj = selectedObject.value;
  
  if (side === 'left') {
    obj.originalX = value;
    obj.x = value;
  } else if (side === 'right') {
    const newWidth = parent.originalWidth - obj.originalX - value;
    if (newWidth > 0) {
      obj.originalWidth = newWidth;
      obj.width = newWidth;
    }
  } else if (side === 'top') {
    obj.originalY = value;
    obj.y = value;
  } else if (side === 'bottom') {
    const newHeight = parent.originalHeight - obj.originalY - value;
    if (newHeight > 0) {
      obj.originalHeight = newHeight;
      obj.height = newHeight;
    }
  }
}

function handleExport() {
  jsonPreview.value = exportToJSON();
  
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(jsonPreview.value);
  const downloadAnchorNode = document.createElement('a');
  downloadAnchorNode.setAttribute('href', dataStr);
  downloadAnchorNode.setAttribute('download', 'layout.json');
  document.body.appendChild(downloadAnchorNode);
  downloadAnchorNode.click();
  downloadAnchorNode.remove();
}

function handleImport() {
  if (fileInput.value) {
    fileInput.value.click();
  }
}

function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      jsonPreview.value = content;
      importFromJSON(content);
    };
    reader.readAsText(file);
  }
  
  if (fileInput.value) {
    fileInput.value.value = '';
  }
}
</script>
