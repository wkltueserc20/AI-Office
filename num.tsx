import React from 'react'
import NumberFlow,{NumberFlowGroup} from '@number-flow/react'

export {NumberFlow,NumberFlowGroup}

export function CountFlow({value,animated=true,prefix,suffix,trend,format}:{value:number,animated?:boolean,prefix?:string,suffix?:string,trend?:number|((oldValue:number,value:number)=>number),format?:Intl.NumberFormatOptions}){
 return <NumberFlow value={value} locales="en-US" animated={animated} respectMotionPreference prefix={prefix} suffix={suffix} trend={trend} format={format}/>
}

export function PctFlow({b,animated=true}:{b?:{left:number}|null,animated?:boolean}){
 if(!b||!Number.isFinite(b.left))return <>—</>
 if(b.left>0&&b.left<1)return <>{'<1%'}</>
 return <NumberFlow value={Math.floor(b.left)} suffix="%" animated={animated} respectMotionPreference/>
}

export function ClockFlow({sec,animated=true}:{sec:number,animated?:boolean}){
 const mm=Math.floor(Math.max(0,sec)/60),ss=Math.max(0,sec)%60
 return <NumberFlowGroup>
  <span className="clockFlow">
   <NumberFlow trend={-1} value={mm} format={{minimumIntegerDigits:2}} animated={animated} respectMotionPreference/>
   <NumberFlow prefix=":" trend={-1} value={ss} digits={{1:{max:5}}} format={{minimumIntegerDigits:2}} animated={animated} respectMotionPreference/>
  </span>
 </NumberFlowGroup>
}
