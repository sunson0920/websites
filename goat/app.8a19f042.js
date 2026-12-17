(function(){
var CA='TBA';
var chart='https://dexscreener.com/bsc',buy='https://pancakeswap.finance/';
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(/^0x[a-fA-F0-9]{40}$/.test(CA)){buy='https://pancakeswap.finance/swap?outputCurrency='+CA;chart='https://dexscreener.com/bsc/'+CA;
 var cb=$('#chartbox');if(cb)cb.innerHTML='<iframe loading="lazy" title="GOAT chart" src="https://dexscreener.com/bsc/'+CA+'?embed=1&theme=dark&trades=0&info=0"></iframe>';}
$$('[data-buy]').forEach(function(a){a.href=buy});$$('[data-chart]').forEach(function(a){a.href=chart});
$$('.ca-text').forEach(function(c){c.textContent=CA});
var toast=$('.toast');
function copy(){var t=CA;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).catch(function(){var x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy')}catch(e){}x.remove()});toast.textContent=CA==='TBA'?'CA is TBA - not live yet':'CA copied!';toast.classList.add('on');setTimeout(function(){toast.classList.remove('on')},1600)}
$$('[data-copy]').forEach(function(b){b.addEventListener('click',copy)});
/* reveals */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
$$('.rv').forEach(function(el,i){el.style.transitionDelay=(i%4)*60+'ms';io.observe(el)});
/* dust (capped) */
var d=$('.dust');if(d&&!reduce){for(var i=0;i<18;i++){var p=document.createElement('i');p.style.left=Math.random()*100+'%';p.style.top=(60+Math.random()*50)+'vh';p.style.animationDuration=(14+Math.random()*16)+'s';p.style.animationDelay=-Math.random()*20+'s';d.appendChild(p)}}
/* scroll: progress, altitude, parallax, rope */
var bar=$('.bar'),fill=$('.alt .fill'),dot=$('.alt .dot'),mv=$('#mval'),camp=$('#mcamp'),layers=$$('.layer'),bgs=$$('.bgimg'),rope=$('.rope path'),trail=$('.trail');
var names=['BASE CAMP','CAMP I','CAMP II','CAMP III','SUMMIT'],secs=$$('main > section');
var len=0;if(rope){len=rope.getTotalLength();rope.style.strokeDasharray='6 8'}
var tick=false;
function upd(){tick=false;var y=scrollY,max=document.documentElement.scrollHeight-innerHeight,p=max>0?Math.min(1,y/max):0;
 bar.style.transform='scaleX('+p+')';
 if(fill){fill.style.transform='scaleY('+p+')';dot.style.bottom=(p*100)+'%';mv.textContent=Math.round(p*8848).toLocaleString()+' m';
  var idx=0;secs.forEach(function(s,i){if(s.getBoundingClientRect().top<innerHeight*.5)idx=i});camp.textContent=names[Math.min(idx,names.length-1)]}
 if(!reduce){layers.forEach(function(l,i){l.style.transform='translate3d(0,'+(y*(.05+i*.1))+'px,0)'});
  bgs.forEach(function(b){var r=b.parentNode.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)b.style.transform='translate3d(0,'+(-r.top*.12)+'px,0) scale(1.15)'})}
 $$('.scene-act .act,.float-char').forEach(function(e){var r=e.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&!reduce){var k=(r.top+r.height/2-innerHeight/2)/innerHeight;e.style.transform='translate3d(0,'+(k*-34).toFixed(1)+'px,0)'}});
 if(rope&&trail){var r=trail.getBoundingClientRect(),q=Math.max(0,Math.min(1,(innerHeight*.7-r.top)/r.height));rope.style.strokeDashoffset=0;rope.parentNode.style.clipPath='inset(0 0 '+((1-q)*100)+'% 0)'}
}
addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});addEventListener('resize',upd);upd();
/* tilt */
if(!reduce&&matchMedia('(hover:hover)').matches){
 var hero=$('#hero'),word=$('.word'),ch=$('.hero-char .gchar');
 hero.addEventListener('pointermove',function(e){var x=(e.clientX/innerWidth-.5),y=(e.clientY/innerHeight-.5);word.style.transform='rotateY('+x*10+'deg) rotateX('+(-y*8)+'deg)';ch.style.transform='rotateY('+x*-12+'deg) rotateX('+y*8+'deg) translateZ(30px)'});
 $$('.step,.card').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='perspective(800px) rotateY('+x*12+'deg) rotateX('+(-y*12)+'deg) translateY(-4px)'});c.addEventListener('pointerleave',function(){c.style.transform=''})})}
/* carousel */
var car=$('.car');if(car){var go=function(dir){car.scrollBy({left:dir*car.clientWidth*.7,behavior:'auto'})};$('#prev').onclick=function(){go(-1)};$('#next').onclick=function(){go(1)};
 if(!reduce){var auto=setInterval(function(){if(!document.hidden&&car.getBoundingClientRect().top<innerHeight&&car.getBoundingClientRect().bottom>0){if(car.scrollLeft+car.clientWidth>=car.scrollWidth-10)car.scrollLeft=0;else go(1)}},4200);car.addEventListener('pointerdown',function(){clearInterval(auto)})}}
/* lazy videos: bg + action clips, max 2 playing */
var vids=$$('video.mss-bgvid,video.act');
if(reduce){vids.forEach(function(v){v.removeAttribute('autoplay')})}else{
 var webmOk=document.createElement('video').canPlayType('video/webm; codecs="vp9"')!=='';
 var isSafari=/^((?!chrome|android).)*safari/i.test(navigator.userAgent);
 if(!webmOk||isSafari){$$('video.act').forEach(function(v){var i=document.createElement('img');i.className='act';i.alt='';i.loading='lazy';i.src=v.getAttribute('data-webp');v.parentNode.replaceChild(i,v)});vids=$$('video.mss-bgvid')}
 var vis=new Map();
 var sched=function(){var list=vids.filter(function(v){return vis.get(v)>0}).sort(function(a,b){return vis.get(b)-vis.get(a)}).slice(0,2);
  vids.forEach(function(v){if(list.indexOf(v)>-1){if(v.preload!=='auto'){v.preload='auto'}var p=v.play();if(p&&p.catch)p.catch(function(){});v.classList.add('on')}else if(!v.paused){v.pause()}})};
 var vio=new IntersectionObserver(function(es){es.forEach(function(e){vis.set(e.target,e.isIntersecting?e.intersectionRatio:0)});sched()},{threshold:[0,.25,.5,.75]});
 vids.forEach(function(v){vio.observe(v)});
 document.addEventListener('visibilitychange',function(){if(document.hidden)vids.forEach(function(v){v.pause()});else sched()})}
})();
