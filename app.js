/* =========================================================
   Anu's Birthday Story - shared engine
   ========================================================= */
const MODE = (typeof window.MODE !== 'undefined') ? window.MODE : 'live';

const PREVIEW_PW = {1:"2017",2:"fpl",3:"chai",4:"college",5:"classes",6:"pune",7:"0707"};

const THEMES = [
  "radial-gradient(120% 90% at 50% 0%, #6d3b4f, #1e0f16 70%)",
  "radial-gradient(120% 90% at 50% 0%, #7a4a2a, #1e1206 70%)",
  "radial-gradient(120% 90% at 50% 0%, #6e4a2e, #1c1208 70%)",
  "radial-gradient(120% 90% at 50% 0%, #7a3350, #20101a 70%)",
  "radial-gradient(120% 90% at 50% 0%, #2e5a4a, #0e1f1a 70%)",
  "radial-gradient(120% 90% at 50% 0%, #2e3f6a, #0e1424 70%)",
  "radial-gradient(120% 90% at 50% 0%, #8a2a5a, #2a0a20 70%)"
];

const ACTIVITIES = [
  {type:"heart-then-puzzle", prompt:"Keep tapping to fill my heart - do not stop or it fades!", reward:"Now solve our puzzle...", photo:"photo.jpg"},
  {type:"scratch",   prompt:"Scratch to reveal what I really felt that day", reward:"You did not just help me pass - you made me notice you."},
  {type:"pop",       prompt:"Pop our little chai cups", words:["every","cup","tasted","better","with","you"], reward:"Best chai dates of my life."},
  {type:"catch",     prompt:"Catch 7 falling hearts", need:7, reward:"I would catch you every single time."},
  {type:"gift",      prompt:"Tap to unwrap your little gift", reward:"My strength has always been you."},
  {type:"fireworks", prompt:"Tap the sky to celebrate us", need:5, reward:"To everything we have built - and all that is still coming."},
  {type:"cake",      prompt:"Light all 7 candles, then make a wish", reward:"Make a wish, my love."}
];

const PUZZLE_STORE="anu_puzzles_v1";
function getPuzzleSolved(day){try{var s=JSON.parse(localStorage.getItem(PUZZLE_STORE)||"{}");return !!s[day];}catch(e){return false;}}
function setPuzzleSolved(day){try{var s=JSON.parse(localStorage.getItem(PUZZLE_STORE)||"{}");s[day]=true;localStorage.setItem(PUZZLE_STORE,JSON.stringify(s));}catch(e){}}

(function starfield(){
  var c=document.getElementById("sky"); if(!c) return;
  var ctx=c.getContext("2d"); var stars=[];
  function resize(){c.width=innerWidth;c.height=innerHeight;
    stars=[];for(var i=0;i<Math.min(160,Math.floor(innerWidth*innerHeight/9000));i++){
      stars.push({x:Math.random()*c.width,y:Math.random()*c.height,r:Math.random()*1.4+.3,t:Math.random()*Math.PI*2,s:Math.random()*0.02+0.004});}}
  resize(); addEventListener("resize",resize);
  (function tick(){ctx.clearRect(0,0,c.width,c.height);
    for(var i=0;i<stars.length;i++){var st=stars[i];st.t+=st.s;var a=0.4+Math.sin(st.t)*0.4;
      ctx.beginPath();ctx.arc(st.x,st.y,st.r,0,7);ctx.fillStyle="rgba(255,240,250,"+a+")";ctx.fill();}
    requestAnimationFrame(tick);})();
})();

(function intro(){
  var el=document.getElementById("typed"); if(!el) return;
  var line="Some stories take years to tell...";
  var i=0;(function type(){ if(i<=line.length){el.textContent=line.slice(0,i++);setTimeout(type,55);} })();
  if(typeof HOME_TITLE!=="undefined"){var n=document.getElementById("introName"); if(n) n.textContent=HOME_TITLE.replace(/^For\s+/i,"");}
})();

function beginStory(){
  var intro=document.getElementById("intro");
  intro.classList.add("hide");
  var j=document.getElementById("journey"); j.classList.add("show");
  setTimeout(function(){intro.style.display="none";animateProgress();},1000);
  tryMusic();
}

async function getTodayStr(){
  if(MODE==="demo") return {date:"2026-07-07",online:true,label:"Demo: pretending it is July 7"};
  if(MODE==="preview") return {date:"2026-07-07",online:true,label:"Preview: everything unlocked"};
  var sources=[
    async function(){var r=await fetch("https://worldtimeapi.org/api/ip",{cache:"no-store"});var j=await r.json();return j.datetime.slice(0,10);},
    async function(){var r=await fetch("https://worldclockapi.com/api/json/utc/now",{cache:"no-store"});var j=await r.json();return j.currentDateTime.slice(0,10);}
  ];
  for(var i=0;i<sources.length;i++){try{var d=await sources[i]();if(/^\d{4}-\d{2}-\d{2}$/.test(d))return{date:d,online:true,label:"Date verified online"};}catch(e){}}
  var n=new Date();var d=n.getFullYear()+"-"+String(n.getMonth()+1).padStart(2,"0")+"-"+String(n.getDate()).padStart(2,"0");
  return {date:d,online:false,label:"Using this device date"};
}

