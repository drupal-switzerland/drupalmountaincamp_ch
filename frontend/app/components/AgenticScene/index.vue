<template>
  <div class="agentic-scene pointer-events-none" aria-hidden="true">
    <svg
      v-for="scene in SCENES"
      :key="scene.key"
      :viewBox="scene.viewBox"
      :class="scene.key === 'wide' ? 'hidden sm:block' : 'sm:hidden'"
      class="block h-auto w-full"
      focusable="false"
    >
      <g v-for="peak in scene.peaks" :key="peak.outline">
        <polygon
          :points="peak.light"
          :fill="peak.isFar ? SCENE_COLOURS.farLight : SCENE_COLOURS.light"
        />
        <polygon
          :points="peak.shade"
          :fill="peak.isFar ? SCENE_COLOURS.farShade : SCENE_COLOURS.shade"
        />
        <polygon :points="peak.snow" :fill="SCENE_COLOURS.snow" />
        <polygon :points="peak.snowShade" :fill="SCENE_COLOURS.snowShade" />
        <polyline
          :points="peak.outline"
          fill="none"
          :stroke="SCENE_COLOURS.outline"
          :stroke-width="scene.outlineWidth"
          stroke-linejoin="round"
        />
      </g>
      <polygon :points="scene.ground" :fill="SCENE_COLOURS.ground" />
      <g v-for="figure in scene.figures" :key="figure.image">
        <ellipse v-bind="figure.shadow" :fill="SCENE_COLOURS.snowShade" />
        <image
          :href="`/images/home/${figure.image}.webp`"
          :x="figure.x"
          :y="figure.y"
          :width="figure.width"
          :height="figure.height"
        />
      </g>
    </svg>
  </div>
</template>

<script lang="ts" setup>
import { SCENES, SCENE_COLOURS } from '~/helpers/agenticScene'
</script>
