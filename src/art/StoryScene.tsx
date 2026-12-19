import { useId } from 'react'
import type { UnitId } from '../engine/model.ts'
import { stories } from '../content/stories.ts'
import { Portrait, Sparkle } from './Plates.tsx'
import { Scene } from '../components/Motion.tsx'

type View = { view:number }
const ink='#1d3650', cream='#fff7df', pine='#125b60', rust='#cb583c'
function Trees({x,y,scale=1,fill=pine}:{x:number;y:number;scale?:number;fill?:string}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} fill={fill}>
    {[.7,1,.57].map((s,i)=><g key={i} transform={`translate(${i*20} ${[1,-5,3][i]}) scale(${s})`}>
      <path d="M0 0v-12" stroke={ink} strokeWidth="4"/><path d="M0-66L-13-40h6L-19-24h8l-11 17h44L11-24h7L7-40h6Z"/>
      <path d="M0-65V-8h22L11-24h7L7-40h6Z" fill={ink} opacity=".26"/>
    </g>)}
  </g>
}
function Hills({water=true}:{water?:boolean}) {
  return <>
    <path d="M0 135L55 74l32 14 70-55 79 59 49-18 61 34 74-66 48 34 56-18 36 32v172H0Z" fill="#8babc1"/>
    <path d="M157 33l-28 90-74-6 32-29zm189 75 74-66-25 59 31 30zm122-32 56-18-18 65z" fill="#577b95"/>
    <path d="M97 80l60-47 51 38-32-10-6 8-16-17-20 24-10-8zm270 9 53-47 39 31-25-7-6 10-12-15-17 20-6-7z" fill="#fff9e8"/>
    <path d="M0 93Q93 95 219 140Q294 106 391 104T560 77V260H0Z" fill="#6d9b88"/>
    <path d="M0 119q63-32 163 8t188 10q50-33 209-16v139H0Z" fill="#33756c"/>
    {water && <>
      <path d="M0 155q70 5 152-3t181-1q80 7 227-2v111H0Z" fill="#69b9bf"/>
      <path d="M0 156l100 28 157 8-53-23 30-10zm560-4-163 24-76-16z" fill="#4399a4"/>
      <g className="studio-ripples" stroke="#fff5cf" strokeWidth="2" strokeLinecap="round" opacity=".7">
        {Array.from({length:31},(_,i)=><path key={i} d={`M${i*73%557} ${158+i*17%95}h${9+i%5*12}`}/>)}
      </g>
    </>}
  </>
}

function Picnic({view}:View) {
  const rain = view===1
  return <>
    <circle cx="315" cy="77" r="56" fill="#ffe594" opacity=".5"/>
    <circle cx="315" cy="77" r="41" fill="#fff6b2"/>
    <Hills/>
    <path d="M0 166Q82 148 210 212T560 195V260H0Z" fill="#8eb25c"/>
    <path d="M0 205q154-14 253 28t307-30v57H0Z" fill="#427962"/>
    <Trees x={33} y={198} scale={1.94}/><Trees x={121} y={197} scale={.77}/><Trees x={500} y={208} scale={1.33}/>
    <g transform="translate(182 208)">
      <path d="M0 31L49 4H195l25 27Z" fill="#fffbda"/>
      <path d="M37 11H203m-189 12h197M75 5 45 31m72-27-7 27m47-27 13 27" fill="none" stroke="#d75131" opacity=".75" strokeWidth="6"/>
      <path d="M73 5q6-55 39 0" stroke="#965134" strokeWidth="5" fill="none"/>
      <path d="M61-4h63l-7 23H69z" fill="#b76c33"/><path stroke="#ffd06c" strokeWidth="5" d="M60-4h66m-58 11h50"/>
      <path d="M138 5a8 8 0 1 0 15 0q-4-8-15 0" fill="#d94933"/><path d="M145 3q2-10 13-6-6 7-13 6" fill={pine}/>
    </g>
    {view!==0 && <g>
      <path d={rain?'M0 0H560V260H0Z':'M0 0H291L259 260H0Z'} fill="#2b4b70" opacity=".55"/>
      <g transform={rain?'translate(73 -6) scale(1.5)':'translate(15 5)'}>
        <path d="M0 75Q0 50 40 47Q52-5 102 26Q148-2 171 45Q219 34 230 75Z" fill="#9db7ca"/>
        <path d="M0 75Q18 42 80 62q35-27 70 3 40-33 80 10Z" fill="#6788a5"/>
      </g>
      <g className="studio-rain" stroke="#bbebff" strokeWidth="2" strokeLinecap="round">
        {Array.from({length:rain?70:36},(_,i)=><path key={i} d={`M${(i*137+i%4*31)%(rain?560:250)} ${67+i*41%190}l-6 12`}/>)}
      </g>
      {!rain && <path d="M291 0l-32 260" stroke={cream} strokeWidth="4"/>}
    </g>}
  </>
}

