import { metrics } from '../engine/sentences.ts'

export function CompareObjects({metric,values}: {metric:number; values:number[]}) {
  const palette = ['#28739d','#388573','#bb672e']
  return <div className="compare-objects">
    {values.map((n,i) => <div key={i}>
      <svg viewBox="0 0 120 140" aria-hidden="true" style={{color:palette[i]}}>
        <ellipse cx="60" cy="131" rx="47" ry="5" fill="currentColor" opacity=".18"/>
        {metric===0 && <g style={{transformOrigin:'60px 131px',transform:`scale(${.39+n/165})`}} className="measure">
          <path d="M54 131l3-60h6l4 60" fill="#7d5037"/>
          <path d="M60 3L29 52h14L20 82h18L9 112h102L82 82h18L77 52h14Z" fill="currentColor"/>
          <path d="M60 3v109h51L82 82h18L77 52h14Z" fill="#11253a" opacity=".27"/>
          <path d="M40 101l11-12m-8-20 10-10" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".55"/>
        </g>}
        {metric===1 && <g transform="translate(60 131)">
          <rect className="measure" x="-13" y={-n} width="26" height={n} fill="currentColor"/>
          <path d="M-13 0v-14h26V0" fill="#db866a"/>
          <path d="M-13-14h26" stroke="#f7d388" strokeWidth="6"/>
          <g className="measure" style={{transform:`translateY(${-n}px)`}}>
            <path d="M-13 1L0-31 13 1" fill="#e4bb7a"/><path d="M-5-20L0-31 5-20" fill="#17314c"/>
          </g>
          <rect className="measure" width="7" height={n-17} y={-n} fill="white" opacity=".25"/>
        </g>}
        {metric===2 && <g className="measure" style={{transformOrigin:'60px 131px',transform:`scale(${n/100})`}}>
          <circle cx="60" cy="76" r="55" fill="currentColor"/>
          <path d="M15 45q88 13 72 78A55 55 0 0 0 15 45" fill="#fff" opacity=".33"/>
          <path d="M26 64q5-15 27-23" stroke="white" fill="none" strokeLinecap="round" strokeWidth="6" opacity=".75"/>
        </g>}
        {metric===3 && <>
          <path d="M60 18v86" stroke="#b0c3d1" strokeLinecap="round" strokeWidth="32"/>
          <circle cx="60" cy="107" r="24" fill="#b0c3d1"/>
          <path d="M60 18v86" stroke="#fff" strokeLinecap="round" strokeWidth="22"/>
          <path className="measure" d={`M60 107v-${n*.87}`} stroke="currentColor" strokeLinecap="round" strokeWidth="14"/>
          <circle cx="60" cy="107" r="18" fill="currentColor"/>
          {[0,1,2,3,4].map(j=><path key={j} d={`M83 ${17+j*15}h10`} stroke="currentColor" strokeWidth="3"/>)}
        </>}
        {metric===4 && <g transform="translate(4 28)">
          <path d="M10 63q3-21 19-24L45 9h33l15 29q17 5 17 30v15H10Z" fill="currentColor"/>
          <path d="M40 36l10-20h23l11 20Z" fill="#c6e3e8"/><path d="M60 12v26" stroke="currentColor" strokeWidth="4"/>
          <circle cx="36" cy="84" r="13" fill="#273847"/><circle cx="88" cy="84" r="13" fill="#273847"/>
          <path d="M100 57h7" stroke="#ffe9ac" strokeWidth="6" strokeLinecap="round"/>
          <path className="speed" style={{animationDuration:`${24000/n}ms`}} d="M0 106h120" stroke="#8daeb6" strokeWidth="3" strokeDasharray="14 8"/>
        </g>}
      </svg>
      <b>{'ABC'[i]} · {metric===3 ? Math.round(n/2)-15 : n} {metrics[metric].unit}</b>
    </div>)}
  </div>
}
