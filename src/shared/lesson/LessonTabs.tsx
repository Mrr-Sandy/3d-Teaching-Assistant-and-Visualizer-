export function LessonTabs({
  slides, current, onSelect,
}: {
  slides: readonly { id: string; tab: string }[]
  current: number
  onSelect: (index: number) => void
}) {
  return (
    <div className="bt-tabs" role="tablist" aria-label="Lesson slides">
      {slides.map((slide, index) => (
        <button
          key={slide.id}
          role="tab"
          aria-selected={index === current}
          onClick={() => onSelect(index)}
        >
          {index + 1}. {slide.tab}
        </button>
      ))}
    </div>
  )
}
