"use strict";
// Editor-only catalogue entries: authenticated decryption, never store a code or plaintext URL.
// This protects current catalogue data, not a previously published URL or the external service.
(function(root){
 const decode=value=>Uint8Array.from(atob(value),c=>c.charCodeAt(0));
 async function unlock(record,code,provider=root.crypto){
  if(record?.version!==1||typeof code!=="string"||!code||!provider?.subtle)throw Error("Editor access unavailable");
  const salt=decode(record.salt),iv=decode(record.iv),ciphertext=decode(record.ciphertext);
  if(salt.length!==16||iv.length!==12||ciphertext.length<17)throw Error("Invalid editor record");
  const material=await provider.subtle.importKey("raw",new TextEncoder().encode(code),"PBKDF2",false,["deriveKey"]);
  const key=await provider.subtle.deriveKey({name:"PBKDF2",salt,iterations:600000,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["decrypt"]);
  const clear=await provider.subtle.decrypt({name:"AES-GCM",iv},key,ciphertext);
  const url=new URL(new TextDecoder("utf-8",{fatal:true}).decode(clear));
  if(url.origin!=="https://perchance.org"||url.username||url.password||!/^#edit(?::|$)/.test(url.hash))throw Error("Invalid editor destination");
  return url.href;
 }
 const api=Object.freeze({unlock});
 if(typeof module==="object"&&module.exports)module.exports=api;else root.NexusEditorAccess=api;
})(globalThis);
