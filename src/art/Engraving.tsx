import { useId } from 'react'
import type { UnitId } from '../engine/model.ts'

export function Engraving() {
  const hatch = useId()
  const shade = `url(#${hatch})`
  return <svg className="engraving" viewBox="0 0 660 196" aria-hidden="true" stroke="currentColor" fill="none" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
    <defs><pattern id={hatch} width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0L4 4" strokeWidth=".75"/></pattern></defs>
    <path d="M20 151h620M38 155h584M68 159h524M94 166h66m345 0h42M168 170h85m-36 6h34m114-12h124m-76 6h38m-98 5h30m-89-9h41m-11 7h17m-59 10h30m-185-10h18m42 5h12"/>
    <g strokeWidth="1.15">
      <circle cx="401" cy="74" r="45" stroke="#b68835"/>
      <path d="M109 51q9-3 17 5 5-10 16-9M147 38q6-1 13 6 5-9 12-9M501 43q11-5 19 3 5-10 18-10M468 26q5-1 15 3 5-7 11-7M488 60q5-2 10 3 4-7 11-7"/>
      <path d="M15 86h112q-10-12-21-6-8-15-25-10-22-27-39 6-13-3-16 4H8m521-8h118m-20-4q-5-11-15-8-13-27-38-3-12-2-16 8h-24"/>
    </g>
    <path d="M71 147v-25l28-38h21l12 14h40l29-27 49 43v36m203-1v-23l28-39h90l25 39v22" fill="white"/>
    <path d="M452 125l28-39h91l24 39Zm-375-4 23-36h20l14 17h36l-13 19" fill={shade}/>
    <path d="M454 126h140m-515-5h128"/>
    {[87,102,117,132,147,162,177,474,489,504,519,534,549,564].map(x=><path key={x} d={`M${x} 144v-13q4-6 8 0v13z`} fill={shade}/>)}
    {[184,469].map((x,i)=><g key={x} transform={`translate(${x} ${i?32:10}) scale(1 ${i?.84:1})`}>
      <path fill="white" d="M-30 139V75h5V58l5-17 5 17 5-20L0 1l10 37 5 20 5-17 5 17v17h5v64Z"/>
      <path d="M0 1v59h14L10 38ZM1 85h29v54H1Z" fill={shade}/>
      <path d="M-26 75h52m-56 8h60m-55 16h50M-25 60h50M0 23v39M-23 86v53m46-53v53"/>
      {[-16,-4,8].map(n=><path key={n} d={`M${n} 127v-16l4-8 4 8v16ZM${n} 72v-4l4-5 4 5v4`}/>)}
    </g>)}
    <g transform="translate(332 3)">
      <path d="M-89 146V99h8v-8h12V77h6Q-62 32-12 22V9H12V22Q62 32 63 77h6v14h12v8h8v47Z" fill="white"/>
      <path d="M0 9V0M-10 7Q0-5 10 7M-17 23h34M-63 76H63M-67 80H67M-70 91H70M-78 95H78M-80 99H80M-88 137H88"/>
      {[-1,-.68,-.34,0,.34,.68,1].map(n=><path key={n} d={`M${n*9} 23Q${n*53} 36 ${n*59} 76`}/>)}
      <path fill={shade} d="M12 23Q62 32 63 76H36Q36 33 12 23m-24-10H12v7h-24m-69 80H81v36h-162z"/>
      {Array.from({length:9},(_,i)=><g key={i} transform={`translate(${-68+i*17})`}>
        <path d="M-4 101h8v5H3v23h2v6H-5v-6h2v-23h-1Z" fill="#fff"/>
        <path d="M-4 105h8m-7 26h6"/>
      </g>)}
      {Array.from({length:9},(_,i)=><circle key={i} cx={-55+i*13.75} cy="85" r="2.2"/>)}
    </g>
    <path fill="white" d="M144 149q186-45 372 0h-62q-38-18-74 0h-5q-46-31-90 0h-8q-40-18-71 0Z"/>
    <path d="M198 143q132-30 265 0"/>
    {[48,91,229,439,570,610].map((x,i)=><g key={x} transform={`translate(${x} 150) scale(${.6+i%3*.07})`}>
      <path d="M0-94Q24-90 25-71q29 19 6 37-4 14-27 11L0-8l-5-14q-29 8-31-14-12-13 2-25-2-23 18-24Z" fill="white"/>
      <path d="M0-93Q25-88 25-70q30 20 3 38-1 9-24 8l1-21 12-16-13 10Z" fill={shade}/>
      <path d="M-4-60L1 0m-1-28-12-11m10-10-11-9m13 29 17-9"/>
    </g>)}
  </svg>
}

export function InkIcon({id}: {id:UnitId}) {
  return <svg viewBox="0 0 120 96" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" fill="none" aria-hidden="true">
    <circle cx="60" cy="48" r="44" stroke="#b68937" strokeWidth="1" strokeDasharray="3 4"/>
    {id===1 && <><circle cx="73" cy="37" r="17" stroke="#b68937"/>
      {Array.from({length:12},(_,i)=><path transform={`rotate(${i*30} 73 37)`} key={i} d="M73 15v-5" stroke="#b68937"/>)}
      <path d="M25 63Q9 40 34 41q9-27 36-4 19-4 21 13 13 1 5 13Z" fill="white"/><path d="M37 69l-4 8m16-8-4 8m16-8-4 8m16-8-4 8"/></>}
    {id===2 && <path d="M6 74l28-46 18 26 18-38 43 58Zm35-1 11-19M58 41l10-4 4 7 9-7m-60 13 9-4 4 5 4-6 8 1"/>}
    {id===3 && <><path d="M7 38Q7 16 34 16T65 37Q64 55 33 55L16 65l4-13Q7 50 7 38Z"/>
      <path d="M51 54Q51 33 84 33t28 22q0 14-14 18l5 12-25-10q-27 1-27-21Z" fill="white"/>
      <path stroke="#b68937" d="M21 31h27M21 39h18M68 49h29M68 58h20"/></>}
    {id===4 && <path d="M59 34Q35 16 10 23v48q23-7 49 8 23-13 51-9V23Q83 17 59 34v45M20 35q16-3 29 5m-29 5q16-3 29 5m21-9q16-8 29-6m-29 16q16-8 29-6"/>}
    {id===5 && <g transform="rotate(-30 60 48)"><circle cx="60" cy="48" r="32"/><ellipse cx="60" cy="48" rx="59" ry="13" stroke="#b68937"/><path d="M45 27q5-5 21-6M49 69q12 6 24-1"/></g>}
    {id===6 && <path d="M6 40L113 15 68 81 50 53 33 65l1-20ZM113 15 50 53M34 45l79-30"/>}
    {id===7 && <><circle cx="60" cy="48" r="37"/><path d="M44 31l16 17 22-4M60 16v6m32 26h-6M60 80v-6M28 48h6"/><path d="M60 48l9 22" stroke="#b68937"/></>}
  </svg>
}