function Routes({view}:View) {
  const routes = [
    ['M64 171Q209 219 284 196T498 154','#076f87',314,190,'2'],
    ['M64 171Q149 97 240 130T388 131Q447 92 498 154','#b54b24',221,122,'3'],
    ['M64 171Q47 93 127 88T252 52T408 66Q519 61 498 154','#6952a1',340,47,'5'],
  ] as const
  return <>
    <path d="M0 28 Q79 0 169 36T340 21T560 15V260H0Z" fill="#a1bf88"/>
    <path d="M0 113Q94 39 207 87T484 65L560 99V260H0Z" fill="#e2d699"/>
    <path d="M0 145Q61 207 140 155T278 159T430 176T560 137V260H0Z" fill="#bcd189"/>
    <path d="M-20 191Q168 260 296 221T580 196" stroke="#75b7c6" strokeWidth="32" fill="none"/>
    <path d="M-20 191Q168 260 296 221T580 196" stroke="#b6e8ed" strokeWidth="3" strokeDasharray="21 12" fill="none"/>
    <g fill="none" stroke="#728f64" strokeWidth="1.5" opacity=".7">
      {[0,8,16,24].map(n=><path key={n} d={`M0 ${59+n}Q58 ${23+n} 130 ${40+n}T262 ${22+n}M360 ${88+n}q72 -42 201 0`}/>)}
    </g>
    <Trees x={89} y={60} scale={.73}/><Trees x={199} y={92} scale={.46}/>
    <Trees x={387} y={112} scale={.62}/><Trees x={126} y={181} scale={.44}/><Trees x={474} y={258} scale={.89}/>
    <path d="M245 114V90h58v24" fill="#ffe6b3"/><path d="M240 92h69l-14-15h-40z" fill="#985f43"/>
    <path d="M256 114v-15h8v15m12 0v-15h14v15" fill={ink}/>
    {routes.map(([d,c,x,y,n],i)=><g key={d}>
      <path d={d} fill="none" stroke="#fff8db" strokeWidth={view===i?13:7}/>
      <path className={view===i?'route-trace':''} d={d} fill="none" stroke={c} strokeWidth={view===i?6:3} strokeDasharray={view===i?'10 4':'4 5'}/>
      <g transform={`translate(${x} ${y})`}>
        <rect x="-36" y="-16" width="72" height="32" rx="16" fill={view===i?c:cream} stroke={c} strokeWidth="2"/>
        <text y="7" textAnchor="middle" fontSize="20" fontWeight="700" fill={view===i?'white':c}>{n} km</text>
      </g>
    </g>)}
    {[64,498].map((x,i)=><g key={x} transform={`translate(${x} ${i?148:165})`}>
      <path d="M-27 0V-37H27V0Z" fill="#fff4d3" stroke="#b27b4b" strokeWidth="2"/>
      <path d="M-35-37L0-62l35 25z" fill={rust}/>
      <path d="M-7 0v-20H7V0ZM-21-25h7v10h-7zm35 0h7v10h-7" fill={ink}/>
      {i===1 && <><path d="M0-62V-86" stroke={ink} strokeWidth="2"/><path d="M1-86l25 7-25 6Z" fill={rust}/></>}
      <circle cy="6" r="6" fill={ink} stroke={cream} strokeWidth="3"/>
    </g>)}
  </>
}

