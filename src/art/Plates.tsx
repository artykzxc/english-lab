import { useId, type ReactNode } from 'react'
import type { UnitId } from '../engine/model.ts'

const tints = [
  ['#a9d6ef', '#fff5d7'], ['#bde1d4', '#fff4d4'], ['#cec5eb', '#f9ebed'],
  ['#f8d49e', '#fff3d8'], ['#384876', '#b2b2dc'], ['#a8d8de', '#fff0c8'],
  ['#f1c8aa', '#fbead9'], ['#142d54', '#315281'],
]
function Cloud({x, y, s = 1, shadow = '#c8dcea'}: {x:number; y:number; s?:number; shadow?:string}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path fill={shadow} d="M3 50Q-1 24 25 25C25 1 58-11 75 15Q97 5 106 28Q130 24 134 50Q90 63 3 50"/>
    <path fill="#fffdf4" d="M0 48Q0 26 22 25Q26 -2 52 0Q68 0 76 17Q96 9 103 30Q124 25 132 48L110 46Q85 51 46 46Z"/>
    <path fill={shadow} opacity=".48" d="M5 48q7-16 25-10 12-20 35-9 12-6 25 9 13-5 35 10z"/>
    <path d="M29 21q5-15 19-15m34 15q10-1 14 6" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"/>
  </g>
}
function Birds({x, y, color = '#284969'}:{x:number; y:number; color?:string}) {
  return <g fill={color} transform={`translate(${x},${y})`}>
    <path d="M0 0q6-1 12 4 2-6 12-8-8 5-11 12Q7 2 0 0m23 12q4-2 8 1 2-4 8-4-5 2-8 7-3-3-8-4m16-17q6-2 10 1 2-4 9-5-7 4-8 8-4-3-11-4"/>
  </g>
}
function Leaves({x, y, flip = false, shade = '#236d6c', s = 1}: {x:number; y:number; flip?:boolean; shade?:string; s?:number}) {
  return <g fill={shade} transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <path d="M0 0Q32-48 84-60Q32-45 6 0Z"/>
    {Array.from({length:5}, (_,i) => <g key={i} transform={`translate(${16+i*14},${-18-i*12+i*i*.62}) rotate(${i*6})`}>
      <path d="M0 1Q-21-6-13-29Q3-19 0 1M1 3Q18-12 32-2Q17 9 1 3"/>
      <path fill="#fff" opacity=".28" d="M0 0l-10-22 8 13zM3 2l22-4-15 4z"/>
    </g>)}
  </g>
}
export function Sparkle({x,y,r=8,color='#ffdb83'}:{x:number;y:number;r?:number;color?:string}) {
  return <path transform={`translate(${x},${y}) scale(${r/10})`} fill={color} d="M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1 -1 0-12"/>
}

