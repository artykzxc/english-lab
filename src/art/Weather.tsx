import { useId } from 'react'
import { Scene } from '../components/Motion.tsx'

function Puff({x,y,s,heavy}: {x:number; y:number;s:number;heavy:boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path fill={heavy ? '#415e85' : '#abc9da'} d="M0 64Q-7 28 38 28Q63-27 120 21Q158 14 158 39Q186 36 189 64Q111 85 0 64"/>
    <path fill={heavy ? '#6f829d' : '#fffdf1'} d="M0 64Q-7 28 38 28Q63-27 120 21Q158 14 158 39Q186 36 189 64Q167 44 135 55Q93 23 72 55Q36 40 0 64"/>
  </g>
}
export function WeatherScene({value, past=false}: {value:string; past?:boolean}) {
  const unique = useId()
  const storm = value==='stormy'
  const rain = storm || value==='rainy'
  const winter = value==='snowy' || value==='cold'
  const clear = ['sunny','hot','cold','windy'].includes(value)
  const sky = storm ? '#334464' : rain ? '#678db0' : winter ? '#9abed6' : value==='hot' ? '#fab555' : value==='foggy' ? '#b1c1c3' : '#75b9e2'
  return <Scene name={'weather-scene ' + value}>
    <svg viewBox="0 0 560 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label={value+' landscape '+(past?'yesterday':'today')}>
      <defs>
        <linearGradient id={unique} x2="0" y2="1"><stop stopColor={sky}/><stop offset="1" stopColor={storm?'#899cac':'#fff2cd'}/></linearGradient>
      </defs>
      <path d="M0 0H560V260H0Z" fill={`url(#${unique})`}/>
      {clear && <g transform={`translate(${past?163:386} 77)`}>
        <g className="sun-rays">{Array.from({length:16},(_,i)=><path key={i} transform={`rotate(${i*22.5})`} d="M42 0h14" stroke="#fff4ad" strokeLinecap="round" strokeWidth="5"/>)}</g>
        <circle r={value==='hot'?57:35} fill={winter?'#fff8d8':'#ffcb48'}/>
        <circle r={value==='hot'?46:27} fill={value==='hot'?'#ff9438':'#fff297'}/>
      </g>}
      <g className="clouds">
        <Puff x={-25} y={27} s={.93} heavy={rain}/>
        {!clear && <><Puff x={116} y={5} s={1.25} heavy={rain}/><Puff x={312} y={30} s={1.1} heavy={rain}/></>}
        <Puff x={452} y={46} s={.81} heavy={rain}/>
      </g>
      {storm && <path className="lightning" d="M280 74h30l-35 43 29-4-70 75 25-56-26 4Z" fill="#fff191"/>}
      <path fill="#76a2ad" d="M0 171L66 122l34 12 54-42 44 43 49-35 47 32 61-13 63 21 84-49 58 43v126H0Z"/>
      <path fill="#fffcf4" d="M114 123l40-31 38 37-22-12-3 11-12-19-7 13-6-8Zm344-6 44-26 33 25-20-4-5 9-8-15-23 10 4-8z"/>
      <path fill={winter?'#ddedee':'#83ad83'} d="M0 158Q110 122 221 181T560 137v123H0Z"/>
      <path fill={winter?'#c2dce8':'#518b73'} d="M0 200Q103 164 249 180T560 157v103H0Z"/>
      <g fill={winter?'#517c8e':'#24635a'}>
        {[15,50,95,125,154,400,434,475,515,550].map((x,i)=><path key={i} transform={`translate(${x} ${206+i%3*10}) scale(${.58+i%4*.13})`} d="M0-110l-21 46h10l-22 33h15l-25 30h86L19-31h14L12-64h9Z"/>)}
      </g>
      <g transform="translate(249 130)">
        <path d="M0 68V22L33-3h66l25 32v39Z" fill="#ffe6b7"/>
        <path d="M65 67V25H124V67Z" fill="#d4a376"/>
        <path d="M90 13V-4h12v22" fill="#884433"/>
        <path d="M-8 30L29-6h75l28 36H63L30 2 1 30Z" fill={winter?'#f7ffff':'#ac503e'}/>
        <path d="M21 68V36h19v32m42-14V37h21v17" fill="#234758"/>
        <path fill="#ffce57" d="M84 39h7v13h-7zm10 0h7v13h-7z"/>
      </g>
      <path d="M0 191Q84 183 194 203T560 187v73H0Z" fill={winter?'#effaff':'#24726a'}/>
      <path d="M273 194Q210 211 269 225Q316 240 168 260H291Q353 218 268 211Q250 207 293 194" fill={winter?'#bddeea':'#d6c987'}/>
      <g className="precipitation">
        {(rain||value==='snowy') && Array.from({length:62},(_,i)=>
          <g key={i} transform={`translate(${11+i*77%565},${25+i*47%195})`}>
            {rain?<path d="M0 0l-6 16" stroke="#d2eeff" strokeWidth="2.5"/>:<circle r={2+i%3} fill="white"/>}
          </g>)}
      </g>
      {value==='windy' && <g className="gust" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round">
        <path d="M65 98H249q31-2 21-24-11-23-29-5M95 114h198q27-3 20 18-4 13-20 4M154 82h48q14-4 9-15"/>
        <path d="M355 151h116q30-2 15-24-10-9-21 1"/>
      </g>}
      {value==='foggy' && <g className="fog"><path fill="#ecf7fbb0" d="M-100 0H660V260H-100Z"/>
        {[1,2,3,4,5,6,7].map(i=><rect key={i} x={i%2===0?-50:130} y={22+i*28} width="520" height="12" rx="6" fill="#ffffff90"/>)}</g>}
      {(winter||value==='hot') && <g transform="translate(41 36)">
        <path d="M0 0v56" stroke="white" strokeWidth="21" strokeLinecap="round"/>
        <circle cy="61" r="18" fill="white"/>
        <path d={winter?'M0 43V61':'M0 1V61'} stroke={winter?'#2875c4':'#d04426'} strokeWidth="10" strokeLinecap="round"/>
        <circle cy="61" r="12" fill={winter?'#2875c4':'#d04426'}/>
      </g>}
    </svg>
  </Scene>
}
