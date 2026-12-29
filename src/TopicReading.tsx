import { ArrowRight, PencilRuler } from 'lucide-react'
import { CourseBar, href, unitNames } from './coursePages'
import { tmcCourse, definition } from './tmcCourse'
import { examples, guides } from './course/tmc203/unit-1'
export function TopicReading({ u, t }: { u: number; t: number }) {
  const topic = tmcCourse.units[u].topics[t],
    d = topic.lessonId === undefined ? undefined : definition(topic.lessonId)
  const [description, cost, hint] = d
    ? [d.explanation, d.cost, d.hint]
    : guides[topic.unitOneTopic ?? t]
  return (
    <div className="app course-index">
      <CourseBar u={u} t={t} view="lesson" />
      <div className="course-scroll">
        <article className="reading">
          <a className="course-kicker" href={href('unit', u)}>
            Unit {u + 1} � {unitNames[u]}
          </a>
          <h1>{topic.title}</h1>
          <p className="reading-lead">{description}</p>
          <div className="reading-demo">
            <PencilRuler />
            <div>
              <h2>Try it on the board</h2>
              <p>{hint}</p>
              <code>{d?.example ?? examples[topic.unitOneTopic ?? t]}</code>
            </div>
          </div>
          <a className="open-board" href={href('playground', u, t)}>
            Open playground <ArrowRight />
          </a>
          <section>
            <h2>Complexity</h2>
            <p>{cost}</p>
          </section>
          {t + 1 < tmcCourse.units[u].topics.length &&
            tmcCourse.units[u].topics[t + 1].unitOneTopic !== 13 && (
              <a className="next-topic" href={href('lesson', u, t + 1)}>
                Next topic � {tmcCourse.units[u].topics[t + 1].title} <ArrowRight />
              </a>
            )}
        </article>
      </div>
    </div>
  )
}