function WeatherCover() {
  return <>
    <circle cx="190" cy="69" r="65" fill="#ffefad" opacity=".4"/>
    <circle cx="190" cy="69" r="48" fill="#fff0c1"/>
    {Array.from({length:20},(_,i) => <path key={i} transform={`rotate(${i*18} 190 69)`}
      d={i%2?'M190 16v-7':'M190 16V2'} stroke="#f9b739" strokeLinecap="round" strokeWidth="3"/>)}
    <circle cx="190" cy="69" r="41" fill="#ffca4e"/>
    <path fill="#eda436" d="M151 79q42 17 79-17a41 41 0 0 1-79 17"/>
    <path fill="none" d="M160 56q6-15 24-18" stroke="#ffe681" strokeWidth="5" strokeLinecap="round"/>
    <Cloud x={-37} y={47} s={.86}/><Cloud x={269} y={70} s={.92}/>
    <Birds x={288} y={34}/>
    <path fill="#79b2b4" d="M0 123Q46 103 112 123T245 123T380 108V170H0Z"/>
    <path fill="#52948a" d="M0 144Q176 98 278 145L380 135V170H0Z"/>
    <path fill="#387370" d="M0 120Q62 125 164 170H0M380 128Q253 130 147 170H380"/>
    <Cloud x={71} y={56} s={1.04} shadow="#9abbdb"/>
    <Cloud x={164} y={77} s={.92} shadow="#aecae1"/>
    <g stroke="#4181b9" strokeLinecap="round" strokeWidth="3">
      {[0,1,2,3,4].map(i=><path key={i} d={`M${115+i*16} ${118+i%2*7}l-5 10`}/>)}
    </g>
    <Leaves x={-5} y={184} s={.86}/><Leaves x={382} y={182} s={.72} flip shade="#155865"/>
  </>
}
function Mountain({x,y,s,base,shade}: {x:number;y:number;s:number;base:string;shade:string}) {
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    <path fill={base} d="M-143 151L-69 68l16-8L-11 7L0 0l24 22 19 9 28 38 13 5L146 151Z"/>
    <path fill={shade} d="M0 0l24 22 19 9 28 38 13 5L146 151H35L-4 75l13-18zM-8 42l-48 96-14 13Z"/>
    <path fill="#fffdf4" d="M-63 65l10-5L-11 7L0 0l24 22 19 9 27 37-35-22-2 12-16-16L8 67-9 35l-22 24 3-14z"/>
    <path fill="#bddcda" d="M0 0l24 22 19 9 27 37-35-22-15-9 2-8-11-7 2 15z"/>
    <path fill="none" stroke="#faffec" opacity=".43" strokeWidth="2" d="M-23 59l-42 65m33-54-24 29m39-46-7 26 9-10-27 58M1 80l15 33m-2-45 22 40"/>
  </g>
}
function Peaks() {
  return <>
    <circle cx="195" cy="63" r="44" fill="#ffefb3"/>
    <Cloud x={-17} y={55} s={.75}/><Cloud x={284} y={28} s={.65}/>
    <path d="M0 120l46-32 42 24 55-35 82 18 85-28 70 42v60H0" fill="#84bbb3"/>
    <Mountain x={83} y={86} s={.68} base="#8ac3b5" shade="#549491"/>
    <Mountain x={169} y={57} s={.85} base="#64b19f" shade="#387f7a"/>
    <Mountain x={260} y={30} s={1} base="#3c9489" shade="#236269"/>
    <path stroke="#233d48" strokeWidth="2.5" d="M260 32V7"/>
    <path fill="#d76b40" d="M261 7q14-6 26 1v13q-12-7-26-1z"/>
    <path fill="none" stroke="#286763" strokeWidth="1.8" strokeDasharray="4 4" d="M57 77q36-35 91-31m-8-6 9 6-9 6m45-17q33-18 58-13m-8-6 9 6-9 6"/>
    <path fill="#215962" d="M0 135q70-6 179 32 112-44 201-39v42H0"/>
    <g fill="#183e47">{[5,21,46,68,86,303,322,344,357,372].map((x,i)=><path key={i} transform={`translate(${x} 164) scale(${.75+i%3*.25})`} d="M0-54l-8 19h4l-9 15h6l-12 18h38L7-20h6L4-35h4Z"/>)}</g>
    <Birds x={36} y={34}/>
  </>
}

