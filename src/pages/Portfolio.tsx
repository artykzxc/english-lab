import { useState } from 'react'
import { type UnitId } from '../engine/model.ts'
import { byTask } from '../content/exercises.ts'
import { workbookFile } from '../engine/assets.ts'
import { ArrowRight, Download, FileText, NotebookPen, Printer } from 'lucide-react'
import { Engraving } from '../art/Engraving.tsx'
import { PageHead, Russian, UnitSelect } from '../components/ui.tsx'
import { useApp } from '../components/context.tsx'
import { RevisionEditor } from '../components/Revision.tsx'
import { ownWork, revised, writingKey, when } from '../engine/progress.ts'
import { AcademicFields } from './Settings.tsx'
import { ResponseDetail, TestResult } from './Assessment.tsx'

export function Portfolio() {
  const {data} = useApp()
  const written = ownWork(data)
  const [unit,setUnit]=useState<UnitId|0>(0)
  const [filter,setFilter]=useState('')
  const [limit,setLimit]=useState(10)
  const shown=written.filter(row=>{
    if (unit && byTask.get(row.task)!.unit!==unit) return false
    if (filter==='draft') return data.revisionDrafts?.[writingKey(row)]
    if (filter==='revised') return revised(data,row)
    if (filter==='original') return !revised(data,row)
    return true
  })
  return <>
    <PageHead kicker="English Language · Асанов Артык" title="Academic Portfolio" intro="Review your original sentences and prepare an A4 workbook."/>
    <div className="stack">
      <section className="panel portfolio-cover">
        <div className="flow">
          <h2>Academic Workbook</h2>
          <p>The preview includes all seven topics, model sentences, your submitted writing, practice pages and your latest assessment. Enable RU for translations.
            <Russian>В предпросмотре появятся все темы, примеры, твои сохранённые предложения, упражнения и последний сданный тест.</Russian>
          </p>
          <div className="actions">
            <a href="#/workbook" className="btn primary"><Printer size={18}/>Preview &amp; print</a>
            <a className="btn secondary" href={workbookFile()} download="English-Lab-Workbook.pdf"><Download size={17}/>Blank PDF</a>
          </div>
          <p className="muted small-text">The bilingual blank PDF contains no personal answers or scores.</p>
        </div>
        <Engraving/>
      </section>
      <section className="panel flow">
        <h2>Title page details</h2>
        <p className="muted">Leave unknown fields empty. Changes are saved locally and appear in the preview.</p>
        <AcademicFields/>
      </section>
      <section className="panel flow">
        <div className="row"><h2>Independent writing · {written.length}</h2>
          <a href="#/sentence/write" className="btn small secondary"><NotebookPen size={17}/>Write a sentence</a></div>
        <p>Only submitted sentences appear here. Guided models and unfinished drafts are excluded. All entries await teacher review.</p>
        {!!written.length && <div className="tools">
          <UnitSelect id={unit} onChange={v=>{setUnit(v);setLimit(10)}}/>
          <label className="field"><span>Writing status</span>
            <select value={filter} onChange={e=>{setFilter(e.target.value);setLimit(10)}}>
              <option value="">All submissions</option>
              <option value="original">First versions only</option>
              <option value="revised">With revisions</option>
              <option value="draft">Revision in progress</option>
            </select>
          </label>
          <span className="muted">{shown.length} results</span>
        </div>}
        {shown.length ? shown.slice(0,limit).map(r=><div key={writingKey(r)} className="written-entry">
          <small className="muted">{when(r.at)}</small>
          <ResponseDetail row={r}/><RevisionEditor row={r}/>
        </div>) : <div className="notice"><FileText size={18}/>{written.length?'No work matches these filters.':'No independent submissions yet. The printed page has space for handwriting.'}</div>}
        {shown.length>limit && <button className="btn secondary" onClick={()=>setLimit(n=>n+10)}>Show more</button>}
      </section>
      {data.exams.length ? <TestResult paper={data.exams[0]} compact/> : <div className="panel flow">
        <h2>Final assessment</h2><p>No result yet.</p>
        <a href="#/assessment" className="text-link">Open assessment <ArrowRight size={17}/></a>
      </div>}
    </div>
  </>
}
