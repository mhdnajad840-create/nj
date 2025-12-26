/* 🔥 Firebase (replace keys) */
firebase.initializeApp({
  apiKey: "YOUR_KEY",
  databaseURL: "https://YOUR_PROJECT.firebaseio.com"
});
const db = firebase.database();

/* 🎮 Game setup */
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const box = 20;

let snake, dir, food, score, level, speed, skin;
let paused = false, started = false, game;
let highScore = localStorage.getItem("highScore") || 0;

/* 🔊 Sounds */
const eatSound = document.getElementById("eatSound");
const gameOverSound = document.getElementById("gameOverSound");
const levelSound = document.getElementById("levelSound");
const bgMusic = document.getElementById("bgMusic");

/* ♻️ Load settings */
window.onload = () => {
  if (localStorage.getItem("theme") === "light")
    document.body.classList.add("light");

  skin = localStorage.getItem("skin") || "lime";

  if (localStorage.getItem("music") !== "off")
    bgMusic.play();
};

/* 🔥 Start */
function startGame() {
  document.getElementById("splash").style.display = "none";
  init();
}

/* Init */
function init() {
  snake = [{x:180,y:180}];
  dir = "RIGHT";
  food = spawnFood();
  score = 0;
  level = 1;
  speed = 200;
  restart();
}

/* Helpers */
function spawnFood() {
  return {
    x: Math.floor(Math.random()*17)*box,
    y: Math.floor(Math.random()*17)*box
  };
}

function vibrate(ms=40){
  if(navigator.vibrate) navigator.vibrate(ms);
}

/* Controls */
function setDir(d){
  vibrate();
  if(d==="UP"&&dir!=="DOWN")dir=d;
  if(d==="DOWN"&&dir!=="UP")dir=d;
  if(d==="LEFT"&&dir!=="RIGHT")dir=d;
  if(d==="RIGHT"&&dir!=="LEFT")dir=d;
}

document.addEventListener("keydown",e=>{
  if(e.key.includes("Arrow"))
    setDir(e.key.replace("Arrow","").toUpperCase());
});

/* Swipe */
let sx,sy;
canvas.addEventListener("touchstart",e=>{
  sx=e.touches[0].clientX; sy=e.touches[0].clientY;
});
canvas.addEventListener("touchend",e=>{
  let dx=e.changedTouches[0].clientX-sx;
  let dy=e.changedTouches[0].clientY-sy;
  Math.abs(dx)>Math.abs(dy)?
    setDir(dx>0?"RIGHT":"LEFT"):
    setDir(dy>0?"DOWN":"UP");
});

/* Theme */
function toggleTheme(){
  document.body.classList.toggle("light");
  localStorage.setItem("theme",
    document.body.classList.contains("light")?"light":"dark");
}

/* Skin */
function setSkin(c){
  skin=c;
  localStorage.setItem("skin",c);
}

/* Music */
function toggleMusic(){
  if(bgMusic.paused){
    bgMusic.play();
    localStorage.setItem("music","on");
  } else {
    bgMusic.pause();
    localStorage.setItem("music","off");
  }
}

/* Pause */
function togglePause(){
  paused=!paused;
  document.getElementById("pauseBtn").innerText =
    paused?"▶ Resume":"⏸ Pause";
}

/* Fullscreen */
function openFullscreen(){
  vibrate(80);
  document.documentElement.requestFullscreen?.();
}
document.addEventListener("touchstart",openFullscreen,{once:true});

/* Game Loop */
function draw(){
  if(paused) return;

  ctx.clearRect(0,0,360,360);

  snake.forEach((s,i)=>{
    ctx.fillStyle=i? "green":skin;
    ctx.fillRect(s.x,s.y,box,box);
  });

  ctx.fillStyle="red";
  ctx.fillRect(food.x,food.y,box,box);

  let head={...snake[0]};
  if(dir==="UP")head.y-=box;
  if(dir==="DOWN")head.y+=box;
  if(dir==="LEFT")head.x-=box;
  if(dir==="RIGHT")head.x+=box;

  if(head.x===food.x&&head.y===food.y){
    eatSound.play();
    food=spawnFood();
    score++;
    if(score>highScore){
      highScore=score;
      localStorage.setItem("highScore",highScore);
    }
    if(score%5===0){
      level++; speed-=20; levelSound.play(); restart();
    }
  } else snake.pop();

  if(head.x<0||head.y<0||head.x>=360||head.y>=360||
     snake.some(s=>s.x===head.x&&s.y===head.y)){
    gameOverSound.play();
    db.ref("scores").push({score});
    clearInterval(game);
    alert("Game Over");
    location.reload();
  }

  snake.unshift(head);
  info.innerText=`Score:${score} | High:${highScore} | Level:${level}`;
}

function restart(){
  clearInterval(game);
  game=setInterval(draw,speed);
}