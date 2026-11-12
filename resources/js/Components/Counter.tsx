import { useEffect, useState } from 'react';
export default function Counter({value}:{value:number}){const [display,setDisplay]=useState(0);useEffect(()=>{let start=0;const id=window.setInterval(()=>{start=Math.min(value,start+Math.max(1,Math.ceil(value/25)));setDisplay(start);if(start>=value)window.clearInterval(id)},35);return()=>window.clearInterval(id)},[value]);return <>{display}</>}
