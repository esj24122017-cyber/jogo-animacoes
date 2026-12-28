
/* @@VIGIA — se o app não abrir 3 vezes seguidas, limpa só o CACHE do navegador (nunca os dados da conta) e recarrega uma vez */
(function(){try{var L=localStorage,k='mc_boot',now=Date.now(),b;try{b=JSON.parse(L.getItem(k)||'null')}catch(e){b=null}
if(!b||now-b.t>6e5)b={n:0,t:now};b.n++;L.setItem(k,JSON.stringify(b));
window.__bootOk=function(){try{L.removeItem(k)}catch(e){}};
if(b.n>=3&&!sessionStorage.getItem('mc_wd')){sessionStorage.setItem('mc_wd','1');L.removeItem(k);
 var go=function(){try{var u=new URL(location.href);u.searchParams.set('_u',now);location.replace(u.href)}catch(e){location.reload()}};
 Promise.all([window.caches?caches.keys().then(function(ks){return Promise.all(ks.map(function(x){return caches.delete(x)}))}):0,
  navigator.serviceWorker?navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}):0]).then(go,go)}
else setTimeout(function(){var a=document.getElementById('app'),t=document.getElementById('tut');if((a&&!a.hidden)||(t&&!t.hidden))window.__bootOk()},12000)}catch(e){}})();
