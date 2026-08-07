const START=100000;
let balance=Number(localStorage.getItem("rs_dummy_tokens")||START);
let bet=100, current="slots";
const $=id=>document.getElementById(id);
const fmt=n=>Math.floor(n).toLocaleString("en-GB");
const suits=["♠","♥","♦","♣"], ranks=["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
let deck=[], player=[], dealer=[], shoe=[];

function save(){localStorage.setItem("rs_dummy_tokens",balance); $("balance").textContent=fmt(balance)}
function reset(){balance=START;save();render()}
function charge(){if(balance<bet){notice("Not enough dummy tokens.");return false} balance-=bet;save();return true}
function payout(n){balance+=n;save()}
function notice(t){const n=$("notice");if(n)n.textContent=t}
function chips(){return `<div class="chips"><span>Bet</span><button onclick="setBet(25)">25</button><button onclick="setBet(100)">100</button><button onclick="setBet(500)">500</button><button onclick="setBet(1000)">1K</button><button class="reset" onclick="reset()">Reset</button></div>`}
function setBet(n){bet=n;render()}
function showGame(g){current=g;document.querySelectorAll(".tab").forEach((x,i)=>x.classList.toggle("active",["slots","roulette","blackjack","baccarat","craps"][i]===g));render()}
function render(){save();({slots:renderSlots,roulette:renderRoulette,blackjack:renderBlackjack,baccarat:renderBaccarat,craps:renderCraps})[current]()}

const slotSets={
  "Royal Reels":["♛","7","♦","A","★","7"],
  "Neon Fortune":["💎","🍒","7","🔔","⭐","🍀"],
  "Golden Pharaoh":["𓂀","𓆣","𓃭","7","👑","💎"]
};
let slotName="Royal Reels";
function renderSlots(){
 $("game").innerHTML=`<div class="play-panel"><p class="eyebrow">SLOT LOUNGE</p><h2>${slotName}</h2>
 <div class="slot-picker">${Object.keys(slotSets).map(x=>`<button class="${x===slotName?'selected':''}" onclick="slotName='${x}';render()"> ${x}</button>`).join("")}</div>
 <div class="slot-machine"><div class="reels"><div id="s1">♛</div><div id="s2">7</div><div id="s3">♛</div></div><div class="payline">MATCH 3 = 10× • MATCH 2 = 2×</div></div>
 ${chips()}<button class="primary bigbtn" onclick="spinSlots()">SPIN • ${fmt(bet)}</button><div id="notice" class="notice"></div></div>`
}
function spinSlots(){
 if(!charge())return;
 const s=slotSets[slotName], a=s[Math.floor(Math.random()*s.length)],b=s[Math.floor(Math.random()*s.length)],c=s[Math.floor(Math.random()*s.length)];
 $("s1").textContent=a;$("s2").textContent=b;$("s3").textContent=c;
 let w=0;if(a===b&&b===c)w=bet*10;else if(a===b||b===c||a===c)w=bet*2;
 payout(w);notice(w?`WIN! +${fmt(w)} dummy tokens`:"No win — spin again.");
}

function renderRoulette(){
 $("game").innerHTML=`<div class="play-panel"><p class="eyebrow">EUROPEAN ROULETTE</p><h2>Royal Roulette</h2>
 <div class="roulette-area"><div class="wheel">0</div><div class="roulette-bets">
 ${["red","black","green"].map(c=>`<button class="roulette-choice ${c}" onclick="spinRoulette('${c}')">${c.toUpperCase()}${c==="green"?" • 14×":" • 2×"}</button>`).join("")}
 </div></div>${chips()}<div id="notice" class="notice"></div></div>`
}
function spinRoulette(pick){
 if(!charge())return;
 const n=Math.floor(Math.random()*37), red=[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
 const colour=n===0?"green":red.includes(n)?"red":"black";
 const w=colour===pick?bet*(pick==="green"?14:2):0;payout(w);
 document.querySelector(".wheel").textContent=n;notice(`Ball: ${n} ${colour.toUpperCase()} — ${w?`WIN +${fmt(w)}`:"No win"}`);
}

function newDeck(){deck=[];for(const s of suits)for(const r of ranks)deck.push({s,r});deck.sort(()=>Math.random()-.5)}
function cardValue(cs){let t=0,a=0;for(const c of cs){t+=c.r==="A"?11:["K","Q","J"].includes(c.r)?10:Number(c.r);if(c.r==="A")a++}while(t>21&&a--)t-=10;return t}
function card(c,hidden=false){return `<div class="card ${["♥","♦"].includes(c.s)?"red":""}">${hidden?"?":c.r+c.s}</div>`}
function renderBlackjack(){
 $("game").innerHTML=`<div class="play-panel"><p class="eyebrow">BLACKJACK</p><h2>Blackjack Royale</h2>
 <div class="table"><div><b>DEALER</b><div class="cards">${dealer.length?card(dealer[0])+card(dealer[1],dealer.length===2&&window.bjLive):"—"}</div></div>
 <div class="score">${player.length?`Player ${cardValue(player)} • Dealer ${bjLive?"?":cardValue(dealer)}`:"Place your bet and deal."}</div>
 <div><b>PLAYER</b><div class="cards">${player.map(c=>card(c)).join("")||"—"}</div></div></div>
 ${chips()}<div class="actions"><button class="primary" onclick="dealBJ()">DEAL</button><button onclick="hitBJ()">HIT</button><button onclick="standBJ()">STAND</button></div><div id="notice" class="notice"></div></div>`
}
let bjLive=false;
function dealBJ(){if(!charge())return;newDeck();player=[deck.pop(),deck.pop()];dealer=[deck.pop(),deck.pop()];bjLive=true;render();if(cardValue(player)===21)standBJ()}
function hitBJ(){if(!bjLive){notice("Deal first.");return}player.push(deck.pop());if(cardValue(player)>21)finishBJ();else render()}
function standBJ(){if(!bjLive){notice("Deal first.");return}while(cardValue(dealer)<17)dealer.push(deck.pop());finishBJ()}
function finishBJ(){bjLive=false;const p=cardValue(player),d=cardValue(dealer);let w=0;if(p<=21&&(d>21||p>d))w=bet*2;else if(p===d)w=bet;payout(w);render();notice(w?`Round complete — +${fmt(w)} dummy tokens`:`Round complete — no win`)}

function renderBaccarat(){
 $("game").innerHTML=`<div class="play-panel"><p class="eyebrow">BACCARAT</p><h2>Royal Baccarat</h2>
 <div class="baccarat"><div><b>PLAYER</b><div id="bp" class="cards"></div><strong id="pv">—</strong></div><div class="vs">VS</div><div><b>BANKER</b><div id="bb" class="cards"></div><strong id="bv">—</strong></div></div>
 ${chips()}<div class="actions"><button class="primary" onclick="dealBaccarat('player')">BET PLAYER • 2×</button><button onclick="dealBaccarat('banker')">BET BANKER • 2×</button><button onclick="dealBaccarat('tie')">BET TIE • 9×</button></div><div id="notice" class="notice"></div></div>`
}
function bacVal(cs){return cardValue(cs)%10}
function dealBaccarat(pick){
 if(!charge())return;newDeck();let p=[deck.pop(),deck.pop()],b=[deck.pop(),deck.pop()];let pv=bacVal(p),bv=bacVal(b);
 if(pv<6&&bv<6){p.push(deck.pop());pv=bacVal(p);if(bv<6)b.push(deck.pop())}
 $("bp").innerHTML=p.map(c=>card(c)).join("");$("bb").innerHTML=b.map(c=>card(c)).join("");$("pv").textContent=pv;$("bv").textContent=bv;
 const winner=pv===bv?"tie":pv>bv?"player":"banker";let w=winner===pick?bet*(pick==="tie"?9:2):0;payout(w);notice(`${winner.toUpperCase()} wins — ${w?`+${fmt(w)}`:"no win"} dummy tokens`)}

function dice(){return [1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)]}
function renderCraps(){
 $("game").innerHTML=`<div class="play-panel"><p class="eyebrow">CRAPS</p><h2>Royal Craps</h2><div class="dice"><span id="d1">⚄</span><span id="d2">⚄</span></div>
 <div class="craps-info">PASS LINE • 2× on a win</div>${chips()}<button class="primary bigbtn" onclick="rollCraps()">ROLL • ${fmt(bet)}</button><div id="notice" class="notice"></div></div>`
}
function rollCraps(){
 if(!charge())return;let [a,b]=dice(),t=a+b;const map=["","⚀","⚁","⚂","⚃","⚄","⚅"];$("d1").textContent=map[a];$("d2").textContent=map[b];
 let win=[7,11].includes(t),lose=[2,3,12].includes(t);if(win)payout(bet*2);notice(win?`Natural ${t} — +${fmt(bet*2)}`:lose?`Craps ${t} — no win`:`Point ${t} — demo round ends here; roll again.`)}

render();
