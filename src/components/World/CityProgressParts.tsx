// SPDX-License-Identifier: AGPL-3.0-only
// What a visitor has learned in the City, on screen: a story's check question, and the counts of
// questions answered and places visited.
import { CheckYourself } from '@/components/grammar'
import { useCityProgressStore } from '@/store/useCityProgressStore'
import { ALL_BUILDINGS, CITY_BUILDINGS, type CityBuilding } from './cityBuildings'
import { cityProgress, storiesInBuilding } from './cityProgress'
import { questionForStory } from './cityStoryQuestions'

/** The story's check question, shown on its last step with any answer already given. Nothing for a story without one. */
export function StoryCheck({ storyId }: { storyId: string }) {
  const question = questionForStory(storyId)
  const recordAnswer = useCityProgressStore((s) => s.recordAnswer)
  const answer = useCityProgressStore((s) => s.answers[storyId])
  const setAnswer = useCityProgressStore((s) => s.setAnswer)
  if (!question) return null
  return (
    <div className="mt-3" data-story-check>
      <CheckYourself
        questions={[question]}
        showCount={false}
        caption="Check yourself"
        controller={{
          index: 0,
          onIndexChange: () => {},
          picked: { [question.id]: answer?.picked ?? [] },
          onPick: (_, picked) => setAnswer(storyId, { picked, checked: false }),
          checked: { [question.id]: answer?.checked ?? false },
          onCheck: () => {
            setAnswer(storyId, { picked: answer?.picked ?? [], checked: true })
            recordAnswer(storyId)
          },
          onRetry: () => setAnswer(storyId, { picked: [], checked: false }),
        }}
      />
    </div>
  )
}

/** "2 of 3 questions answered", for a building whose stories have questions. */
export function BuildingQuestionCount({ building }: { building: CityBuilding }) {
  const answered = useCityProgressStore((s) => s.answeredStoryIds)
  const visited = useCityProgressStore((s) => s.visitedBuildingIds)
  const [progress] = cityProgress(new Set(answered), new Set(visited), [building])
  if (progress.questions === 0) return null
  return (
    <span className="text-xs text-fg2" data-building-progress>
      {progress.answered} of {progress.questions}{' '}
      {progress.questions === 1 ? 'question' : 'questions'} answered
    </span>
  )
}

/** Every story with a question, counted once even if two buildings tell it. */
const QUESTION_STORY_IDS: ReadonlySet<string> = new Set(
  CITY_BUILDINGS.flatMap(storiesInBuilding)
    .map((s) => s.id)
    .filter((id) => questionForStory(id))
)
/** Every place of the City, the same number the City names when it opens. */
const BUILDING_IDS: ReadonlySet<string> = new Set(ALL_BUILDINGS.map((b) => b.id))

/** The whole City's counts, for Map controls. */
export function CityProgressLine() {
  const answered = useCityProgressStore((s) => s.answeredStoryIds)
  const visited = useCityProgressStore((s) => s.visitedBuildingIds)
  return (
    <p className="mb-2 text-xs text-fg2" data-city-progress>
      <span className="font-semibold text-foreground">Your progress:</span>{' '}
      {visited.filter((id) => BUILDING_IDS.has(id)).length} of {BUILDING_IDS.size} places visited ·{' '}
      {answered.filter((id) => QUESTION_STORY_IDS.has(id)).length} of {QUESTION_STORY_IDS.size}{' '}
      questions answered
    </p>
  )
}
