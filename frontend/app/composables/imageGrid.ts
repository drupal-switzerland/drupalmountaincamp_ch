import type { ComputedRef, InjectionKey } from 'vue'

export type ImageGridShape = 'original' | 'landscape' | 'square'

export type ImageGridItemHeading = 'h2' | 'h3'

export type ImageGridContext = {
  shape: ImageGridShape
  itemHeading: ImageGridItemHeading
}

/** Provided by the image grid paragraph to its items. */
export const IMAGE_GRID: InjectionKey<ComputedRef<ImageGridContext>> =
  Symbol('imageGrid')