function b64ToBytes(b64){var bin=atob(b64);var u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u;}
async function decrypt(encB64,password){
  var data=b64ToBytes(encB64);var salt=data.slice(0,16),iv=data.slice(16,28),ct=data.slice(28);
  var enc=new TextEncoder();
  var km=await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]);
  var key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:salt,iterations:200000,hash:"SHA-256"},km,{name:"AES-GCM",length:256},false,["decrypt"]);
  return new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:iv},key,ct));
}

var STORE="anu_story_v1";
function getStore(){if(MODE!=="live")return memStore;try{return JSON.parse(localStorage.getItem(STORE))||{};}catch(e){return{};}}
var memStore={};
function saveText(day,text){if(MODE==="live"){var s=getStore();s[day]=text;localStorage.setItem(STORE,JSON.stringify(s));}else memStore[day]=text;}

var TODAY="0000-00-00";
var current=0;
function unlockedByDate(ch){return MODE==="preview"?true:TODAY>=ch.date;}
function dayDiff(a,b){return Math.round((new Date(b+"T00:00:00")-new Date(a+"T00:00:00"))/86400000);}

function render(){
  var tl=document.getElementById("timeline"); tl.innerHTML="<div class=\"progress-line\" id=\"progressLine\"></div>";
  var store=getStore();
  CHAPTERS.forEach(function(ch,idx){
    var open=unlockedByDate(ch); var read=!!store[ch.day];
    var node=document.createElement("div");
    node.className="node "+(idx%2?"right":"left")+" "+(open?(read?"read":"available"):"locked");
    var state;
    if(!open){var d=dayDiff(TODAY,ch.date);var t=d<=0?"opening soon":(d===1?"opens tomorrow":"opens in "+d+" days");
      state="<div class=\"state\"><span class=\"lock\">locked - "+t+"</span></div>";}
    else if(read) state="<div class=\"state\"><span class=\"done\">opened - tap to re-read</span></div>";
    else state=MODE==="preview"?"<div class=\"state\"><span class=\"ready\">tap to read</span></div>"
                               :"<div class=\"state\"><span class=\"ready\">tap to unlock</span></div>";
    node.innerHTML="<div class=\"dot\">"+ch.day+"</div><div class=\"card\"><h3>"+ch.title+"</h3><div class=\"teaser\">"+(ch.teaser||"")+"</div>"+state+"</div>";
    node.querySelector(".card").addEventListener("click",function(){onChapterClick(idx,node);});
    node.querySelector(".dot").addEventListener("click",function(){onChapterClick(idx,node);});
    tl.appendChild(node);
  });
}
function animateProgress(){
  var nodes=document.querySelectorAll(".node");
  var lastOpen=-1; CHAPTERS.forEach(function(ch,i){if(unlockedByDate(ch))lastOpen=i;});
  if(lastOpen<0)return;
  var target=nodes[lastOpen];
  var h=target.offsetTop+27;
  var pl=document.getElementById("progressLine"); if(pl) pl.style.height=h+"px";
}

async function onChapterClick(idx,node){
  var ch=CHAPTERS[idx];
  if(!unlockedByDate(ch)){
    node.querySelector(".card").classList.add("shake");
    setTimeout(function(){node.querySelector(".card").classList.remove("shake");},500);
    return;
  }
  var store=getStore();
  if(MODE==="preview"){ openReader(idx, await safeDecrypt(ch, PREVIEW_PW[ch.day])); return; }
  if(store[ch.day]){ openReader(idx, store[ch.day]); return; }
  askPassword(idx);
}
async function safeDecrypt(ch,pw){try{return ch.enc?await decrypt(ch.enc,pw):"(No story set yet.)";}catch(e){return "(Could not decrypt)";}}

var pendingIdx=null;
function askPassword(idx){
  pendingIdx=idx;var ch=CHAPTERS[idx];
  document.getElementById("pwTitle").textContent=ch.title;
  document.getElementById("pwInput").value="";
  document.getElementById("pwErr").textContent="";
  document.getElementById("pwModal").classList.add("show");
  setTimeout(function(){document.getElementById("pwInput").focus();},100);
}
function closePw(){document.getElementById("pwModal").classList.remove("show");}
async function submitPw(){
  var ch=CHAPTERS[pendingIdx];var err=document.getElementById("pwErr");
  var val=document.getElementById("pwInput").value.trim();
  if(!val){err.textContent="Please type the password from your book.";return;}
  if(!ch.enc){err.textContent="(This chapter is not set up yet.)";return;}
  err.textContent="Opening...";
  try{var text=await decrypt(ch.enc,val);saveText(ch.day,text);closePw();openReader(pendingIdx,text);render();animateProgress();}
  catch(e){err.textContent="That password did not work for this chapter";}
}

function openReader(idx,text){
  current=idx;var ch=CHAPTERS[idx];
  document.getElementById("readerBg").style.background=THEMES[idx]||THEMES[0];
  document.getElementById("rTitle").textContent=ch.title;
  document.getElementById("rRibbon").textContent="Day "+ch.day;
  var story=document.getElementById("story");story.innerHTML="";
  var paras=text.split(/\n\s*\n/);
  paras.forEach(function(par,i){
    var p=document.createElement("p");
    p.textContent=par;
    p.style.animationDelay=(0.15+i*0.5)+"s";
    if(/Shantanu/.test(par)) p.className="sign";
    story.appendChild(p);
  });
  document.getElementById("prevBtn").disabled = idx===0 || (MODE!=="preview" && !canOpen(idx-1));
  document.getElementById("nextBtn").disabled = true;
  renderActivity(idx, paras.length);
  document.getElementById("reader").classList.add("show");
  spawnPetals();
  document.getElementById("reader").scrollTop=0;
}