function MapGift({view}:View) {
  const reverse = view===1
  return <>
    <g opacity=".45" fill="none" stroke="#fff6df" strokeWidth="3">
      {[0,1,2,3,4,5,6,7].map(i=><path key={i} d={`M${-120+i*83} 260l99-148 -42-137M0 ${i*53}l281 -48 279 26`}/>)}
    </g>
    <circle cx="107" cy="145" r="88" fill={reverse?'#ffdea6':'#d9eeff'} stroke={cream} strokeWidth="5"/>
    <circle cx="453" cy="145" r="88" fill={!reverse?'#ffdea6':'#d9eeff'} stroke={cream} strokeWidth="5"/>
    <Portrait x={107} y={68} scale={1.14} girl/>
    <Portrait x={453} y={68} scale={1.14} mirror/>
    <g transform={reverse?'translate(560 0) scale(-1 1)':''}>
      <path d="M164 57Q279-18 393 56" stroke={ink} strokeDasharray="6 7" strokeWidth="3.5" fill="none"/>
      <path d="M376 55l25 8-10-23" fill={ink}/>
      <g className="studio-gift">
        <g transform="translate(281 137) rotate(-7)">
          <path d="M-64-42l45-13 40 11 41-11v95L17 54l-41-14-40 11Z" fill={cream} stroke="#d1af74" strokeWidth="2"/>
          <path d="M-19-55l40 11-4 98-41-14Z" fill="#e8d0a0"/>
          <path d="M-57 8L-30-10 19-1l33-19M-42 37l21-26 30 19 41-5" fill="none" stroke="#56a3a1" strokeWidth="6"/>
          <path d="M-46 26Q-2-15 11 13T39-29" stroke={rust} strokeDasharray="5 5" strokeWidth="3" fill="none"/>
          <circle cx="39" cy="-28" r="7" fill={rust}/>
          {view===2 && <><path d="M0-49V48M-63 0H62" stroke={rust} strokeWidth="9"/>
            <path d="M0 0C-51-3-28-48 0 0C36-49 50-1 0 0" stroke={rust} strokeWidth="6" fill="none"/></>}
        </g>
      </g>
    </g>
    {[107,453].map((x,i)=><g key={x} transform={`translate(${x} 222)`}>
      <rect x="-47" y="-20" width="94" height="35" rx="17.5" fill={ink}/>
      <text textAnchor="middle" y="5" fill={cream} fontSize="21" fontWeight="700">{i?'Ben':'Mira'}</text>
    </g>)}
  </>
}

function Bird({flying=false}:{flying?:boolean}) {
  return <>
    <path d="M-27 14l-52 20 26 6 43-17Z" fill="#182f58"/>
    {!flying && <path d="M-8 24l-2 18-10 1m34-18-1 17 8 1" fill="none" stroke="#50332d" strokeWidth="3"/>}
    <path d="M-52 22Q-42-5-18-8Q8-16 13-32C39-67 77-18 45 4Q42 47-1 30Q-21 19-52 22" fill="#225c97"/>
    <path d="M21-17Q36-11 50-20Q46 41 8 33Q-9 33-22 23Q15 27 21-17" fill="#f6b957"/>
    <path d="M52-30l21 8-21 6Z" fill="#e68938"/>
    <circle cx="38" cy="-28" r="5" fill={ink}/><circle cx="39" cy="-29" r="1.5" fill="white"/>
    <path className={flying?'studio-wing':''} d={flying?'M14 8Q-9-52-64-62L-58-46l-11-3Q-61 8 14 8':'M16 1Q-9-14-52 23Q-4 26 16 1'} fill="#478bc8" stroke="#224971" strokeWidth="2"/>
    {!flying && <path d="M-42 18L-21 9m-9 9L-2 3" stroke="#88cee9" strokeWidth="3"/>}
  </>
}
function River({view}:View) {
  const fly=view===2
  return <>
    <circle cx="425" cy="62" r="46" fill="#fff3b5"/>
    <Hills/>
    <path d="M-10 117Q151 201 336 162L219 189Q82 205-9 146Z" fill="#563e36"/>
    <path d="M0 121Q134 192 278 171" fill="none" stroke="#a96e42" strokeWidth="5"/>
    <g fill="#215d52">
      {[0,1,2,3,4].map(i=><path key={i} transform={`translate(${45+i*13} ${157+i*6}) rotate(${i*31-67})`} d="M0 0Q-27-36 5-87Q34-47 0 0"/>)}
    </g>
    <g transform={fly?'translate(365 72) scale(.78)':'translate(216 117) scale(1.38)'}>
      <Bird flying={fly}/>
    </g>
    {fly && <g transform="translate(203 116) scale(.97)"><Bird flying/></g>}
    {view===1 && <g className="studio-song" fill={ink}>
      <path d="M325 81V45l36-7v35h-5V48l-26 5v28Z"/>
      <ellipse cx="319" cy="81" rx="11" ry="7"/><ellipse cx="350" cy="74" rx="11" ry="7"/>
    </g>}
    <Sparkle x={430} y={202}/><Sparkle x={346} y={219} r={6}/>
  </>
}

