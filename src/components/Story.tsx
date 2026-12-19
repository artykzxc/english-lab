import { StoryScene } from '../art/StoryScene.tsx'
import { stories, storyTask, type Stage } from '../content/stories.ts'
import { getUnit } from '../content/course.ts'
import { type UnitId } from '../engine/model.ts'
import { Both } from './ui.tsx'

export function StoryFigure({unit,view,onChange}: {unit:UnitId;view:number;onChange:(n:number)=>void}) {
  const story=stories[unit]
  return <figure className="story-figure">
    <StoryScene unit={unit} view={view}/>
    <div className="story-views" role="group" aria-label="Inspect the scene">
      {story.views.map((label,i)=><button key={label} type="button" aria-pressed={view===i} onClick={()=>onChange(i)}>{label}</button>)}
    </div>
    <figcaption aria-live="polite"><Both text={story.observations[view]}/></figcaption>
  </figure>
}
export function StoryPrompt({unit,step}: {unit:UnitId;step:Stage}) {
  const challenge=storyTask(unit,step)
  return <div className="story-prompt">
    <div className="story-topics">
      {[unit,...challenge.links].map(id=><span key={id}>{getUnit(id).topic}</span>)}
    </div>
    <h3><Both text={challenge.prompt}/></h3>
  </div>
}