var ACT_CLEAN=[];
function clearActivity(){ACT_CLEAN.forEach(function(f){try{f();}catch(e){}});ACT_CLEAN=[];}

function renderActivity(idx, paraCount){
  clearActivity();
  var inner=document.querySelector(".reader-inner");
  var act=document.getElementById("activity");
  if(!act){act=document.createElement("div");act.id="activity";act.className="activity";
    inner.insertBefore(act, document.querySelector(".nav"));}
  act.innerHTML="";
  var cfg=ACTIVITIES[idx];
  if(!cfg){
    var nextBtn=document.getElementById("nextBtn");
    if(nextBtn && idx < CHAPTERS.length-1 && (MODE==="preview" || canOpen(idx+1))) nextBtn.disabled=false;
    return;
  }
  var prompt=document.createElement("div");prompt.className="a-prompt";prompt.textContent=cfg.prompt;
  var reward=document.createElement("div");reward.className="a-reward";reward.textContent=cfg.reward;
  var stage=document.createElement("div");
  act.appendChild(prompt);act.appendChild(stage);act.appendChild(reward);
  var done=function(){
    reward.classList.add("show");
    var nextBtn=document.getElementById("nextBtn");
    if(nextBtn && idx < CHAPTERS.length-1 && (MODE==="preview" || canOpen(idx+1))) nextBtn.disabled=false;
  };

  if(cfg.type==="heart") buildHeart(stage,done);
  else if(cfg.type==="heart-then-puzzle") buildHeartThenPuzzle(stage,cfg.photo,current+1,done);
  else if(cfg.type==="scratch") buildScratch(stage,cfg.reward,function(){reward.textContent="";done();});
  else if(cfg.type==="pop") buildPop(stage,cfg.words,done);
  else if(cfg.type==="catch") buildCatch(stage,cfg.need,done);
  else if(cfg.type==="gift") buildGift(stage,done);
  else if(cfg.type==="fireworks") buildFireworks(stage,cfg.need,done);
  else if(cfg.type==="cake") buildCake(stage,done);
  else if(cfg.type==="puzzle") buildPuzzle(stage,cfg.photo,current+1,function(){done();setPuzzleSolved(current+1);});
}

function burst(x,y,host,emoji){
  for(var i=0;i<6;i++){
    var s=document.createElement("span");s.textContent=emoji||"heart";
    s.style.cssText="position:fixed;left:"+x+"px;top:"+y+"px;font-size:"+(12+Math.random()*14)+"px;pointer-events:none;z-index:67;";
    document.body.appendChild(s);
    var dx=(Math.random()-.5)*120, dy=-40-Math.random()*90;
    s.animate([{transform:"translate(0,0) scale(.6)",opacity:1},{transform:"translate("+dx+"px,"+dy+"px) scale(1.2)",opacity:0}],
              {duration:700+Math.random()*400,easing:"cubic-bezier(.2,.7,.3,1)"}).onfinish=function(){this.effect.target.remove();};
  }
}

var HEART_PATH="M12 21s-7.5-4.9-10-9.3C.6 8.6 2.2 5 5.7 5 7.9 5 9.6 6.3 12 9c2.4-2.7 4.1-4 6.3-4C21.8 5 23.4 8.6 22 11.7 19.5 16.1 12 21 12 21z";

function buildHeartThenPuzzle(stage,photoSrc,day,done){
  // Check if puzzle already solved - show image with option to replay
  if(getPuzzleSolved(day)){
    stage.innerHTML="<div style=\"text-align:center;padding:20px;\"><p style=\"font-size:20px;color:#7a2f46;\">You solved our puzzle!</p><img src=\""+photoSrc+"\" style=\"max-width:300px;border-radius:12px;margin:16px 0;\"><br><button id=\"replayPuzzle\" style=\"padding:10px 20px;border:1px solid #7a2f46;background:none;color:#7a2f46;border-radius:20px;cursor:pointer;font-size:14px;\">Play again</button></div>";
    done();
    stage.querySelector("#replayPuzzle").addEventListener("click",function(){
      try{var ss=JSON.parse(localStorage.getItem(PUZZLE_STORE)||"{}");delete ss[day];localStorage.setItem(PUZZLE_STORE,JSON.stringify(ss));}catch(e){}
      openFullPagePuzzle(photoSrc,day,function(){done();setPuzzleSolved(day);});
    });
    return;
  }

  // First build the heart
  stage.innerHTML="<div class=\"heartwrap\"><svg viewBox=\"0 0 24 24\"><defs><clipPath id=\"hclip\"><path d=\""+HEART_PATH+"\"/></clipPath></defs><path d=\""+HEART_PATH+"\" fill=\"#f7e0e6\"/><g clip-path=\"url(#hclip)\"><rect id=\"hfill\" x=\"0\" y=\"24\" width=\"24\" height=\"0\" fill=\"#e23b5a\"/></g><path d=\""+HEART_PATH+"\" fill=\"none\" stroke=\"#c14b66\" stroke-width=\"1.2\"/></svg><div class=\"heartcount\" id=\"hcount\">tap fast!</div></div>";
  var wrap=stage.querySelector(".heartwrap"), fill=stage.querySelector("#hfill"), count=stage.querySelector("#hcount");
  var v=0, full=false;
  var TAP=0.14, DECAY=0.005;
  function paint(){var h=24*v;fill.setAttribute("height",h);fill.setAttribute("y",24-h);}
  function tap(e){
    if(full)return; v=Math.min(1,v+TAP); paint();
    wrap.animate([{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"scale(1)"}],{duration:160});
    var t=(e.touches?e.touches[0]:e); if(t&&t.clientX) burst(t.clientX,t.clientY,wrap,"*");
    count.textContent = Math.round(v*100)+"%";
    if(v>=1){
      full=true;
      count.textContent="Full! Opening puzzle...";
      var r=wrap.getBoundingClientRect();
      burst(r.left+r.width/2,r.top+r.height/2,wrap);
      setTimeout(function(){openFullPagePuzzle(photoSrc,day,done);},800);
    }
  }
  wrap.addEventListener("click",tap);
  wrap.addEventListener("touchstart",function(e){tap(e);e.preventDefault();},{passive:false});
  var raf;
  (function loop(){ if(!full){ v=Math.max(0,v-DECAY); paint();
      if(v>0&&!full) count.textContent=Math.round(v*100)+"%"; }
    raf=requestAnimationFrame(loop); })();
  ACT_CLEAN.push(function(){cancelAnimationFrame(raf);});
}

