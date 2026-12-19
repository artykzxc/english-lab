import { mixed } from '../content/exercises.ts'
import { ids, taskTopics, type Exercise, type UnitId } from './model.ts'
import { shuffled } from './check.ts'

export const levels=['All levels','Foundation','Application','Production'] as const
export const stageOrder=(a:Exercise,b:Exercise)=>a.level-b.level

export function linkedTasks(unit:UnitId|0, level:number) {
  return mixed.filter(t=>(!unit||taskTopics(t).includes(unit))&&(!level||t.level===level)).sort(stageOrder)
}

// Every module gets one turn. Pick an unseen task before reusing a solved one.
// Sort within the three phases without shuffling a learner back to an easier task.
export function shortPath(seen:Set<string>) {
  const picks=shuffled(ids).map((id,i)=>{
    const level=i<2 ? 1 : i<5 ? 2 : 3
    const pool=shuffled(mixed.filter(t=>t.unit===id&&t.level===level))
    return pool.find(t=>!seen.has(t.id))??pool[0]
  })
  return picks
}
