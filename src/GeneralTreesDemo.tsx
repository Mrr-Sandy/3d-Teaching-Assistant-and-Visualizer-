import type { DemoControlProps } from './DemoControlsShutter'
import { UnitTwoBoard } from './course/tmc203/unit-2/UnitTwoBoard'

export function GeneralTreesDemo({
  isFullscreen,
  onToggleFullscreen,
  ...controlProps
}: DemoControlProps) {
  return (
    <UnitTwoBoard
      lessonId={200}
      videoMode="general-trees-full"
      isFullscreen={isFullscreen}
      onToggleFullscreen={onToggleFullscreen}
      {...controlProps}
    />
  )
}