function openFullPagePuzzle(photoSrc,day,done){
  var overlay=document.createElement("div");
  overlay.id="puzzleOverlay";
  overlay.className="puzzle-overlay";
  overlay.innerHTML="<div class=\"puzzle-full\"><h2>Solve the puzzle to see us together</h2><div class=\"puzzle-container\" id=\"puzzleContainer\"></div><div class=\"puzzle-status\" id=\"puzzleFullStatus\">drag tiles to their correct positions</div></div>";
  document.body.appendChild(overlay);
  setTimeout(function(){overlay.classList.add("show");},50);

  var container=document.getElementById("puzzleContainer");
  var status=document.getElementById("puzzleFullStatus");
  var GRID=4, SIZE=Math.min(Math.min(window.innerWidth,window.innerHeight)-80, 420), TILE=SIZE/GRID;

  container.style.width=SIZE+"px";
  container.style.height=SIZE+"px";

  // Create shuffled order
  var order=[];for(var i=0;i<GRID*GRID;i++)order.push(i);
  do{order.sort(function(){return Math.random()-.5;});}while(isSolved(order));
  function isSolved(o){for(var i=0;i<o.length;i++)if(o[i]!==i)return false;return true;}

  // Create tiles
  order.forEach(function(correctIdx,currentPos){
    var tile=document.createElement("div");
    tile.className="puzzle-tile";
    tile.dataset.correct=correctIdx;
    tile.dataset.pos=currentPos;
    tile.style.width=TILE+"px";
    tile.style.height=TILE+"px";
    tile.style.backgroundImage="url("+photoSrc+")";
    tile.style.backgroundSize=SIZE+"px "+SIZE+"px";
    var cx=(correctIdx%GRID)*TILE, cy=Math.floor(correctIdx/GRID)*TILE;
    tile.style.backgroundPosition="-"+cx+"px -"+cy+"px";
    updateTilePos(tile,currentPos);
    container.appendChild(tile);
  });

  function updateTilePos(tile,pos){
    var x=(pos%GRID)*TILE, y=Math.floor(pos/GRID)*TILE;
    tile.style.left=x+"px"; tile.style.top=y+"px";
  }

  var dragging=null, startX, startY, startLeft, startTop;

  function onStart(e){
    if(container.classList.contains("solved"))return;
    var t=e.target.closest(".puzzle-tile"); if(!t)return;
    dragging=t; t.style.zIndex=10;
    var ev=e.touches?e.touches[0]:e;
    startX=ev.clientX; startY=ev.clientY;
    startLeft=parseFloat(t.style.left); startTop=parseFloat(t.style.top);
    e.preventDefault();
  }
  function onMove(e){
    if(!dragging)return;
    var ev=e.touches?e.touches[0]:e;
    var dx=ev.clientX-startX, dy=ev.clientY-startY;
    dragging.style.left=(startLeft+dx)+"px";
    dragging.style.top=(startTop+dy)+"px";
    e.preventDefault();
  }
  function onEnd(e){
    if(!dragging)return;
    var tile=dragging; dragging=null; tile.style.zIndex="";
    var cx=parseFloat(tile.style.left)+TILE/2, cy=parseFloat(tile.style.top)+TILE/2;
    var newPos=Math.floor(cy/TILE)*GRID + Math.floor(cx/TILE);
    newPos=Math.max(0,Math.min(GRID*GRID-1,newPos));
    var oldPos=parseInt(tile.dataset.pos);
    if(newPos!==oldPos){
      var tiles=container.querySelectorAll(".puzzle-tile");
      var other=null;
      for(var i=0;i<tiles.length;i++){if(parseInt(tiles[i].dataset.pos)===newPos){other=tiles[i];break;}}
      if(other){
        other.dataset.pos=oldPos;
        updateTilePos(other,oldPos);
        checkCorrect(other);
      }
      tile.dataset.pos=newPos;
    }
    updateTilePos(tile,parseInt(tile.dataset.pos));
    checkCorrect(tile);
    checkWin();
  }

  function checkCorrect(tile){
    var pos=parseInt(tile.dataset.pos), correct=parseInt(tile.dataset.correct);
    if(pos===correct)tile.classList.add("correct");else tile.classList.remove("correct");
  }
  function checkWin(){
    var tiles=container.querySelectorAll(".puzzle-tile");
    var solved=true;
    for(var i=0;i<tiles.length;i++){if(parseInt(tiles[i].dataset.pos)!==parseInt(tiles[i].dataset.correct)){solved=false;break;}}
    if(solved){
      status.textContent="Solved! This is us. Always.";
      status.classList.add("done");
      container.classList.add("solved");
      // Show complete image
      var img=document.createElement("img");
      img.src=photoSrc;
      img.className="puzzle-complete-img";
      container.innerHTML="";
      container.appendChild(img);
      // Burst effect
      var r=container.getBoundingClientRect();
      for(var k=0;k<5;k++)setTimeout(function(){burst(r.left+r.width/2,r.top+r.height/2,container);},k*100);
      // Save and close after delay
      setPuzzleSolved(day);
      setTimeout(function(){
        overlay.classList.remove("show");
        setTimeout(function(){overlay.remove();done();},500);
      },2500);
    }
  }

  container.addEventListener("mousedown",onStart);
  container.addEventListener("mousemove",onMove);
  document.addEventListener("mouseup",onEnd);
  container.addEventListener("touchstart",onStart,{passive:false});
  container.addEventListener("touchmove",onMove,{passive:false});
  document.addEventListener("touchend",onEnd);

  var cleanupPuzzle=function(){
    document.removeEventListener("mouseup",onEnd);
    document.removeEventListener("touchend",onEnd);
    var ov=document.getElementById("puzzleOverlay");
    if(ov)ov.remove();
  };
  ACT_CLEAN.push(cleanupPuzzle);

  // Initial check
  container.querySelectorAll(".puzzle-tile").forEach(checkCorrect);
}

