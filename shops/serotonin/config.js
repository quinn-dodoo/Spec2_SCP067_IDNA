window.SEROTONIN_CONFIG = {
  shopId:'serotonin-club', width:1920, height:1080, fps:30,
  threshold:15, screenLagAt:10, purchaseThreshold:10, failureMs:3600, blackoutMs:650,
  // Adds drive visual pressure; ten cumulatively confirmed units trigger the ending.
  ending:{typeMs:45,leadInMs:1500,transitionMs:750},
  livePacing:{chatRhythm:{burst:[220,480],normal:[700,1300],lull:[1900,3200]},dealMin:6500,dealMax:8500,speechMin:3000,speechMax:4200,pauseMin:220,pauseMax:480,collageMin:850,collageMax:1400},
  // Shared IDNA landing page; return coordinates are restored below.
  streetUrl:'../../landing/index.html',
  receptionLine:'We’re closing the shop for our Mega Live Sale! We’ve got loads of deals on our livestream. Want to check it out?',
  sounds:{receptionMusic:'sounds/serotonin-reception-bgm.wav',liveMusic:'sounds/serotonin-bgm.wav',swoosh:'sounds/swoosh.wav',pop:'sounds/pop.wav',beep:'sounds/beep.wav',lost:'sounds/connection-lost.wav',noise:'sounds/noise.wav',blip:'sounds/receipt-blip.wav',host:'sounds/host-barking.wav',typing:'sounds/words-typing.wav',add:'sounds/add-to-cart.wav',confirm:'sounds/chot-don.wav',walking:'sounds/walking.wav',ambience:'sounds/receipt-ambience.wav'},
  // Prices are fictional VND values based on the Illustrator layouts. A product has one price across both views.
  products:[
    {id:'shoes',name:'Boo Shoes',tagline:'Boo Shoes on sale!',price:400000,oldPrice:500000,sale:20,image:'IMG_0477',soldOut:false},
    {id:'star',name:'Star-girl clip',tagline:'Star-girl clip',price:45000,oldPrice:60000,sale:25,image:'IMG_0510',soldOut:true},
    {id:'bra',name:'Fantastic Bra',tagline:'Fantastic Bra',price:180000,oldPrice:225000,sale:20,image:'IMG_0489',soldOut:false},
    {id:'fish',name:'Fishy clipsy',tagline:'Fishy clipsy',price:23000,oldPrice:50000,sale:54,image:'IMG_0460',soldOut:false},
    {id:'coat',name:'Red coat',tagline:'Red coat on sale!',price:800000,oldPrice:1600000,sale:50,image:'IMG_0495',soldOut:false},
    {id:'charm',name:'Lucky charm bracelet',tagline:'Lucky charm bracelet',price:90000,oldPrice:120000,sale:25,image:'IMG_0509',soldOut:true},
    {id:'sandals',name:'Sandie’s Sandals',tagline:'Sandie’s Sandals',price:50000,oldPrice:100000,sale:50,image:'IMG_0505',soldOut:false}
,
    {"id": "lemon-tea", "name": "Lemon tea", "tagline": "Lemon tea", "price": 35000, "oldPrice": 50000, "sale": 30, "image": "IMG_0478", "soldOut": false},
    {"id": "satin-cami", "name": "Mint satin cami", "tagline": "Mint satin cami", "price": 120000, "oldPrice": 160000, "sale": 25, "image": "IMG_0479", "soldOut": false},
    {"id": "red-cardigan", "name": "Cherry cardigan set", "tagline": "Cherry cardigan set", "price": 240000, "oldPrice": 300000, "sale": 20, "image": "IMG_0480", "soldOut": false},
    {"id": "gingham-pouch", "name": "Gingham pouch", "tagline": "Gingham pouch", "price": 80000, "oldPrice": 100000, "sale": 20, "image": "IMG_0482", "soldOut": false},
    {"id": "white-tank", "name": "Everyday tank", "tagline": "Everyday tank", "price": 75000, "oldPrice": 100000, "sale": 25, "image": "IMG_0483", "soldOut": false},
    {"id": "black-bag", "name": "Little black bag", "tagline": "Little black bag", "price": 280000, "oldPrice": 350000, "sale": 20, "image": "IMG_0484", "soldOut": false},
    {"id": "blue-pyjamas", "name": "Cloud pyjamas", "tagline": "Cloud pyjamas", "price": 180000, "oldPrice": 240000, "sale": 25, "image": "IMG_0485", "soldOut": false},
    {"id": "cloud-frame", "name": "Cloud photo frame", "tagline": "Cloud photo frame", "price": 60000, "oldPrice": 80000, "sale": 25, "image": "IMG_0487", "soldOut": false},
    {"id": "grey-skirt", "name": "Grey day skirt", "tagline": "Grey day skirt", "price": 150000, "oldPrice": 200000, "sale": 25, "image": "IMG_0488", "soldOut": false},
    {"id": "striped-tote", "name": "Stripe club tote", "tagline": "Stripe club tote", "price": 120000, "oldPrice": 160000, "sale": 25, "image": "IMG_0491", "soldOut": false},
    {"id": "scars-cap", "name": "Scars cap", "tagline": "Scars cap", "price": 90000, "oldPrice": 120000, "sale": 25, "image": "IMG_0492", "soldOut": false},
    {"id": "corset-tee", "name": "Layered corset tee", "tagline": "Layered corset tee", "price": 160000, "oldPrice": 200000, "sale": 20, "image": "IMG_0493", "soldOut": false},
    {"id": "pink-layer", "name": "Pink daydream top", "tagline": "Pink daydream top", "price": 140000, "oldPrice": 200000, "sale": 30, "image": "IMG_0494", "soldOut": false},
    {"id": "pink-candle", "name": "Pink candle", "tagline": "Pink candle", "price": 90000, "oldPrice": 120000, "sale": 25, "image": "IMG_0496", "soldOut": false},
    {"id": "dot-shirt", "name": "Dotty shirt", "tagline": "Dotty shirt", "price": 120000, "oldPrice": 150000, "sale": 20, "image": "IMG_0497", "soldOut": false},
    {"id": "washed-cap", "name": "Washed denim cap", "tagline": "Washed denim cap", "price": 90000, "oldPrice": 120000, "sale": 25, "image": "IMG_0498", "soldOut": false},
    {"id": "yellow-layer", "name": "Sunshine layered top", "tagline": "Sunshine layered top", "price": 140000, "oldPrice": 200000, "sale": 30, "image": "IMG_0499", "soldOut": false},
    {"id": "denim-shorts", "name": "Patchwork shorts", "tagline": "Patchwork shorts", "price": 180000, "oldPrice": 240000, "sale": 25, "image": "IMG_0500", "soldOut": false},
    {"id": "blue-tee", "name": "Blue mood tee", "tagline": "Blue mood tee", "price": 120000, "oldPrice": 160000, "sale": 25, "image": "IMG_0501", "soldOut": false},
    {"id": "glasses", "name": "Everyday glasses", "tagline": "Everyday glasses", "price": 100000, "oldPrice": 125000, "sale": 20, "image": "IMG_0502", "soldOut": false},
    {"id": "bangle", "name": "Tortoiseshell bangle", "tagline": "Tortoiseshell bangle", "price": 45000, "oldPrice": 60000, "sale": 25, "image": "IMG_0503", "soldOut": false},
    {"id": "nail-stickers", "name": "Nail sticker party", "tagline": "Nail sticker party", "price": 30000, "oldPrice": 50000, "sale": 40, "image": "IMG_0504", "soldOut": false},
    {"id": "pink-set", "name": "Pink layer set", "tagline": "Pink layer set", "price": 150000, "oldPrice": 200000, "sale": 25, "image": "IMG_0506", "soldOut": false},
    {"id": "bracelet-stack", "name": "Sparkle bracelet stack", "tagline": "Sparkle bracelet stack", "price": 60000, "oldPrice": 80000, "sale": 25, "image": "IMG_0507", "soldOut": false},
    {"id": "camera", "name": "Pocket memory camera", "tagline": "Pocket memory camera", "price": 600000, "oldPrice": 800000, "sale": 25, "image": "IMG_0508", "soldOut": false}
  ],
  usernames:['peach.exe','mimi','starry.quynh','luna','buybyebye','clubkid','minty','cloudnine','elle','kim','daydream','nova','lilac.luv'],
  comments:['{item} is so my style ✨','I only came to watch…','That {item} would complete my look','The sale is tempting 👀','Do I want it or the feeling?','One more little thing 💗','Wait, how much is {item}?','My cart is becoming a personality','I already have something like that','The colours!! ✦']
};
window.makeSerotoninRandom=function(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296;};};

// AI-assisted deterministic review URL; ordinary visits always use a fresh cryptographic seed.
window.getSerotoninSeed = function () {
  const value = new URLSearchParams(location.search).get('seed');
  return value !== null && /^\d{1,10}$/.test(value) ? Number(value) >>> 0 : crypto.getRandomValues(new Uint32Array(1))[0];
};

// Preserve the exact street position when arriving from the IDNA landing page.
(() => {
 const params=new URLSearchParams(location.search),x=Number(params.get('streetX')),camera=Number(params.get('streetCamera'));
 if(params.has('streetX')&&Number.isFinite(x)){
  const state=new URLSearchParams({x:String(Math.max(65,Math.min(5986,x))),camera:String(Math.max(0,Math.min(4131,Number.isFinite(camera)?camera:0)))});
  SEROTONIN_CONFIG.streetUrl='../../landing/index.html#'+state.toString();
 }
})();
