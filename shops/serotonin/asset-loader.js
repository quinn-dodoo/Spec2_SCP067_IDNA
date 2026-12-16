/* file:// gives local images an opaque origin. Data images preserve canvas pixel
   access and PNG export without relaxing browser security or requiring a server. */
window.SerotoninAssets=(()=>{
 let images={};
 const ready=location.protocol==='file:'?new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='assets/file-assets.js';
  script.onload=()=>{const pack=window.SEROTONIN_FILE_ASSETS;if(!pack){reject(new Error('Local artwork bundle is missing.'));return;}images=pack.images;const style=document.createElement('style');style.textContent=pack.fontCSS;document.head.append(style);resolve();};
  script.onerror=()=>reject(new Error('Could not load assets/file-assets.js.'));
  document.head.append(script);
 }):Promise.resolve();
 if(location.protocol!=='file:'){const link=document.createElement('link');link.rel='stylesheet';link.href='../../shared/fonts.css';document.head.append(link);}
 // p5 2.4.0 already contains English diagnostic text. Its optional translation
 // fetch cannot read file://; use the library's own cache to avoid an offline wait.
 if(location.protocol==='file:')try{const key=`${navigator.language}-2.4.0`;if(!localStorage.getItem(key))localStorage.setItem(key,'{}');}catch{/* Storage may be disabled; the optional p5 translation fetch will fall back. */}
 async function image(url){await ready;const img=new Image();img.src=images[decodeURIComponent(url)]||url;await img.decode();return img;}
 return{ready,image};
})();
