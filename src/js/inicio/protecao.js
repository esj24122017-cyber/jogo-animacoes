/* Guarda: acesso seguro ao armazenamento. Dado corrompido ou memória cheia não podem derrubar o app. */
window.Guarda={
 ler(k,padrao){let s=null;try{s=localStorage.getItem(k);if(s===null)return padrao;const v=JSON.parse(s);
   if(v===null||(Array.isArray(padrao)&&!Array.isArray(v)))throw new Error('formato inválido');return v}
  catch(e){console.warn('Guarda: "'+k+'" ilegível',e.message);if(s!==null)try{localStorage.setItem(k+'_corrompido',s);localStorage.removeItem(k)}catch(_){}return padrao}},
 gravar(k,v){try{localStorage.setItem(k,v);return true}catch(e){console.warn('Guarda: não gravou "'+k+'"',e.name);return false}}
};