function buildHeart(stage,done){
  stage.innerHTML="<div class=\"heartwrap\"><svg viewBox=\"0 0 24 24\"><defs><clipPath id=\"hclip\"><path d=\""+HEART_PATH+"\"/></clipPath></defs><path d=\""+HEART_PATH+"\" fill=\"#f7e0e6\"/><g clip-path=\"url(#hclip)\"><rect id=\"hfill\" x=\"0\" y=\"24\" width=\"24\" height=\"0\" fill=\"#e23b5a\"/></g><path d=\""+HEART_PATH+"\" fill=\"none\" stroke=\"#c14b66\" stroke-width=\"1.2\"/></svg><div class=\"heartcount\" id=\"hcount\">tap fast!</div></div>";
  var wrap=stage.querySelector(".heartwrap"), fill=stage.querySelector("#hfill"), count=stage.querySelector("#hcount");
  var v=0, full=false;
  var TAP=0.16, DECAY=0.006;
  function paint(){var h=24*v;fill.setAttribute("height",h);fill.setAttribute("y",24-h);}
  function tap(e){
    if(full)return; v=Math.min(1,v+TAP); paint();
    wrap.animate([{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"scale(1)"}],{duration:160});
    var t=(e.touches?e.touches[0]:e); if(t&&t.clientX) burst(t.clientX,t.clientY,wrap,"*");
    count.textContent = Math.round(v*100)+"%";
    if(v>=1){full=true;count.textContent="full!";var r=wrap.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,wrap);done();}
  }
  wrap.addEventListener("click",tap);
  wrap.addEventListener("touchstart",function(e){tap(e);e.preventDefault();},{passive:false});
  var raf;
  (function loop(){ if(!full){ v=Math.max(0,v-DECAY); paint();
      if(v>0&&!full) count.textContent=Math.round(v*100)+"%"; }
    raf=requestAnimationFrame(loop); })();
  ACT_CLEAN.push(function(){cancelAnimationFrame(raf);});
}

function buildScratch(stage,text,done){
  stage.innerHTML="<div class=\"scratch\"><div class=\"hidden\">"+text+"</div><canvas></canvas></div>";
  var cv=stage.querySelector("canvas"); var box=stage.querySelector(".scratch");
  function size(){cv.width=box.clientWidth;cv.height=box.clientHeight;
    var g=cv.getContext("2d");g.fillStyle="#cdbfae";g.fillRect(0,0,cv.width,cv.height);
    g.fillStyle="#8a7a66";g.font="15px Lato";g.textAlign="center";g.fillText("scratch here",cv.width/2,cv.height/2);}
  setTimeout(size,30);
  var ctx=cv.getContext("2d"); var drawing=false, cleared=false;
  function pos(e){var r=cv.getBoundingClientRect();var t=e.touches?e.touches[0]:e;return{x:t.clientX-r.left,y:t.clientY-r.top};}
  function scratch(e){if(!drawing)return;var p=pos(e);ctx.globalCompositeOperation="destination-out";
    ctx.beginPath();ctx.arc(p.x,p.y,20,0,7);ctx.fill();checkCleared();e.preventDefault();}
  function checkCleared(){if(cleared)return;var d=ctx.getImageData(0,0,cv.width,cv.height).data;var clear=0;
    for(var i=3;i<d.length;i+=32)if(d[i]===0)clear++;
    if(clear/(d.length/32)>0.5){cleared=true;cv.style.transition="opacity .5s";cv.style.opacity="0";done();}}
  cv.addEventListener("mousedown",function(e){drawing=true;scratch(e);});
  cv.addEventListener("mousemove",scratch);
  addEventListener("mouseup",function(){drawing=false;});
  cv.addEventListener("touchstart",function(e){drawing=true;scratch(e);},{passive:false});
  cv.addEventListener("touchmove",scratch);
  cv.addEventListener("touchend",function(){drawing=false;});
}

