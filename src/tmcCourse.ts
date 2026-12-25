import { unitOne } from './unitOne'
import { unitTwo } from './unitTwo'
import { unitThree } from './unitThree'
import { unitFour } from './unitFour'
import { unitFive } from './unitFive'
import type { Course } from './syllabus'
export const laterUnits = [unitTwo, unitThree, unitFour, unitFive]
export const tmcCourse: Course = {
  title: unitOne.title,
  units: [
    ...unitOne.units,
    ...laterUnits.map((lessons, i) => ({
      title: 'Unit ' + (i + 2),
      topics: lessons.map((d, j) => ({
        title: d.title,
        model: 'Notes' as const,
        subtopics: [],
        lessonId: (i + 2) * 100 + j,
      })),
    })),
  ],
}
export function definition(id: number) {
  return laterUnits[Math.floor(id / 100) - 2]?.[id % 100]
}
export function upgradeCourse(course: Course): Course {
  const first = course.units[0]
  if (
    (course.title !== unitOne.title &&
      course.title !== 'Data Structure' &&
      course.title !== 'TMC 203 · Data Structures') ||
    first.topics.length !== unitOne.units[0].topics.length ||
    !first.topics.every((t, i) => t.unitOneTopic === i && t.title === unitOne.units[0].topics[i].title)
  )
    return course
  return {
    ...course,
    title: unitOne.title,
    units: course.units.length === 1 ? [first, ...tmcCourse.units.slice(1)] : course.units,
  }
}
