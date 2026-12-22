// WISHIFY by Tran Thanh Tam. Written with AI assistance (Claude) for code, mathematics and physics;
// all AI output was reviewed and edited by Tran Thanh Tam.
"use strict";

// The receipt: the front shows what happened, the back the supply chain, the tear-off a promise.
function createReflection(room) {
  const page=room.querySelector(".bill-stage");
  const paper=page.querySelector(".paper-content");
  const serial=page.querySelector(".serial");
  const heading=page.querySelector("h2");
  const story=page.querySelector(".story");
  const question=page.querySelector(".question");
  const buttons=page.querySelector(".reflection-actions");
  const back=page.querySelector(".reconsider");
  const wishes={
    love:["closeness","Send a voice note","Make time for a friend",4],
    belong:["a place to belong","Save someone a seat","Invite a friend along",16],
    happy:["a little joy","Play a favourite song","Dance with a friend",12],
    beauty:["a kinder reflection","Keep an unedited photo","Put the mirror down",0],
    body:["freedom to move","Move for fun","Stretch for a minute",8],
    fame:["someone to listen","Share an idea in person","Call a good listener",20],
    peace:["a moment of quiet","Mute notifications","Take a quiet walk",24]
  };
  // An example physical bottle, not an estimate for this visitor.
  const costs=[
    ["Making it","Materials + energy","A glass furnace reaches 1,300–1,600°C to melt ingredients such as sand and recycled glass. A “free” bottle still takes energy.","Glass Alliance Europe","https://glassallianceeurope.eu/the-world-of-glass/"],
    ["Sending it","Packaging + fuel","An oversized box takes up space on a truck. Smaller packs can fit more bottles per trip and reduce the number of journeys.","US EPA · Shipping","https://nepis.epa.gov/Exe/ZyPURL.cgi?Dockey=P100X04U.TXT"],
    ["Discarding it","Waste","A pump and its bottle may need different recycling routes. Check local guidance. Refilling a reusable bottle avoids making a new one.","US EPA · Reuse","https://www.epa.gov/recycle/reducing-and-reusing-basics"]
  ];
  let record,reason,layer;
  const ticket=page.querySelector(".bill");
  const portrait=page.querySelector(".portrait-print");
  const canvas=portrait.querySelector("canvas");
  const flip=page.querySelector("#flip-ticket");
  const zoom=room.querySelector("#portrait-view");
  const downloads=room.querySelectorAll(".save-print");
  let imageUrl,revision=0;
  function releaseImage(){
    if(imageUrl)URL.revokeObjectURL(imageUrl);
    imageUrl=null;
    zoom.querySelector("img").removeAttribute("src");
    for(const link of downloads){
      link.removeAttribute("href");
      link.setAttribute("aria-disabled","true");
      link.textContent="Preparing…";
    }
  }
  function renderPrint(pledge){
    const version=++revision;
    releaseImage();
    const names=record.samples.join(", ")||record.wish;
    const alt="Your "+record.wish.toUpperCase()+" portrait. Sampled "+names+". "+
      record.blessings+" blessings produced, "+(record.blessings-2)+" added automatically.";
    canvas.setAttribute("aria-label",alt);
    portrait.title="Enlarge your desire portrait";
    portrait.disabled=true;
    wishPrint.print(canvas,record,pledge);
    canvas.toBlob(blob=>publishPrint(blob,version,alt),"image/png");
  }
  // A newer print (version) replaces this one; otherwise enable the enlarged view and Save PNG.
  function publishPrint(blob,version,alt){
    if(version!==revision)return;
    imageUrl=blob?URL.createObjectURL(blob):canvas.toDataURL("image/png");
    const image=zoom.querySelector("img");image.src=imageUrl;image.alt=alt;
    portrait.disabled=false;
    for(const link of downloads){
      link.download="WISHIFY-"+record.wish.toUpperCase()+"-"+record.seed.toString(16).padStart(8,"0")+".png";
      link.href=imageUrl;link.removeAttribute("aria-disabled");link.textContent="Save PNG";
    }
  }
  function showPortrait(on){
    ticket.hidden=on;portrait.hidden=!on;
    flip.textContent=on?["Order details","Hidden costs","My promise"][Number(page.dataset.step)-1]:"View portrait";
  }
  flip.onclick=()=>showPortrait(portrait.hidden);
  portrait.onclick=()=>zoom.showModal();
  zoom.querySelector("#close-print").onclick=()=>zoom.close();
  zoom.addEventListener("click",e=>{if(e.target===zoom)zoom.close();});
  const node=(tag,text,style)=>{
    const el=document.createElement(tag);el.textContent=text;if(style)el.className=style;return el;
  };
  function start(step,title,description,prompt,choices,previous) {
    page.dataset.step=step;
    showPortrait(step===1);
    page.querySelector(".chapter").textContent=["01 / 03     Recognise the pattern","02 / 03     Question the consumption","03 / 03     SDG 12.8"][step-1];
    heading.textContent=title;
    story.textContent=description;
    question.textContent=prompt;question.hidden=!prompt;
    buttons.replaceChildren(...choices.map(choiceButton));
    back.hidden=!previous;back.onclick=previous||null;
    if(!page.hidden)heading.focus({preventScroll:true});
  }
  function choiceButton([label,fn],i){
    const b=node("button",label,"pill "+(i?"pill-violet":"pill-gloss"));
    b.type="button";b.addEventListener("click",fn);return b;
  }
  function receipt(){
    const {blessings,tookRefill,wish}=record;
    orderSummary();
    serial.textContent="WISHIFY  /  "+wish.toUpperCase()+"  /  "+String(blessings).padStart(4,"0");
    renderPrint();
    start(1,"When will more be enough?",receiptStory(),"What kept you here?",[
      ["The feeling",()=>turn(0)],[tookRefill?"The free offer":"Another wish",()=>turn(1)],["Curiosity",()=>turn(2)]
    ]);
  }
  function orderSummary(){
    const {blessings,upgrades,count,duration}=record;
    const summary=node("dl","","tally-lines");
    const rows=[["Your requests",2],["Added automatically",blessings-2],["Blessings produced",blessings],["Extra upgrades",upgrades],["Pop-ups shown",count],["Time in overload",Math.floor(duration/60)+":"+String(duration%60).padStart(2,"0")]];
    for(const [label,n] of rows)summary.append(node("dt",label),node("dd",n));
    paper.replaceChildren(node("h3","Order summary"),summary);
  }
  // Tell the visitor what they did: hands or pointer, refill, extra blessings, closed pop-ups.
  function receiptStory(){
    const {blessings,closed,tookRefill,wish}=record;
    const gesture=record.tracks.slice(1).some(p=>p.length>1)?"Your hands shaped the petals on this receipt. ":record.tracks[0].length>1?"Your movements shaped the petals on this receipt. ":"";
    const invitation=tookRefill?"You said yes to one free refill.":"You came back for a second wish.";
    const result=" I added "+(blessings-2)+" more blessings without asking.";
    const feedback=closed?" You closed "+closed+(closed===1?" pop-up":" pop-ups")+" and triggered "+3*closed+" more.":"";
    return wishPrint.reflections[wish]+" "+gesture+invitation+result+feedback;
  }
  function turn(index) {
    if(page.dataset.step==="3")renderPrint();
    if(reason!==index)layer=0;
    reason=index;
    const {wish,tookRefill}=record;
    const [need,first,second]=wishes[wish];
    hiddenCosts();
    serial.textContent="WISHIFY  /  "+wish.toUpperCase()+"  /  REVERSE";
    start(2,["Can you bottle that feeling?",tookRefill?"Who pays for “free”?":"What comes with “more”?","What did the offer hide?"][reason],
      turnLead(need,tookRefill),"For "+need+", what could you try instead?",[[first,()=>keep(first)],[second,()=>keep(second)]],receipt);
  }
  // The back of the paper: one line per cost; tapping a line shows its source.
  function hiddenCosts(){
    const labels=node("div","","cost-lines");
    const detail=node("p","","cost-detail");
    detail.setAttribute("aria-live","polite");
    const explain=i=>explainCost(labels,detail,i);
    for(const [i,[name,material]] of costs.entries()){
      const row=node("button","");row.type="button";
      row.append(node("span",name),node("strong",material));
      row.addEventListener("click",()=>explain(i));labels.append(row);
    }
    paper.replaceChildren(node("h3","Hidden costs"),node("p","Tap a line to follow a real bottle.","paper-tip"),labels,detail);
    explain(layer);
  }
  function explainCost(labels,detail,i){
    layer=i;
    Array.from(labels.children).forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));
    detail.textContent=costs[i][2];
    const source=node("a",costs[i][3],"source");
    source.href=costs[i][4];source.target="_blank";source.rel="noopener noreferrer";
    detail.append(source);
  }
  function turnLead(need,tookRefill){
    return [
      "You came for "+need+". I kept offering copies of the same bottle. Would another one give you what you came for?",
      tookRefill?"A zero on the price tag made it easy to say yes. The materials, packaging and delivery still had a cost.":"I made buying again easier than pausing. Each new bottle still needs materials, packaging and delivery.",
      "You wanted to see what would happen next. I turned that curiosity into an order. In a shop, you can explore without checking out."
    ][reason];
  }
  function keep(action){
    promisePaper(action);
    serial.textContent="WISHIFY  /  "+record.wish.toUpperCase()+"  /  KEEP";
    start(3,"Before asking for more, ask yourself what you truly need.",
      "Every unnecessary purchase requires resources and can generate waste. Your portrait now carries your promise.",
      "Your worth was never in the bottle.",[["New player",()=>{backToShop();newPlayer();}],["Back to shop",()=>backToShop()]],()=>turn(reason));
    renderPrint(action);
    showPortrait(true);
    const goal=node("a","SDG 12.8");
    goal.href="https://sdgs.un.org/goals/goal12";goal.target="_blank";goal.rel="noopener noreferrer";
    page.querySelector(".chapter").replaceChildren("03 / 03     ",goal);
  }
  // The tear-off: the visitor's chosen action and a no-purchase stamp.
  function promisePaper(action){
    const [need,,,tile]=wishes[record.wish];
    const icon=node("span","");wishEffects.setMotif(icon,tile);
    icon.classList.add("paper-motif");icon.setAttribute("aria-hidden","true");
    paper.replaceChildren(node("h3","A wish to keep"),icon,node("p","Next time I want "+need+", I’ll…","paper-plan"),node("strong",action,"paper-action"),node("span","NO PURCHASE NEEDED","free-stamp"));
  }
  return {
    show(details){record=details;reason=null;layer=0;page.hidden=false;receipt();},
    hide(){revision++;releaseImage();if(zoom.open)zoom.close();
      canvas.getContext("2d").clearRect(0,0,canvas.width,canvas.height);
      page.hidden=true;record=null;buttons.replaceChildren();paper.replaceChildren();back.onclick=null;}
  };
}
