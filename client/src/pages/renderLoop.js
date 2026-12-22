// Only draw visible scenes. In reduced motion, draw once per resize or selection.
export function schedule(host,motion,render){
 let visible=false,handle=0,last=-Infinity
 function draw(){if(visible&&!document.hidden)render(performance.now())}
 function tick(now){
  const interval=host.clientWidth<550?32:16
  if(now-last>=interval){render(now);last=now}
  handle=requestAnimationFrame(tick)
 }
 function sync(){
  cancelAnimationFrame(handle)
  if(!visible||document.hidden)return
  if(motion.matches)draw()
  else handle=requestAnimationFrame(tick)
 }
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
 observer.observe(host)
 document.addEventListener('visibilitychange',sync)
 motion.addEventListener('change',sync)
 return {draw,stop(){
  visible=false
  cancelAnimationFrame(handle)
  observer.disconnect()
  document.removeEventListener('visibilitychange',sync)
  motion.removeEventListener('change',sync)
 }}
}
