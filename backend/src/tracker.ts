import { Router, Request, Response } from 'express'

export const trackerRouter = Router()

const TRACKER_SCRIPT = (collectUrl: string) => `(function(){
  var d=document.currentScript&&document.currentScript.getAttribute('data-domain');
  if(!d)return;
  var api='${collectUrl}';
  function utms(u){try{var p=new URL(u);return{utm_source:p.searchParams.get('utm_source')||'',utm_medium:p.searchParams.get('utm_medium')||'',utm_campaign:p.searchParams.get('utm_campaign')||'',utm_content:p.searchParams.get('utm_content')||'',utm_term:p.searchParams.get('utm_term')||''}}catch(e){return{}}}
  function send(ev,props){
    var data=Object.assign({domain:d,event:ev,url:location.href,referrer:document.referrer,screen_w:screen.width,props:props||{}},utms(location.href));
    var body=JSON.stringify(data);
    try{if(navigator.sendBeacon){navigator.sendBeacon(api,new Blob([body],{type:'application/json'}))}else{fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true})}}catch(e){}
  }
  var lastUrl=location.href;
  function onNav(){if(location.href!==lastUrl){lastUrl=location.href;setTimeout(function(){send('pageview')},0)}}
  var _push=history.pushState;
  history.pushState=function(){_push.apply(this,arguments);onNav()};
  window.addEventListener('popstate',onNav);
  window.addEventListener('hashchange',onNav);
  document.addEventListener('click',function(e){
    var t=e.target;
    while(t&&t.tagName!=='A')t=t.parentElement;
    if(t&&t.href&&t.hostname!==location.hostname)send('Outbound Link: Click',{url:t.href});
  });
  window.analytics={track:function(name,props){send(name,props)}};
  send('pageview');
})();`

trackerRouter.get('/', (req: Request, res: Response) => {
  const backendUrl = process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`
  const collectUrl = `${backendUrl}/api/collect`
  const script = TRACKER_SCRIPT(collectUrl)
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=3600')
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.send(script)
})
