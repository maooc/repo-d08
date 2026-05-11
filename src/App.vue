<template>
  <div id="app">
    <Toolbar />
    <div class="main-content">
      <CanvasView />
      <PropertiesPanel />
    </div>
  </div>
</template>

<script setup lang="ts">
import Toolbar from '@/components/Toolbar.vue';
import CanvasView from '@/components/CanvasView.vue';
import PropertiesPanel from '@/components/PropertiesPanel.vue';
import { useEditor } from '@/composables/useEditor';

const { initializeWithSampleData } = useEditor();

initializeWithSampleData();
</script>