function buildPop(stage,words,done){
  stage.innerHTML="<div class=\"popbox\"></div><div class=\"popwords\"></div>";
  var box=stage.querySelector(".popbox"), out=stage.querySelector(".popwords");
  words.forEach(function(w,i){var s=document.createElement("span");s.textContent=w+" ";s.dataset.i=i;out.appendChild(s);});
  var popped=0;
  words.forEach(function(w,i){
    var h=document.createElement("div");h.className="ph";h.textContent="*";
    h.style.left=(10+((i*53)%300))+"px";
    h.style.top=(12+((i*37)%110))+"px";
    h.addEventListener("click",function(e){
      var r=h.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,box);
      h.remove();popped++;
      var span=out.querySelector("span[data-i=\""+i+"\"]");if(span)span.classList.add("show");
      if(popped>=words.length)done();
    });
    box.appendChild(h);
  });
}

function buildCatch(stage,need,done){
  stage.innerHTML="<div class=\"catchbox\"></div><div class=\"catchcount\">caught 0 / "+need+"</div>";
  var box=stage.querySelector(".catchbox"), count=stage.querySelector(".catchcount");
  var caught=0, finished=false;
  function spawn(){
    if(finished)return;
    var h=document.createElement("div");h.className="ch";h.textContent="*";
    var x=10+Math.random()*(box.clientWidth-44);
    h.style.left=x+"px";h.style.top="-30px";
    box.appendChild(h);
    var anim=h.animate([{transform:"translateY(0)"},{transform:"translateY("+(box.clientHeight+40)+"px)"}],
                       {duration:2200+Math.random()*1200,easing:"linear"});
    anim.onfinish=function(){h.remove();};
    h.addEventListener("click",function(){
      if(finished)return; anim.cancel();
      var r=h.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,box);
      h.remove();caught++;count.textContent="caught "+caught+" / "+need;
      if(caught>=need){finished=true;clearInterval(iv);done();}
    });
    h.addEventListener("touchstart",function(e){e.preventDefault();h.click();},{passive:false});
  }
  var iv=setInterval(spawn,750); spawn();
  ACT_CLEAN.push(function(){finished=true;clearInterval(iv);});
}

function buildGift(stage,done){
  stage.innerHTML="<div class=\"giftbox\">GIFT</div><div class=\"heartcount\" id=\"gtip\">tap 3x to open</div>";
  var g=stage.querySelector(".giftbox"), tip=stage.querySelector("#gtip");
  var taps=0, open=false;
  g.addEventListener("click",function(){
    if(open)return; taps++;
    g.animate([{transform:"rotate(-8deg)"},{transform:"rotate(8deg)"},{transform:"rotate(0)"}],{duration:260});
    if(taps>=3){open=true;g.textContent="OPEN!";tip.textContent="";
      var r=g.getBoundingClientRect();for(var k=0;k<3;k++)setTimeout(function(){burst(r.left+r.width/2,r.top+r.height/2,g);},k*120);
      done();}
    else tip.textContent=(3-taps)+" more...";
  });
}

function buildFireworks(stage,need,done){
  stage.innerHTML="<div class=\"fwbox\"><canvas></canvas></div><div class=\"fwcount\">tap to launch (0 / "+need+")</div>";
  var box=stage.querySelector(".fwbox"), cv=stage.querySelector("canvas"), count=stage.querySelector(".fwcount");
  function size(){cv.width=box.clientWidth;cv.height=box.clientHeight;}
  setTimeout(size,30);
  var ctx=cv.getContext("2d"); var parts=[], launched=0, finished=false;
  var cols=["#f49ab0","#e8b86a","#ffffff","#ff6b8a","#ffd98a","#9be8b0"];
  function pop(x,y){var c=cols[Math.floor(Math.random()*cols.length)];
    for(var i=0;i<28;i++){var a=Math.PI*2*i/28,sp=1.5+Math.random()*2.6;
      parts.push({x:x,y:y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1,c:c});}}
  function launch(e){
    if(finished)return; var r=cv.getBoundingClientRect();var t=e.touches?e.touches[0]:e;
    pop((t.clientX-r.left)||cv.width/2,(t.clientY-r.top)||cv.height/2);
    launched++; count.textContent="tap to launch ("+launched+" / "+need+")";
    if(launched>=need){finished=true;count.textContent="beautiful, like us";done();}
    e.preventDefault();
  }
  box.addEventListener("click",launch);
  box.addEventListener("touchstart",launch,{passive:false});
  var raf;
  (function loop(){ctx.clearRect(0,0,cv.width,cv.height);
    parts.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.vy+=0.04;p.life-=0.016;
      if(p.life>0){ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,2.4,0,7);ctx.fill();}});
    ctx.globalAlpha=1; parts=parts.filter(function(p){return p.life>0;});
    raf=requestAnimationFrame(loop);})();
  ACT_CLEAN.push(function(){cancelAnimationFrame(raf);});
}

