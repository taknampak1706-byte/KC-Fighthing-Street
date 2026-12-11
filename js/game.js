// Pixel Rumble — starter prototype.
// Semua karakter, arena, dan efek di sini adalah placeholder orisinal berbasis bentuk Phaser.
const W = 960, H = 540;
const ui = (id) => document.getElementById(id);
const screens = ["menu","select","arena","result"];
function showScreen(name){
  screens.forEach(s => ui(`screen-${s}`).classList.toggle("active",s===name));
}
let selectedFighter = "nova";
let selectedArena = "city";
let gameScene = null;

class BattleScene extends Phaser.Scene {
  constructor(){ super("Battle"); }
  create(){
    gameScene = this;
    this.playerHP = 100; this.cpuHP = 100; this.finished = false;
    this.keys = this.input.keyboard.addKeys({
      left:"A", right:"D", jump:"W", attack:"J", block:"K",
      left2:"LEFT", right2:"RIGHT", jump2:"UP"
    });
    this.drawArena();
    this.player = this.makeFighter(275, 390, selectedFighter, 0x287bd1);
    this.cpu = this.makeFighter(685, 390, "cpu", 0xc94e55);
    this.player.setData("facing",1); this.cpu.setData("facing",-1);
    this.player.setData("speed", selectedFighter==="jax"?230:190);
    this.cpu.setData("speed",145);
    this.physics.add.collider(this.player,this.floor);
    this.physics.add.collider(this.cpu,this.floor);
    this.physics.add.collider(this.player,this.cpu);
    this.addHUD();
    this.timeLeft=90;
    this.timerText=this.add.text(W/2,18,"90",{fontFamily:"monospace",fontSize:"30px",color:"#fff2ce"}).setOrigin(.5).setScrollFactor(0).setDepth(20);
    this.time.addEvent({delay:1000,loop:true,callback:()=>{
      if(this.finished)return;
      this.timeLeft=Math.max(0,this.timeLeft-1);
      this.timerText.setText(String(this.timeLeft));
      if(this.timeLeft===0)this.finish();
    }});
    this.add.text(W/2,55,"ROUND 1",{fontFamily:"monospace",fontSize:"13px",color:"#f3c65b"}).setOrigin(.5).setDepth(20);
    this.cursors=this.input.keyboard.createCursorKeys();
    this.input.keyboard.on("keydown-ESC",()=>this.finish());
  }
  drawArena(){
    const g=this.add.graphics();
    if(selectedArena==="city"){
      g.fillGradientStyle(0x31254d,0x31254d,0x15182e,0x15182e,1);g.fillRect(0,0,W,H);
      // sunset
      g.fillStyle(0xf2a65a,.9);g.fillCircle(760,145,55);
      for(let i=0;i<12;i++){let x=i*90;let h=100+(i*47%150);g.fillStyle(i%2?0x24223d:0x302747,1);g.fillRect(x,300-h,70,h);g.fillStyle(0xe8b955,.55);for(let yy=315-h;yy<285;yy+=25)for(let xx=x+12;xx<x+62;xx+=22)g.fillRect(xx,yy,7,9);}
    } else {
      g.fillGradientStyle(0x132c4c,0x132c4c,0x34254a,0x34254a,1);g.fillRect(0,0,W,H);
      g.fillStyle(0x8ab6d6,.9);g.fillCircle(790,100,35);
      g.fillStyle(0x25263d,1);g.fillRect(0,320,W,160);
      for(let i=0;i<8;i++){g.fillStyle(0x4d4960,1);g.fillRect(i*130,300,90,20);g.fillRect(i*130+12,280,8,40);}
    }
    g.fillStyle(0x171525,1);g.fillRect(0,440,W,100);
    g.fillStyle(0x5c4350,1);g.fillRect(0,440,W,8);
    this.floor=this.physics.add.staticImage(W/2,475,this.makePixelTexture()).setVisible(false);
    this.floor.body.setSize(W,20).setOffset(0,0);
    // foreground floor drawn over the physics body
    const fg=this.add.graphics();fg.fillStyle(0x272137,1);fg.fillRect(0,450,W,90);fg.fillStyle(0x70504a,1);fg.fillRect(0,450,W,5);
    for(let x=20;x<W;x+=80){fg.fillStyle(0x443348,1);fg.fillRect(x,480,42,3);}
  }
  makePixelTexture(){
    const key="invisible-floor";
    if(!this.textures.exists(key)){const t=this.textures.createCanvas(key,4,4);t.context.fillStyle="#fff";t.context.fillRect(0,0,4,4);t.refresh();}
    return key;
  }
  makeFighter(x,y,kind,color){
    const container=this.add.container(x,y);
    const shadow=this.add.ellipse(0,35,76,16,0x080812,.35);
    const body=this.add.rectangle(0,0,34,52,color).setStrokeStyle(3,0x171323);
    const head=this.add.rectangle(0,-39,31,30,kind==="jax"?0xf0b58b:0xd99a76).setStrokeStyle(3,0x171323);
    const hair=this.add.rectangle(0,-55,33,9,kind==="jax"?0x211d2b:0x25202c);
    const band=this.add.rectangle(0,-18,38,7,kind==="jax"?0xe2b74f:0x4ed1c0);
    const leg1=this.add.rectangle(-10,34,12,25,0x28243b).setStrokeStyle(2,0x171323);
    const leg2=this.add.rectangle(10,34,12,25,0x28243b).setStrokeStyle(2,0x171323);
    const arm1=this.add.rectangle(-25,-5,12,31,color).setStrokeStyle(2,0x171323);
    const arm2=this.add.rectangle(25,-5,12,31,color).setStrokeStyle(2,0x171323);
    container.add([shadow,leg1,leg2,body,head,hair,band,arm1,arm2]);
    this.physics.world.enable(container);
    container.body.setSize(38,92).setOffset(-19,-48);
    container.body.setCollideWorldBounds(true);
    container.body.setBounce(0);
    container.body.setMaxVelocity(300,700);
    container.setData("parts",{body,arm1,arm2,leg1,leg2});
    container.setData("kind",kind);
    return container;
  }
  addHUD(){
    this.add.rectangle(250,35,330,18,0x24172f).setStrokeStyle(2,0xf0c15b).setDepth(19);
    this.add.rectangle(710,35,330,18,0x24172f).setStrokeStyle(2,0xf0c15b).setDepth(19);
    this.pBar=this.add.rectangle(250,35,326,14,0x36b879).setOrigin(0,0.5).setDepth(20);
    this.cBar=this.add.rectangle(547,35,326,14,0xe05258).setOrigin(0,0.5).setDepth(20);
    this.add.text(85,15,selectedFighter.toUpperCase(),{fontFamily:"monospace",fontSize:"13px",color:"#fff"}).setDepth(20);
    this.add.text(815,15,"CPU",{fontFamily:"monospace",fontSize:"13px",color:"#fff"}).setDepth(20);
  }
  update(_,dt){
    if(this.finished)return;
    const p=this.player, c=this.cpu, k=this.keys;
    const onGround=p.body.blocked.down||p.body.touching.down;
    let vx=0;
    if(k.left.isDown||this.cursors.left.isDown||touch.left)vx=-p.getData("speed");
    if(k.right.isDown||this.cursors.right.isDown||touch.right)vx=p.getData("speed");
    p.body.setVelocityX(vx);
    if((k.jump.isDown||this.cursors.up.isDown||touch.jump)&&onGround)p.body.setVelocityY(-430);
    const guarding=k.block.isDown||touch.block;
    if(guarding)p.body.setVelocityX(vx*.35);
    if((Phaser.Input.Keyboard.JustDown(k.attack)||touch.attack)&&!this.playerAttackLock){
      this.playerAttackLock=true;touch.attack=false;this.attack(p,c,true);
      this.time.delayedCall(360,()=>this.playerAttackLock=false);
    }
    // Simple opponent AI: approaches, pauses, and performs a light attack.
    const distance=p.x-c.x;
    if(Math.abs(distance)>90)c.body.setVelocityX(distance>0?105:-105);
    else {c.body.setVelocityX(0);if(!this.cpuAttackLock&&Math.random()<.018){this.cpuAttackLock=true;this.attack(c,p,false);this.time.delayedCall(650,()=>this.cpuAttackLock=false);}}
    p.setData("facing",p.x<c.x?1:-1);c.setData("facing",c.x<p.x?1:-1);
    this.playerHP=Math.max(0,this.playerHP);this.cpuHP=Math.max(0,this.cpuHP);
    this.pBar.width=326*this.playerHP/100;this.cBar.width=326*this.cpuHP/100;this.cBar.x=873-this.cBar.width;
    if(this.playerHP<=0||this.cpuHP<=0)this.finish();
  }
  attack(attacker,target,isPlayer){
    const distance=Math.abs(attacker.x-target.x);
    if(distance<125){
      const guarded=isPlayer?false:(this.keys.block.isDown||this.touch.block);
      if(!guarded){
        if(isPlayer)this.cpuHP-=10;else this.playerHP-=7;
        const dir=target.x>attacker.x?1:-1;
        target.body.setVelocity(dir*180,-100);
        const flash=this.add.circle(target.x,target.y-35,18,0xffdf85,.8).setDepth(30);
        this.tweens.add({targets:flash,alpha:0,scale:2,duration:180,onComplete:()=>flash.destroy()});
      }
    }
    const parts=attacker.getData("parts");parts.arm2.rotation=-.9*attacker.getData("facing");
    this.time.delayedCall(180,()=>{if(parts.arm2)parts.arm2.rotation=0;});
  }
  finish(){
    if(this.finished)return;this.finished=true;
    const playerWon=this.cpuHP<=0||(this.playerHP>this.cpuHP);
    ui("result-title").textContent=playerWon?"PLAYER MENANG!":"CPU MENANG!";
    ui("result-copy").textContent=`Sisa energi kamu: ${Math.ceil(this.playerHP)}% • CPU: ${Math.ceil(this.cpuHP)}%`;
    showScreen("result");
  }
}

