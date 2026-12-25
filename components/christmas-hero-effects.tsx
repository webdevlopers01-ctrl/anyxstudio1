"use client";
import { useEffect, useState } from "react";
type Tree = { left:number; top:number; size:number; delay:number };
export function ChristmasHeroEffects() {
 const [trees,setTrees]=useState<Tree[]>([]);
 const [santaVisible,setSantaVisible]=useState(false);
 useEffect(()=>{
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
  const date=Object.fromEntries(parts.map(p=>[p.type,p.value]));
  if(date.year!=="2026"||date.month!=="12"||date.day!=="25") return;
  const spots=[[3,24],[9,66],[17,82],[82,24],[91,61],[96,34],[74,82],[25,17]];
  setTrees(spots.map(([left,top])=>({left:left+(Math.random()*3-1.5),top:top+(Math.random()*7-3.5),size:25+Math.round(Math.random()*19),delay:Math.random()*2.5})));
  let hideTimer:number|undefined;
  const showSanta=()=>{setSantaVisible(true);if(hideTimer)window.clearTimeout(hideTimer);hideTimer=window.setTimeout(()=>setSantaVisible(false),14000);};
  const firstPass=window.setTimeout(showSanta,45000);
  const repeatPass=window.setInterval(showSanta,90000);
  return()=>{window.clearTimeout(firstPass);window.clearInterval(repeatPass);if(hideTimer)window.clearTimeout(hideTimer);};
 },[]);
 return <div className="anyx-christmas-hero-effects" aria-hidden="true">
  <div className="anyx-christmas-wish"><span>✦</span> MERRY CHRISTMAS <span>✦</span></div>
  {trees.map((t,i)=><span key={i} className="anyx-christmas-tree" style={{left:`${t.left}%`,top:`${t.top}%`,fontSize:`${t.size}px`,animationDelay:`${t.delay}s`}}>🎄</span>)}
  {santaVisible&&<div className="anyx-christmas-santa-run"><span className="anyx-santa-rider">🎅🏻</span><span className="anyx-christmas-sleigh">🛷</span><span className="anyx-christmas-gifts">🎁</span></div>}
 </div>;
}