/* waving DEMO BY BRAND METHOD.CO ribbon, from the brandmethod.co portfolio demos */
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv=document.getElementById('ribCv'),fb=document.querySelector('.ribbon-fb'),ctx;
  try{ctx=cv&&cv.getContext('2d');}catch(e){}
  if(!ctx){if(cv)cv.style.display='none';if(fb)fb.hidden=false;return;}
  var W=460,H=110,dpr=Math.min(devicePixelRatio||1,2),X0=40,X1=420,BH=32,BY=40,running=false,looping=false,t=0;
  cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
  var SEGS=[{t:'DEMO BY',sp:3.6,gap:8},{star:true,w:13,gap:9},{t:'BRAND',sp:3.6},{t:'METHOD.CO',sp:3.6}],G=null;
  function build(){G=[];SEGS.forEach(function(s){if(s.star){G.push({star:true,w:s.w});if(s.gap)G.push({gap:s.gap});return;}ctx.font='700 12px "Plus Jakarta Sans",sans-serif';for(var i=0;i<s.t.length;i++){var ch=s.t[i];if(ch===' '){G.push({gap:6.5});continue;}G.push({ch:ch,w:ctx.measureText(ch).width+s.sp});}if(s.gap)G.push({gap:s.gap});});}
  function wave(x,tt){return 4*Math.sin(x*0.0135+tt*0.0011)+2.4*Math.sin(x*0.029-tt*0.00068)+1.2*Math.sin(x*0.055+tt*0.0016);}
  function slope(x,tt){return (wave(x+2,tt)-wave(x-2,tt))/4;}
  function shade(p){var r=Math.round(18+68*p),g=Math.round(28+88*p),b=Math.round(158+97*p);return 'rgb('+r+','+g+','+b+')';}
  function tail(xe,dir,tt){var y=BY+wave(xe,tt)*0.7+9,x2=xe-dir*40;ctx.beginPath();ctx.moveTo(xe,y);ctx.lineTo(x2,y+7);ctx.lineTo(x2+dir*13,y+7+BH/2);ctx.lineTo(x2,y+7+BH);ctx.lineTo(xe,y+BH);ctx.closePath();ctx.fillStyle='#101C96';ctx.fill();ctx.fillStyle='rgba(0,0,0,.22)';ctx.fill();}
  function draw(tt){if(!G)build();ctx.clearRect(0,0,W,H);tail(X0+6,1,tt);tail(X1-6,-1,tt);
    for(var x=X0;x<=X1;x+=2){var y=BY+wave(x,tt),s=slope(x,tt),p=Math.max(0,Math.min(1,0.52+s*5.5+0.14*Math.sin(x*0.006-tt*0.00042)));ctx.fillStyle=shade(p);ctx.fillRect(x-1,y,2.4,BH);}
    ctx.textAlign='left';ctx.textBaseline='middle';var total=0;G.forEach(function(g){total+=g.w||g.gap||0;});var xs=(X0+X1)/2-total/2;
    G.forEach(function(g){if(g.gap){xs+=g.gap;return;}var cx=xs+(g.w||0)/2,y=BY+wave(cx,tt)+BH/2+0.5,a=Math.atan(slope(cx,tt));ctx.save();ctx.translate(cx,y);ctx.rotate(a);
      if(g.star){ctx.strokeStyle='rgba(255,255,255,.97)';ctx.lineWidth=1.5;ctx.lineCap='round';for(var sp=0;sp<4;sp++){var an=sp*Math.PI/4;ctx.beginPath();ctx.moveTo(-Math.cos(an)*4.6,-Math.sin(an)*4.6);ctx.lineTo(Math.cos(an)*4.6,Math.sin(an)*4.6);ctx.stroke();}}
      else{ctx.font='700 12px "Plus Jakarta Sans",sans-serif';ctx.fillStyle='rgba(2,8,40,.4)';ctx.fillText(g.ch,-((g.w||0)/2)+0.7,1.1);ctx.fillStyle='#fff';ctx.fillText(g.ch,-((g.w||0)/2),0);}
      ctx.restore();xs+=g.w||0;});}
  function frame(){if(!running){looping=false;return;}looping=true;t+=16;draw(t);requestAnimationFrame(frame);}
  draw(0);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){G=null;draw(t);});
  if(reduce)return;
  if(window.IntersectionObserver){new IntersectionObserver(function(es){es.forEach(function(en){running=en.isIntersecting;if(running&&!looping)requestAnimationFrame(frame);});}).observe(cv);}else{running=true;requestAnimationFrame(frame);}
})();