export function Portrait({x=0,y=0,girl=false,mirror=false,scale=1}: {x?:number;y?:number;girl?:boolean;mirror?:boolean;scale?:number}) {
  const hair = girl ? '#492e47' : '#192f4c'
  const skin = girl ? '#ffbf8c' : '#cf825b'
  const shade = girl ? '#dc825b' : '#a3553d'
  return <g transform={`translate(${x},${y}) scale(${mirror?-scale:scale} ${scale})`}>
    {girl && <path d="M-26 34C-51 15-56 33-50 54C-44 78-67 85-54 108H4L0 48Z" fill={hair}/>}
    <path d="M-60 130q5-37 43-48h27q29 4 43 48" fill={girl?'#417aa5':'#df9147'}/>
    <path d="M-38 130l8-21 3 21m61 0-7-18 1 18" fill="#162b52" opacity=".45"/>
    <path fill={skin} d="M-17 47v37l11 15 16-13V59"/>
    <path fill={shade} d="M-12 56Q-8 79 10 81V62"/>
    <path fill="#fff9e9" d="M-21 78-5 96-16 106-30 85ZM-5 96l16-17 7 7-9 19z"/>
    <path fill={skin} d="M-23 45Q-26 7 8 11q25 3 21 34l6 9-7 3q0 20-16 17-23-4-27-17Z"/>
    <path fill={hair} d="M-17 62Q-32 54-31 28Q-31 7-6 6Q15-5 29 6Q42 21 27 29L5 24Q7 40-11 43Z"/>
    {girl?<><path fill={hair} d="M-8 16Q23 36 34 32Q29 3 11 7M-13 29Q-14 66-21 78L-29 64Z"/>
      <path d="M-32 30l5-7m-3 9 6-6" stroke="#dd9655" strokeWidth="4" strokeLinecap="round"/></>
      :<path d="M-29 25Q-43 20-26 15Q-37 0-15 9Q-7-8 7 6Q16-6 22 2Q43-1 38 13Q44 29 25 29L11 24Z" fill={hair}/>}
    <circle cx="-12" cy="48" r="8" fill={skin}/>
    <path d="M-16 47q2-4 6 1M15 36q5-3 9-1m-6 24q4 4 9 1" fill="none" stroke="#5a3640" strokeLinecap="round" strokeWidth="2"/>
    <ellipse fill="#262840" cx="21" cy="44" rx="2" ry="3"/>
    <ellipse fill="#d76953" opacity=".5" cx="11" cy="54" rx="6" ry="3"/>
    {girl?<circle fill="#fff3b0" cx="-11" cy="55" r="3"/>:<g fill="none" stroke="#23344d" strokeWidth="2"><circle cx="21" cy="44" r="10"/><path d="M11 42l-17 2"/></g>}
    <path fill="none" stroke="white" opacity=".22" strokeWidth="2" d="M-23 23Q-14 8 4 12M-26 37l19-14M-50 124q7-20 20-25"/>
  </g>
}
function Dialogue() {
  return <>
    <path d="M0 143Q30 54 88 119Q168 35 243 134Q318 71 380 136v32H0" fill="#b7a8d3"/>
    <Leaves x={0} y={169} shade="#7767a7"/><Leaves x={388} y={183} flip s={1.2} shade="#74639c"/>
    <g transform="translate(124 17)">
      <path fill="#5e51a0" d="M0 26Q0 0 39 0t40 26Q74 51 26 47L7 59l4-18Q0 38 0 26"/>
      <path fill="#fff9ea" d="M62 43Q62 18 98 18q37 0 37 25 0 11-11 18l4 16-19-12Q62 71 62 43"/>
      {[0,1,2].map(i=><g key={i}><circle fill="white" cx={24+i*14} cy={24} r="4.2"/><circle fill="#5e51a0" cx={85+i*13} cy={43} r="4"/></g>)}
    </g>
    <Portrait x={97} y={43} girl/><Portrait x={287} y={43} mirror/>
    <Sparkle x={62} y={31} color="white"/><Sparkle x={315} y={33} color="white" r={12}/>
    <path d="M162 95q-21 35 2 47t21-9q0-17-10-5t14 13q22-3 34-34" stroke="#766899" strokeWidth="2.3" strokeDasharray="5 5" fill="none"/>
  </>
}
function Book({color,flip=false}:{color:string;flip?:boolean}) {
  return <g transform={flip?'translate(142) scale(-1 1)':''}>
    <path fill={color} d="M0 0h139v5q-9 9 0 18v5H0q-14-15 0-28"/>
    <path fill="#fff1c8" d="M15 5h122q-6 9 0 18H15Z"/>
    <path d="M19 8h113M19 12h109M19 18h112" stroke="#d6ad73" strokeWidth="1.3"/>
    <path d="M6 2v23M10 2v23" stroke="#ffe1a1" strokeWidth="2"/>
  </g>
}
function AnatomyCover() {
  return <>
    <circle cx="199" cy="83" r="77" fill="#ffebbd"/>
    <Leaves x={32} y={168} s={1.25} shade="#a75934"/>
    <Leaves x={348} y={181} s={1.27} flip shade="#cb743f"/>
    <g transform="translate(110 123) scale(1.22 1.09)"><Book color="#304568"/></g>
    <g transform="translate(121 98)"><Book color="#b3452c" flip/></g>
    <g transform="translate(109 73)"><Book color="#2d7f78"/></g>
    <path fill="#ffb635" d="M165 109h15v33l-8-7-7 7"/>
    <text x={177} y={67} textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="60" fill="#713523">Aa</text>
    <g transform="translate(270 32) rotate(26)">
      <path fill="#bd522c" d="M-9 0h18v84H-9z"/><path fill="#ffe194" d="M-9 84H9L0 110Z"/>
      <path fill="#f7953b" d="M-6 3H5V84H-6Z"/><path fill="#23364c" d="M-4 99H4L0 110ZM-9 0v-9q0-10 9-10T9-9v9"/>
      <path d="M-9-3H9" stroke="#e9b456" strokeWidth="7"/>
    </g>
    <Sparkle x={101} y={62} r={13} color="#e79735"/><Sparkle x={80} y={39} color="#cc673e"/><Sparkle x={313} y={75} r={10} color="#e7953c"/>
  </>
}

