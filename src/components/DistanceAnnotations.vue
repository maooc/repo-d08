<template>
  <div v-if="distances">
    <div
      v-if="object.constraints.left"
      class="distance-label left"
      :style="getLeftLabelStyle"
    >
      {{ Math.round(distances.left) }}px
    </div>
    
    <div
      v-if="object.constraints.right"
      class="distance-label right"
      :style="getRightLabelStyle"
    >
      {{ Math.round(distances.right) }}px
    </div>
    
    <div
      v-if="object.constraints.top"
      class="distance-label top"
      :style="getTopLabelStyle"
    >
      {{ Math.round(distances.top) }}px
    </div>
    
    <div
      v-if="object.constraints.bottom"
      class="distance-label bottom"
      :style="getBottomLabelStyle"
    >
      {{ Math.round(distances.bottom) }}px
    </div>
    
    <div
      v-if="object.constraints.left"
      class="distance-line"
      :style="getLeftLineStyle"
    ></div>
    
    <div
      v-if="object.constraints.right"
      class="distance-line"
      :style="getRightLineStyle"
    ></div>
    
    <div
      v-if="object.constraints.top"
      class="distance-line"
      :style="getTopLineStyle"
    ></div>
    
    <div
      v-if="object.constraints.bottom"
      class="distance-line"
      :style="getBottomLineStyle"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { LayoutObject } from '@/types';
import { calculateDistancesToParent } from '@/utils/constraints';

interface Props {
  object: LayoutObject;
  parent: LayoutObject;
  canvasOffset: { x: number; y: number };
}

const props = defineProps<Props>();

const distances = computed(() => {
  return calculateDistancesToParent(props.object, props.parent);
});

const objectGlobalX = computed(() => {
  return props.object.x + (props.parent ? props.parent.x : 0);
});

const objectGlobalY = computed(() => {
  return props.object.y + (props.parent ? props.parent.y : 0);
});

const parentGlobalX = computed(() => {
  return props.parent.x;
});

const parentGlobalY = computed(() => {
  return props.parent.y;
});

const getLeftLabelStyle = computed(() => ({
  left: `${parentGlobalX.value + props.canvasOffset.x - 50}px`,
  top: `${objectGlobalY.value + props.canvasOffset.y + props.object.height / 2}px`,
}));

const getRightLabelStyle = computed(() => ({
  left: `${parentGlobalX.value + props.canvasOffset.x + props.parent.width + 10}px`,
  top: `${objectGlobalY.value + props.canvasOffset.y + props.object.height / 2}px`,
}));

const getTopLabelStyle = computed(() => ({
  left: `${objectGlobalX.value + props.canvasOffset.x + props.object.width / 2}px`,
  top: `${parentGlobalY.value + props.canvasOffset.y - 25}px`,
}));

const getBottomLabelStyle = computed(() => ({
  left: `${objectGlobalX.value + props.canvasOffset.x + props.object.width / 2}px`,
  top: `${parentGlobalY.value + props.canvasOffset.y + props.parent.height + 10}px`,
}));

const getLeftLineStyle = computed(() => ({
  left: `${parentGlobalX.value + props.canvasOffset.x}px`,
  top: `${objectGlobalY.value + props.canvasOffset.y + props.object.height / 2}px`,
  width: `${objectGlobalX.value - parentGlobalX.value}px`,
  height: '1px',
}));

const getRightLineStyle = computed(() => ({
  left: `${objectGlobalX.value + props.canvasOffset.x + props.object.width}px`,
  top: `${objectGlobalY.value + props.canvasOffset.y + props.object.height / 2}px`,
  width: `${(parentGlobalX.value + props.parent.width) - (objectGlobalX.value + props.object.width)}px`,
  height: '1px',
}));

const getTopLineStyle = computed(() => ({
  left: `${objectGlobalX.value + props.canvasOffset.x + props.object.width / 2}px`,
  top: `${parentGlobalY.value + props.canvasOffset.y}px`,
  width: '1px',
  height: `${objectGlobalY.value - parentGlobalY.value}px`,
}));

const getBottomLineStyle = computed(() => ({
  left: `${objectGlobalX.value + props.canvasOffset.x + props.object.width / 2}px`,
  top: `${objectGlobalY.value + props.canvasOffset.y + props.object.height}px`,
  width: '1px',
  height: `${(parentGlobalY.value + props.parent.height) - (objectGlobalY.value + props.object.height)}px`,
}));
</script>