function buildPuzzle(stage,photoSrc,day,done){
  var GRID=3, SIZE=280, TILE=SIZE/GRID;
  if(getPuzzleSolved(day)){
    stage.innerHTML="<div class=\"puzzlewrap\"><div class=\"puzzlebox solved\"><img class=\"complete-img\" src=\""+photoSrc+"\" alt=\"Us\"></div><div class=\"puzzlecount done\">Already solved!</div></div>";
    done();
    return;
  }
  var order=[];for(var i=0;i<GRID*GRID;i++)order.push(i);
  do{order.sort(function(){return Math.random()-.5;});}while(isSolved(order));
  function isSolved(o){for(var i=0;i<o.length;i++)if(o[i]!==i)return false;return true;}

  stage.innerHTML="<div class=\"puzzlewrap\"><div class=\"puzzlebox\" id=\"puzzleBox\"><img class=\"complete-img\" src=\""+photoSrc+"\" alt=\"Us\"></div><div class=\"puzzlecount\" id=\"puzzleStatus\">drag tiles to solve</div></div>";
  var box=stage.querySelector("#puzzleBox"), status=stage.querySelector("#puzzleStatus");

  order.forEach(function(correctIdx,currentPos){
    var tile=document.createElement("div");
    tile.className="tile";
    tile.dataset.correct=correctIdx;
    tile.dataset.pos=currentPos;
    tile.style.width=TILE+"px";
    tile.style.height=TILE+"px";
    tile.style.backgroundImage="url("+photoSrc+")";
    var cx=(correctIdx%GRID)*TILE, cy=Math.floor(correctIdx/GRID)*TILE;
    tile.style.backgroundPosition="-"+cx+"px -"+cy+"px";
    updateTilePos(tile,currentPos);
    box.appendChild(tile);
  });

  function updateTilePos(tile,pos){
    var x=(pos%GRID)*TILE, y=Math.floor(pos/GRID)*TILE;
    tile.style.left=x+"px"; tile.style.top=y+"px";
  }

  var dragging=null, startX, startY, startLeft, startTop;

  function onStart(e){
    if(box.classList.contains("solved"))return;
    var t=e.target.closest(".tile"); if(!t)return;
    dragging=t; t.style.zIndex=10;
    var ev=e.touches?e.touches[0]:e;
    startX=ev.clientX; startY=ev.clientY;
    startLeft=parseFloat(t.style.left); startTop=parseFloat(t.style.top);
    e.preventDefault();
  }
  function onMove(e){
    if(!dragging)return;
    var ev=e.touches?e.touches[0]:e;
    var dx=ev.clientX-startX, dy=ev.clientY-startY;
    dragging.style.left=(startLeft+dx)+"px";
    dragging.style.top=(startTop+dy)+"px";
    e.preventDefault();
  }
  function onEnd(e){
    if(!dragging)return;
    var tile=dragging; dragging=null; tile.style.zIndex="";
    var cx=parseFloat(tile.style.left)+TILE/2, cy=parseFloat(tile.style.top)+TILE/2;
    var newPos=Math.floor(cy/TILE)*GRID + Math.floor(cx/TILE);
    newPos=Math.max(0,Math.min(GRID*GRID-1,newPos));
    var oldPos=parseInt(tile.dataset.pos);
    if(newPos!==oldPos){
      var tiles=box.querySelectorAll(".tile");
      var other=null;
      for(var i=0;i<tiles.length;i++){if(parseInt(tiles[i].dataset.pos)===newPos){other=tiles[i];break;}}
      if(other){
        other.dataset.pos=oldPos;
        updateTilePos(other,oldPos);
        checkCorrect(other);
      }
      tile.dataset.pos=newPos;
    }
    updateTilePos(tile,parseInt(tile.dataset.pos));
    checkCorrect(tile);
    checkWin();
  }

  function checkCorrect(tile){
    var pos=parseInt(tile.dataset.pos), correct=parseInt(tile.dataset.correct);
    if(pos===correct)tile.classList.add("correct");else tile.classList.remove("correct");
  }
  function checkWin(){
    var tiles=box.querySelectorAll(".tile");
    var solved=true;
    for(var i=0;i<tiles.length;i++){if(parseInt(tiles[i].dataset.pos)!==parseInt(tiles[i].dataset.correct)){solved=false;break;}}
    if(solved){
      status.textContent="Solved!"; status.classList.add("done");
      box.classList.add("solved");
      var r=box.getBoundingClientRect();
      for(var k=0;k<3;k++)setTimeout(function(){burst(r.left+r.width/2,r.top+r.height/2,box);},k*150);
      done();
    }
  }

  box.addEventListener("mousedown",onStart);
  box.addEventListener("mousemove",onMove);
  document.addEventListener("mouseup",onEnd);
  box.addEventListener("touchstart",onStart,{passive:false});
  box.addEventListener("touchmove",onMove,{passive:false});
  document.addEventListener("touchend",onEnd);
  ACT_CLEAN.push(function(){
    document.removeEventListener("mouseup",onEnd);
    document.removeEventListener("touchend",onEnd);
  });
  box.querySelectorAll(".tile").forEach(checkCorrect);
}