function Stars() {
  return <>{Array.from({length:34},(_,i)=><circle key={i} cx={10+i*143%367} cy={9+i*29%150} r={i%3*.45+.8} fill="#fff" opacity=".67"/>)}
    <Sparkle x={91} y={61}/><Sparkle x={234} y={25}/><Sparkle x={280} y={114} r={13}/><Sparkle x={61} y={128} r={6} color="white"/>
  </>
}
function Universe() {
  return <>
    <Stars/>
    <g transform="rotate(-22 186 85)">
      <ellipse cx="186" cy="85" rx="126" ry="24" fill="none" stroke="#fdd085" strokeWidth="9"/>
      <circle cx="186" cy="85" r="61" fill="#fac17c"/>
      <path fill="#e58071" d="M125 85q46 22 122 0a61 61 0 0 1-122 0"/>
      <path fill="#f6a368" d="M130 61q48 22 113 3l3 10q-79 25-121-1ZM138 122q54 11 99-4l-9 11q-40 17-79 4Z"/>
      <path fill="#ffdd9b" d="M148 38q33 20 85 8a61 61 0 0 0-85-8"/>
      <path d="M60 85a126 24 0 1 0 252 0" fill="none" stroke="#fff1b7" strokeWidth="10"/>
      <path d="M52 85a134 30 0 1 0 268 0" fill="none" stroke="white" strokeWidth="1.5"/>
    </g>
    <circle fill="#9be0d6" cx="313" cy="34" r="13"/><circle fill="#ffde99" cx="64" cy="84" r="9"/>
  </>
}
function Journey() {
  return <>
    <circle fill="#fff2ba" cx="240" cy="68" r="45"/>
    <Cloud x={264} y={55} s={.99}/><Cloud x={8} y={69} s={.65}/>
    <path fill="#78ada4" d="M0 144Q54 104 100 123Q137 102 177 135Q206 116 281 120Q307 94 380 111v58H0"/>
    <path fill="#387e80" d="M0 113Q110 175 239 139L380 129V167H0"/>
    <path d="M-4 101C30 17 142 45 119 85S35 80 102 55Q159 32 186 88" fill="none" stroke="#1f5b77" strokeDasharray="7 5" strokeWidth="2"/>
    <path d="M120 76L275 19 212 125 186 88 167 105 166 82Z" fill="#fffcf0"/>
    <path d="M120 76L166 82 275 19Z" fill="#e2ede7"/>
    <path d="M166 82L275 19 186 88 167 105Z" fill="#32608d"/>
    <path d="M167 105L178 85 186 88Z" fill="#113959"/>
    <path d="M275 19L178 85 212 125Z" fill="#fff8de"/>
    <path d="M212 125L275 19 206 111Z" fill="#d1dcd6"/>
    <path d="M317 41l-14 7M290 24l15-2M300 7l-10 6" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>
    <Leaves x={0} y={187} shade="#24586a" s={.89}/><Leaves x={390} y={170} flip shade="#235e66" s={.87}/>
  </>
}
function Timepiece() {
  return <>
    <Leaves x={39} y={166} shade="#a95540" s={1.12}/><Leaves x={344} y={166} flip shade="#c5674e" s={1.26}/>
    <g transform="translate(190 88) rotate(15)">
      <circle cy="-73" r="13" fill="none" stroke="#975539" strokeWidth="7"/>
      <path d="M-11-77H11V-62H-11Z" fill="#d99443"/>
      <circle r="70" fill="#96512f"/><circle cy="-2" r="67" fill="#f2b54b"/>
      <circle r="60" fill="#fff1cc" stroke="#814126" strokeWidth="4"/>
      {Array.from({length:60},(_,i)=><path key={i} d={i%5?'M0-55v3':'M0-55v10'} transform={`rotate(${i*6})`} stroke="#5b3732" strokeWidth={i%5?1:3}/>)}
      <path d="M-30-19L0 0 18-39" stroke="#183347" strokeWidth="6" strokeLinecap="round" fill="none"/>
      <path d="M-12 10L33-24" stroke="#af5136" strokeWidth="2.3"/>
      <circle r="6" fill="#a95c32"/>
    </g>
    <Sparkle x={90} y={53} color="#c36336" r={11}/><Sparkle x={283} y={28} color="#fffce7" r={11}/>
  </>
}
export function Cap() {
  return <>
    <Stars/>
    <g transform="translate(190 72)">
      <path fill="#c78937" d="M-63-5V42Q0 83 63 42V-5Z"/>
      <path fill="#e9b760" d="M-63 2V37Q0 65 63 37V0Z"/>
      <path fill="#b07c3f" d="M-115 0L0 38 115 0V6L0 45-115 6Z"/>
      <path fill="#ffdd92" d="M-115 0L0 38 115 0 0-37Z"/>
      <path d="M0 0L83 14V56" fill="none" stroke="#fff4c6" strokeWidth="4"/>
      <circle r="7" fill="#bf7e34"/><circle cx="83" cy="52" r="6" fill="#ffda7d"/>
      <path d="M83 52l-9 24q9 5 18 0Z" fill="#ffda7d"/>
    </g>
  </>
}