const config={type:Phaser.AUTO,parent:"game",width:W,height:H,backgroundColor:"#171126",
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
  physics:{default:"arcade",arcade:{gravity:{y:900},debug:false}},
  scene:[BattleScene]};
const game=new Phaser.Game(config);
game.scene.stop("Battle");
game.scene.remove("Battle");
game.scene.add("Battle",BattleScene,false);

ui("start-btn").addEventListener("click",()=>showScreen("select"));
document.querySelectorAll(".fighter-choice").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".fighter-choice").forEach(b=>b.classList.remove("selected"));
  btn.classList.add("selected");selectedFighter=btn.dataset.fighter;
  ui("fighter-desc").textContent=selectedFighter==="nova"?"NOVA — karakter seimbang untuk memulai.":"JAX — karakter cepat dengan gerakan lincah.";
}));
ui("to-arena").addEventListener("click",()=>showScreen("arena"));
document.querySelectorAll(".arena-choice").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".arena-choice").forEach(b=>b.classList.remove("selected"));
  btn.classList.add("selected");selectedArena=btn.dataset.arena;
}));
function startFight(){showScreen("none");game.scene.stop("Battle");game.scene.start("Battle");}
ui("fight-btn").addEventListener("click",startFight);
ui("rematch-btn").addEventListener("click",startFight);
ui("menu-btn").addEventListener("click",()=>{game.scene.stop("Battle");showScreen("menu");});

const touch={left:false,right:false,jump:false,block:false,attack:false};
document.querySelectorAll("#mobile-controls button").forEach(btn=>{
  const key=btn.dataset.key;
  const down=e=>{e.preventDefault();touch[key]=true;};
  const up=e=>{e.preventDefault();touch[key]=false;};
  btn.addEventListener("pointerdown",down);
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>btn.addEventListener(ev,up));
});
