let balance = Number(localStorage.getItem("royalspin_balance") || 10000);
let currentBet = 100;
const $ = id => document.getElementById(id);
function fmt(n){ return n.toLocaleString("en-GB"); }
function updateBalance(){ $("balance").textContent=fmt(balance); $("heroBalance").textContent=fmt(balance); localStorage.setItem("royalspin_balance",balance); }
function scrollToGames(){ $("games").scrollIntoView({behavior:"smooth"}); }
function resetBalance(){ balance=10000; updateBalance(); }

function openGame(type){
  $("modal").classList.remove("hidden");
  if(type==="slots") slots();
  if(type==="roulette") roulette();
  if(type==="blackjack") blackjack();
}
function closeGame(){ $("modal").classList.add("hidden"); }

function shell(title, sub, body){
  $("gameContent").innerHTML=`<h2 class="play-title">${title}</h2><p class="play-sub">${sub}</p>${body}`;
}
function betControls(){
 return `<div class="controls">
  <button class="bet ${currentBet===25?'active':''}" onclick="setBet(25)">25</button>
  <button class="bet ${currentBet===100?'active':''}" onclick="setBet(100)">100</button>
  <button class="bet ${currentBet===250?'active':''}" onclick="setBet(250)">250</button>
  <button class="bet ${currentBet===500?'active':''}" onclick="setBet(500)">500</button>
 </div>`;
}
function setBet(n){currentBet=n; const type=$("gameContent").dataset.type; if(type==="slots")slots(); if(type==="roulette")roulette(); if(type==="blackjack")blackjack();}

const symbols=["7","♛","♦","★","♣"];
function slots(){
 $("gameContent").dataset.type="slots";
 shell("Royal Slots","Spin the reels using virtual credits only.",
 `<div class="result"><div class="reels"><div class="reel" id="r1">7</div><div class="reel" id="r2">♛</div><div class="reel" id="r3">7</div></div></div>
 ${betControls()}<div class="controls"><button class="action" onclick="spin()">SPIN • ${fmt(currentBet)}</button></div><div class="notice" id="notice"></div>`);
}
function spin(){
 if(balance<currentBet){$("notice").textContent="Not enough virtual credits.";return}
 balance-=currentBet;
 const a=symbols[Math.floor(Math.random()*symbols.length)],b=symbols[Math.floor(Math.random()*symbols.length)],c=symbols[Math.floor(Math.random()*symbols.length)];
 ["r1","r2","r3"].forEach((id,i)=>$(id).textContent=[a,b,c][i]);
 let win=0;
 if(a===b&&b===c) win=currentBet*10;
 else if(a===b||b===c||a===c) win=currentBet*2;
 balance+=win; updateBalance();
 $("notice").textContent=win?`You won ${fmt(win)} credits!`:"No win this spin.";
}

function roulette(){
 $("gameContent").dataset.type="roulette";
 shell("European Roulette","Pick red, black or green 0.",
 `<div class="result"><div class="wheel" id="wheel">0</div></div>
 ${betControls()}<div class="controls">
 <button class="bet" onclick="rollRoulette('red')">RED</button><button class="bet" onclick="rollRoulette('black')">BLACK</button><button class="bet" onclick="rollRoulette('green')">GREEN</button>
 </div><div class="notice" id="notice"></div>`);
}
function rollRoulette(pick){
 if(balance<currentBet){$("notice").textContent="Not enough virtual credits.";return}
 balance-=currentBet;
 const n=Math.floor(Math.random()*37);
 const color=n===0?"green":([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(n)?"red":"black");
 $("wheel").textContent=n; let win=0;
 if(color===pick) win=pick==="green"?currentBet*14:currentBet*2;
 balance+=win; updateBalance();
 $("notice").textContent=win?`Number ${n} • ${color.toUpperCase()} — won ${fmt(win)} credits!`:`Number ${n} • ${color.toUpperCase()} — no win.`;
}

let deck=[];
function makeDeck(){const suits=["♠","♥","♦","♣"], ranks=["A","2","3","4","5","6","7","8","9","10","J","Q","K"];deck=[];for(const s of suits)for(const r of ranks)deck.push({r,s});deck.sort(()=>Math.random()-.5);}
function val(cards){let t=0,a=0;for(const c of cards){t+=c.r==="A"?11:["K","Q","J"].includes(c.r)?10:Number(c.r);if(c.r==="A")a++}while(t>21&&a--)t-=10;return t;}
function card(c){return `<div class="playing-card ${["♥","♦"].includes(c.s)?"red":""}">${c.r}${c.s}</div>`}
function blackjack(){
 shell("Blackjack","Beat the dealer without going over 21.",
 `<div class="score" id="score">Press Deal to start.</div><div class="result"><div><div class="cards" id="dealer"></div><div style="height:12px"></div><div class="cards" id="player"></div></div></div>
 ${betControls()}<div class="controls"><button class="action" onclick="dealBJ()">DEAL</button><button class="bet" onclick="hitBJ()">HIT</button><button class="bet" onclick="standBJ()">STAND</button></div><div class="notice" id="notice"></div>`);
}
let player=[],dealer=[],bjActive=false;
function dealBJ(){if(balance<currentBet){$("notice").textContent="Not enough virtual credits.";return}balance-=currentBet;makeDeck();player=[deck.pop(),deck.pop()];dealer=[deck.pop(),deck.pop()];bjActive=true;renderBJ();if(val(player)===21)finishBJ();}
function renderBJ(){ $("dealer").innerHTML=card(dealer[0])+(bjActive?`<div class="playing-card">?</div>`:card(dealer[1]));$("player").innerHTML=player.map(card).join("");$("score").textContent=`You: ${val(player)} • Dealer: ${bjActive?"?":val(dealer)}`;updateBalance();}
function hitBJ(){if(!bjActive){$("notice").textContent="Deal first.";return}player.push(deck.pop());renderBJ();if(val(player)>21)finishBJ();}
function standBJ(){if(!bjActive){$("notice").textContent="Deal first.";return}while(val(dealer)<17)dealer.push(deck.pop());finishBJ();}
function finishBJ(){if(!bjActive && $("notice").textContent.includes("won")) return;bjActive=false;let p=val(player),d=val(dealer),win=0;if(p<=21&&(d>21||p>d))win=currentBet*2;else if(p===d)win=currentBet;balance+=win;renderBJ();$("notice").textContent=win?`Round complete — you received ${fmt(win)} credits.`:`Round complete — no win.`;}
updateBalance();