const scenes = [WeatherCover, Peaks, Dialogue, AnatomyCover, Universe, Journey, Timepiece, Cap]
export function Plate({id, children}: {id: UnitId | 8; children?: ReactNode}) {
  const uid = useId()
  const [sky,haze] = tints[id-1]
  const Scene = scenes[id-1]
  return <div className={'plate plate-' + id}>
    <svg viewBox="0 0 380 165" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={uid} x2="0" y2="1"><stop stopColor={sky}/><stop offset="1" stopColor={haze}/></linearGradient>
      </defs>
      <path fill={`url(#${uid})`} d="M0 0h380v165H0z"/>
      <Scene/>
    </svg>
    {children}
  </div>
}


export function Actor({id,mirror=false}:{id:number;mirror?:boolean}) {
  const pet = id===4
  return <svg viewBox="-68 0 136 130" role="img" aria-label={pet?'A cat':id>4?'A group of people':'One person'}>
    {pet ? <g transform={mirror?'scale(-1 1)':''}>
      <path d="M-45 130q5-54 39-54t39 54" fill="#c57934"/>
      <path d="M-23 130q0-34 19-34t23 34" fill="#ffe6c6"/>
      <path d="M-49 61l3-50 25 19q22-8 43 0l23-20v54q0 36-44 36t-50-39" fill="#e4a04e"/>
      <path d="M-36 26l12 11-14 7zm73-1L26 36l12 6" fill="#d47664"/>
      <path d="M-7 25l4 15 4-15m7 0 2 13 4-12m-35 5 8 12-2-15" fill="#96501f"/>
      <ellipse cx="-14" cy="58" rx="4" ry="7" fill="#273342"/>
      <ellipse cx="26" cy="58" rx="4" ry="7" fill="#273342"/>
      <ellipse cx="8" cy="78" rx="23" ry="15" fill="#fff1d1"/>
      <path fill="#93513e" d="M0 70h15l-7 7Z"/>
      <path d="M8 76q-5 11-13 4m13-4q6 10 13 4M-8 74l-49-5m49 10-46 8m79-9 32 7M25 73l32-6" fill="none" stroke="#573b38" strokeWidth="2.8" strokeLinecap="round"/>
    </g> : id>4 ? <g><Portrait x={mirror?26:-26} y={6} scale={.8} girl={id===5} mirror={mirror}/>
      <Portrait x={mirror?-18:18} y={22} scale={.86} girl={id===6} mirror={mirror}/></g> :
      <Portrait girl={id===3||id===1} mirror={mirror}/>}
  </svg>
}
