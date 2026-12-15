import React from 'react'
function Plant({x,y,s=1}){
 return <g transform={`translate(${x} ${y}) scale(${s})`}>
 {[-64,-36,0,36,64].map((a,i)=><g key={a} transform={'rotate('+a+')'}><path d="M0 0 Q-26 -39 0 -69 Q26 -39 0 0" fill={['#38846a','#689d5c','#226657','#5ea479','#237964'][i]}/><path d="M0 0V-48" stroke="#b2cb85" strokeWidth="2"/></g>)}
 <path d="M-25 -5H25L19 32Q0 40 -19 32Z" fill="#d3774b"/><rect x="-28" y="-8" width="56" height="11" rx="4" fill="#f59f6e"/></g>
}
export function Buddy({i,live=false}){
 let c=['#bc7043','#ef8540','#254353'][i],l=['#e69b59','#ffa64e','#375768'][i]
 return <g className={live?'busy buddy':'buddy'} style={{animationDelay:-i*1.4+'s'}}>
 <ellipse cy="62" rx="54" ry="60" fill={['#278278','#4f749c','#e69a3b'][i]}/>
 {i!==2&&[-1,1].map(d=><g key={d} transform={'scale('+d+' 1)'}>
 {i===0?<><circle cx="46" cy="-40" r="25" fill={c}/><circle cx="46" cy="-40" r="15" fill="#7e4835"/></>:<><path fill={c} d="M15 -39Q61 -95 65 -72L62 -4Z"/><path fill="#8d402d" d="M31 -35L56 -63L53 -20Z"/></>}
 </g>)}
 <rect x="-67" y="-56" width="134" height="108" rx="54" fill={c}/>
 <ellipse cy="-11" rx="64" ry="47" fill={l}/>
 {i===0?<ellipse cy="19" rx="31" ry="23" fill="#ffe5b8"/>:i===1?<path d="M-73 1Q-42 -3 0 19Q42 -3 73 1Q46 49 0 52Q-46 49 -73 1" fill="#fff1d6"/>:<path d="M0 -19C-60 -70 -86 47 0 49C86 47 60 -70 0 -19" fill="#fff8df"/>}
 {[-1,1].map(d=><g key={d}><ellipse cx={29*d} cy="0" rx="6" ry="8" className="eye" fill="#232831"/><circle cx={29*d-1} cy="-3" r="1.9" fill="white"/><ellipse cx={43*d} cy="13" rx="9" ry="4.5" fill="#ed8268"/></g>)}
 {i===2?<path fill="#ffad33" d="M-15 12Q0 -4 15 12L0 24Z"/>:<><path fill="#392620" d="M-11 9Q0 3 11 9Q0 28 -11 9"/><path d="M-10 23Q0 30 10 23" stroke="#623727" strokeWidth="2.8" fill="none" strokeLinecap="round"/></>}
 {i===0&&<g fill="none" stroke="#263d39" strokeWidth="5"><circle cx="-29" r="21"/><circle cx="29" r="21"/><path d="M-8 -2H8M-50 -3L-65 -9M50 -3L65 -9"/></g>}
 {i===1&&<><path d="M-68 -10C-71 -90 71 -90 68 -10" stroke="#354d60" strokeWidth="9" fill="none"/>{[-1,1].map(d=><rect key={d} x={d*65-10} y="-20" width="20" height="42" rx="10" fill="#274051"/>)}</>}
 {i===2&&<><path d="M-53 -41Q-33 -82 22 -57L53 -37Z" fill="#ec8850"/><rect x="-52" y="-46" width="109" height="13" rx="6" fill="#ffc366"/></>}
 </g>
}
export default function Studio({live,select,paused,night}){
return <svg className={'studio '+(paused?'paused ':'')+(night?'night':'')} viewBox="0 0 1200 324" role="img" aria-label="小熊、小狐狸與小企鵝的辦公室">
<defs>
{[['wall','#f3d7ae','#ffc792'],['air','#86d4e3','#faffdb'],['desk','#f8b672','#cf7643'],['pc','#52717a','#243e49']].map(([id,a,b])=><linearGradient key={id} id={id} x2="0" y2="1"><stop stopColor={a}/><stop offset="1" stopColor={b}/></linearGradient>)}
<pattern id="boards" width="92" height="26" patternUnits="userSpaceOnUse"><rect width="92" height="26" fill="#bd7647"/><path d="M0 25H92" stroke="#9b5531" strokeWidth="3"/></pattern>
</defs>
<rect width="1200" height="324" fill="url(#wall)"/>
{[32,826].map(x=><g key={x} transform={'translate('+x+' 0)'}>
<rect x="-9" y="-10" width="360" height="194" fill="#bf7848"/>
<rect width="342" height="175" fill={night?'#34566e':'url(#air)'}/>
<circle cx="259" cy="45" r="31" fill="#fff4bf"/>
<path fill="#fffbea" opacity=".8" d="M8 69Q14 49 38 52C50 12 106 19 108 50Q147 40 154 69Z"/>
{[50,80,63,32,58,82,48,70,50].map((h,i)=><rect key={i} x={38*i} y={170-h} width="38" height={h} fill={i%2?'#91bbba':'#adc9bf'}/>)}
{Array.from({length:13},(_,i)=><circle key={i} cx={i*26+16} cy={157+8*Math.cos(i*5)} r="18" fill={i%2?'#629e79':'#82b682'}/>)}
<path d="M0 80H342M105 0V180M235 0V180" stroke="#fff2d6" strokeWidth="10"/>
<path d="M0 0H96L0 126M157 0H182L58 175H33Z" fill="white" opacity=".16"/>
<rect x="-17" y="173" width="376" height="15" rx="3" fill="#f6b477"/>
</g>)}
<rect x="424" y="79" width="351" height="12" rx="3" fill="#995630"/>
<Plant x={475} y={54} s={.68}/><Plant x={1105} y={147} s={.75}/>
{[0,1,2,3,4].map(i=><rect key={i} x={515+i*15} y={i%2?33:22} width="14" height={i%2?46:57} rx="2" fill={['#375165','#db7439','#f7b047','#458777','#eee5ce'][i]}/>)}
<circle cx="710" cy="39" r="37" fill="#a95632"/><circle cx="710" cy="39" r="31" fill="#fff7db"/><path d="M710 17V39L727 47" stroke="#414139" strokeWidth="5" fill="none" strokeLinecap="round"/>
<rect y="210" width="1200" height="114" fill="url(#boards)"/>
<path d="M0 214H1200V280H0Z" fill="url(#desk)"/><path d="M0 275H1200" stroke="#ffcd8b" strokeWidth="8"/>
{[200,600,1000].map((x,i)=><g key={i} onClick={()=>select(i)} style={{cursor:'pointer'}} transform={'translate('+x+' 154)'}>
<rect x="-95" y="-30" width="190" height="90" rx="32" fill="#875036"/>
<rect x="-89" y="-28" width="178" height="88" rx="29" fill="#a76440"/>
<Buddy i={i} live={live[i]}/>
<ellipse cy="108" rx="134" ry="10" fill="#7a3b27" opacity=".32"/>
{[-1,1].map(d=><ellipse key={d} cx={d*71} cy="74" rx="22" ry="15" fill={['#ce8548','#ea8544','#314950'][i]}/>)}
<path d="M-81 40Q-83 31 -73 31H73Q83 31 81 40L70 105H-70Z" fill="url(#pc)" stroke="#829293" strokeWidth="3"/>
<rect x="-87" y="102" width="174" height="8" rx="4" fill="#aec2bf"/>
<path d="M-13 69L-3 59L7 69L-3 79Z M3 63L9 57L15 63L9 69Z" fill="#e7f4e2"/>
<g transform="translate(-122 73)"><ellipse rx="26" ry="6" cy="26" fill="#af6239"/><circle cx="-17" cy="8" r="10" fill="none" stroke="#fff3d7" strokeWidth="6"/><rect x="-17" y="-7" width="34" height="34" rx="7" fill="#fff3d7"/><ellipse cy="-6" rx="16" ry="4.5" fill="#834326"/><path d="M0 -13q-9 -8 0 -15t0 -14" className="steam" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round"/></g>
<g transform="translate(122 84) skewX(-19)"><rect width="64" height="20" fill="#485a56"/><rect y="2" width="62" height="13" fill="#ffe7bb"/><rect y="-12" width="58" height="14" fill="#bf5332"/><rect y="-10" width="55" height="8" fill="#fff7df"/></g>
</g>)}
<Plant x={389} y={200} s={.89}/><Plant x={789} y={204} s={.8}/><Plant x={9} y={230} s={1.5}/><Plant x={1193} y={230} s={1.4}/>
</svg>}