function WindowPane({x}:{x:number}) {
  return <g transform={`translate(${x} 20)`}>
    <path d="M0 129V44a49 44 0 0 1 98 0v85Z" fill="#a0d5de" stroke="#844b3c" strokeWidth="6"/>
    <path d="M4 83q39-34 93 4v40H4Z" fill="#85ad75"/>
    <Trees x={22} y={122} scale={.8}/>
    <path d="M49 0v128M2 50h94M-7 128h113" stroke="#ffebcc" strokeWidth="7"/>
  </g>
}
function Scarf({view}:View) {
  return <>
    <path d="M0 14H560M0 173H560" stroke="#8b504a" strokeWidth="10"/>
    <path d="M0 178H560V260H0Z" fill="#bd826c"/>
    <path d="M-5 245H560M-5 203H560M156 178l-46 82m205-82 27 82m107-82 82 82" stroke="#754a46" strokeWidth="2" fill="none" opacity=".55"/>
    <WindowPane x={40}/><WindowPane x={420}/>
    <path d="M188 213l-8-93h117l3 87m-97-10-6 57m96-51 12 52m-143-66h186" stroke="#583448" strokeWidth="11" fill="none"/>
    <rect x="173" y="106" width="134" height="38" rx="7" fill="#82433a"/><rect x="150" y="178" width="204" height="19" rx="6" fill="#efb871"/>
    <g transform="translate(246 96) rotate(5)">
      <path d="M-2 10Q6-11 44 0L75 101l-35 9-10-48 13 64-45 6Q-19 22-2 10Z" fill="#ad2832"/>
      <path d="M-3 7Q3-5 27-2L43 126l-45 6Q-15 39-3 7" fill="#ea5546"/>
      <path d="M-7 90l45-5m-44 17 45-5m-42 16 44-5m10-32 17-4m-15 15 18-5" stroke="#ffcc72" strokeWidth="5"/>
      <path d="M1 131l1 12m7-14 2 12m7-13 1 11m8-11 1 10m8-11 2 11" stroke="#ae1c33" strokeWidth="4"/>
    </g>
    {view===1?<g className="studio-question"><path d="M313 43Q313 10 359 10Q407 10 407 46Q407 80 359 80L325 94L331 73Q313 67 313 43" fill={cream}/>
      <text textAnchor="middle" x="360" y="64" fontSize="57" fill={ink} fontWeight="700">?</text></g>:
      view===2?<g><path d="M0 0H560V260H0Z" fill={ink} opacity=".23"/><ClockFace hour={5} x={354} y={65}/></g>:
      <><Sparkle x={312} y={85} r={15}/><Sparkle x={334} y={114}/></>}
  </>
}

function Print({x,y,angle,scale=1,colour=0}:{x:number;y:number;angle:number;scale?:number;colour?:number}) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
    <rect x="-86" y="-77" width="180" height="180" rx="3" fill={ink} opacity=".24"/>
    <rect x="-90" y="-83" width="180" height="180" rx="3" fill={cream}/>
    <path d="M-78-71H78V66H-78Z" fill={['#8dc8dc','#efa781','#5f70a1'][colour]}/>
    <circle cx={colour===1?-35:36} cy="-35" r="19" fill="#ffe783"/>
    <path d="M-78 17l60-59 35 39 31-13 30 21v61H-78Z" fill="#527899"/>
    <path d="M-18-42 17-3 4 26l-39 8Z" fill="#335272"/>
    <path d="M-51-9l33-33L9-12l-15-6-7 5-7-11-11 12-7-4Z" fill="#fff1db"/>
    <path d="M-78 30Q-51 9-16 24T78 7V66H-78Z" fill={colour===1?'#ad643a':'#1b726f'}/>
    <Trees x={-54} y={61} scale={.75} fill={ink}/>
    <path d="M-19 31Q24 35 41 12l-5 13 42 10v31H-19Z" fill={colour===2?'#6689c2':'#77bdc2'}/>
    <path d="M-15 44H47M22 51H71" fill="none" stroke="#fff6d3" strokeWidth="3" opacity=".8"/>
  </g>
}
function Exhibit({view}:View) {
  if(view===0) return <>
    <Hills/>
    <g transform="translate(277 155)">
      <rect x="-92" y="-50" width="184" height="113" rx="13" fill={ink}/>
      <path d="M-92-20V-41q0-10 13-10h40l10-16h53l12 16h40q16 0 16 13v18Z" fill="#f5dfaf"/>
      <path d="M-72-51v-10h22v10M44-44h29v15H44Z" fill={rust}/>
      <circle r="49" cy="9" fill={ink} stroke="#b2c2bf" strokeWidth="7"/>
      <circle r="34" cy="9" fill="#315372" stroke="#0a1e32" strokeWidth="5"/>
      <circle r="15" cx="-8" cy="2" fill="#74abb8"/>
      <circle r="6" cx="-16" cy="-3" fill={cream}/>
    </g>
    <Sparkle x={373} y={80} r={19}/>
  </>
  if(view===1) return <>
    <path d="M0 73Q290 96 560 62" fill="none" stroke={ink} strokeWidth="3"/>
    <Print x={111} y={119} angle={-10} colour={1} scale={.86}/>
    <Print x={443} y={134} angle={12} colour={2} scale={.88}/>
    <Print x={274} y={129} angle={-2}/>
  </>
  return <>
    <path d="M0 0H560V260H0Z" fill="#33406b"/>
    <path d="M230 0l-99 260h309L326 0Z" fill="#ffe29d" opacity=".23"/>
    <rect x="170" y="23" width="220" height="219" fill="#e3a45e" stroke="#152d50" strokeWidth="7"/>
    <Print x={280} y={125} angle={0} scale={1.06}/>
    <Sparkle x={401} y={55} r={14}/><Sparkle x={148} y={199} r={11}/>
  </>
}

