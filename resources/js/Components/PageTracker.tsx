import { useEffect } from 'react';
export default function PageTracker(){useEffect(()=>{const token=document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');fetch('/tracking/page-visit',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-TOKEN':token||''},body:JSON.stringify({path:window.location.pathname})}).catch(()=>{});},[]);return null;}