function buildCake(stage,done){
  var lit=0, total=7;
  var candles="";for(var i=0;i<total;i++)candles+="<div class=\"candle\" data-i=\""+i+"\"></div>";
  stage.innerHTML="<div class=\"cake\"><div class=\"candles\">"+candles+"</div><div class=\"base\"></div></div><div><button class=\"blowbtn\" id=\"blowBtn\" disabled>make a wish and blow</button></div>";
  stage.querySelectorAll(".candle").forEach(function(c){c.addEventListener("click",function(){
    if(c.classList.contains("lit"))return;c.classList.add("lit");lit++;
    if(lit>=total)stage.querySelector("#blowBtn").disabled=false;
  });});
  stage.querySelector("#blowBtn").addEventListener("click",function(){
    stage.querySelectorAll(".candle").forEach(function(c){c.classList.remove("lit");});
    done();birthday();
  });
}

function canOpen(idx){if(idx<0||idx>=CHAPTERS.length)return false;var ch=CHAPTERS[idx];return unlockedByDate(ch)&&(MODE==="preview"||!!getStore()[ch.day]);}
async function step(d){
  var n=current+d;if(n<0||n>=CHAPTERS.length)return;
  var ch=CHAPTERS[n];
  if(MODE==="preview"){openReader(n,await safeDecrypt(ch,PREVIEW_PW[ch.day]));return;}
  var store=getStore();
  if(store[ch.day]) openReader(n,store[ch.day]);
}
function closeReader(){document.getElementById("reader").classList.remove("show");hideBirthday();clearActivity();}

function spawnPetals(){
  var p=document.getElementById("petals");p.innerHTML="";
  var ic=["*","*","*","*"];
  for(var i=0;i<14;i++){var s=document.createElement("span");s.textContent=ic[i%ic.length];
    s.style.left=(i*7+ (i%3)*4)+"%";s.style.fontSize=(12+(i%4)*6)+"px";
    s.style.color=i%2?"#f6b8cf":"#e8c275";
    s.style.animationDuration=(8+(i%6)*2)+"s";s.style.animationDelay=(i*0.6)+"s";p.appendChild(s);}
}

function birthday(){
  var b=document.getElementById("bday");b.classList.add("show");
  confettiBurst();
}
function hideBirthday(){var b=document.getElementById("bday");if(b)b.classList.remove("show");
  var c=document.getElementById("confetti");if(c)c.style.display="none";}
function confettiBurst(){
  var cv=document.getElementById("confetti");if(!cv)return;cv.style.display="block";
  var ctx=cv.getContext("2d");cv.width=innerWidth;cv.height=innerHeight;
  var cols=["#f6b8cf","#e8c275","#ffffff","#ff8fb1","#ffd98a"];
  var parts=[];for(var i=0;i<160;i++){parts.push({x:Math.random()*cv.width,y:-20-Math.random()*cv.height*0.5,
    r:4+Math.random()*5,c:cols[Math.floor(Math.random()*cols.length)],
    vy:2+Math.random()*3,vx:-1.5+Math.random()*3,a:Math.random()*7,va:-.2+Math.random()*.4});}
  var frames=0;
  (function run(){frames++;ctx.clearRect(0,0,cv.width,cv.height);
    for(var i=0;i<parts.length;i++){var p=parts[i];p.y+=p.vy;p.x+=p.vx;p.a+=p.va;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=p.c;
      ctx.fillRect(-p.r/2,-p.r/2,p.r,p.r*1.6);ctx.restore();
      if(p.y>cv.height+20){p.y=-20;p.x=Math.random()*cv.width;}}
    if(frames<520)requestAnimationFrame(run);else cv.style.display="none";})();
}

var musicOn=false;
function tryMusic(){var a=document.getElementById("bgm");if(!a)return;
  a.volume=0.0;a.play().then(function(){fadeMusic(0.35);musicOn=true;updMusicBtn();}).catch(function(){});}
function fadeMusic(to){var a=document.getElementById("bgm");if(!a)return;var v=a.volume;
  var dir=to>v?0.01:-0.01;var t=setInterval(function(){v+=dir;if((dir>0&&v>=to)||(dir<0&&v<=to)){v=to;clearInterval(t);}a.volume=Math.max(0,Math.min(1,v));},40);}
function toggleMusic(){var a=document.getElementById("bgm");if(!a)return;
  if(musicOn){a.pause();musicOn=false;}else{a.play().then(function(){fadeMusic(0.35);musicOn=true;}).catch(function(){});}
  updMusicBtn();}
function updMusicBtn(){var b=document.getElementById("music");if(b)b.textContent=musicOn?"ON":"OFF";}

window.addEventListener("keydown",function(e){
  if(e.key==="Escape")closeReader();
  if(document.getElementById("reader").classList.contains("show")){
    if(e.key==="ArrowRight")step(1);if(e.key==="ArrowLeft")step(-1);}
  if(document.getElementById("pwModal").classList.contains("show")&&e.key==="Enter")submitPw();
});

(async function(){
  if(typeof HOME_TITLE!=="undefined"){var h=document.getElementById("jTitle");if(h)h.textContent=HOME_TITLE;}
  if(typeof HOME_SUBTITLE!=="undefined"){var s=document.getElementById("jSub");if(s)s.textContent=HOME_SUBTITLE;}
  var result=await getTodayStr();TODAY=result.date;
  var cn=document.getElementById("jClock");if(cn)cn.textContent=result.label;
  render();
  if(!document.getElementById("intro")){var j=document.getElementById("journey");j.classList.add("show");animateProgress();}
})();