function ClockFace({hour,x,y}:{hour:number;x:number;y:number}) {
  return <g transform={`translate(${x} ${y})`}>
    <circle r="38" fill={cream} stroke={ink} strokeWidth="5"/>
    {Array.from({length:12},(_,i)=><path key={i} d="M0-33v5" stroke={ink} strokeWidth="2" transform={`rotate(${i*30})`}/>)}
    <path d="M0 0V-27" stroke={ink} strokeWidth="4" strokeLinecap="round"/>
    <path d="M0 0v-21" stroke={rust} strokeWidth="6" strokeLinecap="round" transform={`rotate(${hour*30})`}/>
    <circle r="4" fill={ink}/>
  </g>
}
function Meeting({view}:View) {
  return <>
    <Hills water={false}/>
    <path d="M0 0H274V260H0Z" fill="#b27753"/>
    {[0,1,2,3].map(n=><g transform={`translate(0 ${n*46})`} key={n}>
      {Array.from({length:16},(_,i)=><rect key={i} x={17*i+4} y={6+(i*7+n*5)%13} width="13" height={35-(i*7+n*5)%13} rx="2" fill={['#58557c','#d59349','#f3cd7f','#388984','#984347'][(i+3*n)%5]}/>)}
      <path d="M0 43H273" stroke="#72452d" strokeWidth="6"/>
    </g>)}
    <path d="M267 0h23v260h-23z" fill={cream}/>
    <Trees x={475} y={185} scale={1.8}/><Trees x={342} y={177} scale={.75}/>
    <path d="M289 175Q396 145 560 181V260H289Z" fill="#96ae58"/>
    <path d="M289 215q158-49 271 0v45H289Z" fill="#528861"/>
    {view!==1 ? <g transform={view===2?'translate(286 0)':''}>
      <Portrait x={76} y={101} girl scale={.86}/>
      <Portrait x={189} y={101} mirror scale={.86}/>
    </g>:<g className="studio-question">
      <circle cx="136" cy="141" r="49" fill="#ffecbc"/>
      <text x="136" y="168" fontSize="77" fontWeight="700" textAnchor="middle" fill={ink}>?</text>
    </g>}
    <path d="M0 209H267V260H0Z" fill="#814533"/>
    <path d="M0 208H267" stroke="#f7c56d" strokeWidth="10"/>
    <path d="M290 211H560" stroke="#98693f" strokeWidth="9"/>
    <path d="M0 0H560V260H0Z" fill={ink} opacity={view===2 ? .11 : 0}/>
    <ClockFace x={278} y={56} hour={view===2?5:4}/>
    {['Library','Park'].map((label,i)=><g key={label} transform={`translate(${i?423:135} 235)`}>
      <rect x="-56" y="-15" width="112" height="31" rx="15" fill={ink}/>
      <text textAnchor="middle" y="7" fill={cream} fontWeight="700" fontSize="20">{label}</text>
    </g>)}
  </>
}
const gallery = [Picnic,Routes,MapGift,River,Scarf,Exhibit,Meeting]
const skies = ['#76bddc','#d6e7bb','#a5d9da','#f1b694','#d09376','#97bcd2','#947cbf']

export function StoryScene({unit,view}:View & {unit:UnitId}) {
  const id=useId()
  const Painting=gallery[unit-1]
  return <Scene name={'studio-picture story-'+unit}>
    <svg key={view} viewBox="0 0 560 260" role="img" aria-label={stories[unit].observations[view].en}>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={skies[unit-1]}/><stop offset="1" stopColor="#fff1cc"/>
        </linearGradient>
      </defs>
      <rect width="560" height="260" fill={`url(#${id})`}/>
      <Painting view={view}/>
    </svg>
  </Scene>
}
