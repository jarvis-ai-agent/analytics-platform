import { httpAction } from './_generated/server'

export const script = httpAction(async (_ctx, request) => {
  const host = request.headers.get('host') ?? ''
  const proto = request.headers.get('x-forwarded-proto') ?? 'https'
  const collectUrl = `${proto}://${host}/collect`

  const js = `(function(){var d=document.currentScript&&document.currentScript.getAttribute('data-domain');if(!d)return;var api='${collectUrl}';function utms(u){try{var p=new URL(u);return{utm_source:p.searchParams.get('utm_source')||undefined,utm_medium:p.searchParams.get('utm_medium')||undefined,utm_campaign:p.searchParams.get('utm_campaign')||undefined}}catch(e){return{}}}function send(ev,props){var data=Object.assign({domain:d,event:ev,url:location.href,referrer:document.referrer||undefined,screen_w:screen.width,props:props||{}},utms(location.href));var body=JSON.stringify(data);try{if(navigator.sendBeacon){navigator.sendBeacon(api,new Blob([body],{type:'application/json'}))}else{fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:body,keepalive:true})}}catch(e){}}var lu=location.href;function onNav(){if(location.href!==lu){lu=location.href;setTimeout(function(){send('pageview')},0)}}var _p=history.pushState;history.pushState=function(){_p.apply(this,arguments);onNav()};window.addEventListener('popstate',onNav);window.addEventListener('hashchange',onNav);document.addEventListener('click',function(e){var t=e.target;while(t&&t.tagName!=='A')t=t.parentElement;if(t&&t.href&&t.hostname!==location.hostname)send('Outbound Link: Click',{url:t.href})});window.analytics={track:function(name,props){send(name,props)}};send('pageview')})();`

  return new Response(js, {
    headers: {
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
    },
  })
})
