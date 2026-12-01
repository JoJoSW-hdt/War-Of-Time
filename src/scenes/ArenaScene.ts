import Phaser from "phaser";
import { Apprentice } from "../entities/Apprentice";

type Enemy = Phaser.Physics.Arcade.Sprite & { hp: number; maxHp: number; nextHit: number; boss?: boolean };

export class ArenaScene extends Phaser.Scene {
  private player!: Apprentice; private enemies: Enemy[]=[]; private hp=100; private exp=0; private level=1;
  private wave=1; private kills=0; private hud!: Phaser.GameObjects.Text; private message!: Phaser.GameObjects.Text;
  private gameOver=false; private victory=false; private waveTransition=false;
  constructor(){super("Arena");}

  create(){
    this.hp=100;this.exp=0;this.level=1;this.wave=1;this.kills=0;this.gameOver=false;this.victory=false;this.waveTransition=false;this.enemies=[];
    this.physics.world.setBounds(0,0,1800,1100);this.cameras.main.setBounds(0,0,1800,1100);
    this.drawArena();this.createTextures();this.player=new Apprentice(this,900,550);this.cameras.main.startFollow(this.player,true,0.08,0.08);
    this.spawnWave();
    this.hud=this.add.text(18,18,"",{fontFamily:"Arial",fontSize:"17px",color:"#fff4d0",backgroundColor:"#18233ddd",padding:{x:12,y:10}}).setScrollFactor(0).setDepth(1000);
    this.add.text(18,67,"WASD/setas mover • J combo • Q corte • E explosão • R especial",{fontFamily:"Arial",fontSize:"13px",color:"#fff",backgroundColor:"#18233dbb",padding:{x:10,y:7}}).setScrollFactor(0).setDepth(1000);
    this.message=this.add.text(480,300,"",{fontFamily:"Arial",fontSize:"28px",color:"#fff4d0",backgroundColor:"#18233ddd",padding:{x:18,y:14},align:"center"}).setOrigin(.5).setScrollFactor(0).setDepth(2000);
    this.events.on("player-attack",(x:number,y:number,f:Phaser.Math.Vector2,combo:number)=>this.attack(x,y,f,combo));
    this.events.on("player-skill",(x:number,y:number,f:Phaser.Math.Vector2,index:number)=>this.skill(x,y,f,index));
    this.updateHud();
  }

  update(time:number,delta:number){
    if(this.gameOver||this.victory){if(Phaser.Input.Keyboard.JustDown(this.input.keyboard!.addKey("ENTER")))this.scene.restart();return;}
    this.player.update(time,delta);
    for(const enemy of [...this.enemies]){
      if(!enemy.active)continue;
      const distance=Phaser.Math.Distance.Between(this.player.x,this.player.y,enemy.x,enemy.y);
      const speed=enemy.boss?76:58;
      if(distance>(enemy.boss?56:34))this.physics.moveToObject(enemy,this.player,speed);
      else{enemy.setVelocity(0,0);if(time>enemy.nextHit){enemy.nextHit=time+(enemy.boss?850:1100);this.hp=Math.max(0,this.hp-(enemy.boss?12:5));this.updateHud();if(this.hp<=0)this.endGame(false);}}
      enemy.setDepth(enemy.y);
    }
    if(this.enemies.length===0&&!this.gameOver&&!this.victory){
      if(this.wave===3){this.victory=true;this.message.setText("VITÓRIA!\nArena concluída\nENTER para jogar novamente");}
      else{this.wave++;this.time.delayedCall(1100,()=>{if(!this.gameOver&&!this.victory)this.spawnWave();});}
      this.updateHud();
    }
  }

  private drawArena(){
    const g=this.add.graphics();g.fillGradientStyle(0x73b879,0x73b879,0x4d925e,0x4d925e,1);g.fillRect(0,0,1800,1100);
    g.fillStyle(0x9acb82,.35);for(let i=0;i<150;i++)g.fillCircle(Phaser.Math.Between(25,1775),Phaser.Math.Between(25,1075),Phaser.Math.Between(3,11));
    g.fillStyle(0xcdb58b,.95);g.fillRoundedRect(420,350,960,400,100);
    g.fillStyle(0x8cbb76,.8);for(let i=0;i<18;i++)g.fillCircle(Phaser.Math.Between(460,1340),Phaser.Math.Between(390,710),Phaser.Math.Between(12,28));
    g.lineStyle(10,0x386c49,.9);g.strokeRect(12,12,1776,1076);g.setDepth(-10);
  }

  private createTextures(){
    const g=this.make.graphics({x:0,y:0});
    g.fillStyle(0x28345c);g.fillRoundedRect(10,18,28,30,8);g.fillStyle(0xe8b995);g.fillCircle(24,13,11);
    g.fillStyle(0x39243a);g.fillRect(12,4,24,8);g.fillStyle(0xc49a48);g.fillRect(9,28,30,5);
    g.generateTexture("apprentice-placeholder",48,52);g.clear();
    g.fillStyle(0xe66c91);g.fillEllipse(18,17,34,28);g.fillStyle(0x382c49);g.fillCircle(12,16,2);g.fillCircle(24,16,2);g.fillStyle(0xffb7c9,.8);g.fillCircle(7,21,3);g.fillCircle(29,21,3);
    g.generateTexture("slime",36,28);g.clear();
    g.fillStyle(0x8d64cb);g.fillEllipse(35,32,66,60);g.fillStyle(0xffe6a3);g.fillCircle(22,28,5);g.fillCircle(48,28,5);g.fillStyle(0x39254c);g.fillCircle(22,28,2);g.fillCircle(48,28,2);
    g.generateTexture("boss-slime",70,64);g.destroy();
  }

  private spawnWave(){
    const count=this.wave===1?4:this.wave===2?7:1;
    if(this.wave===3){this.spawnEnemy(900,260,true);return;}
    for(let i=0;i<count;i++){const angle=(Math.PI*2*i)/count;this.spawnEnemy(900+Math.cos(angle)*330,550+Math.sin(angle)*260);}
    this.updateHud();
  }
  private spawnEnemy(x:number,y:number,boss=false){
    const enemy=this.physics.add.sprite(x,y,boss?"boss-slime":"slime") as Enemy;
    enemy.setScale(boss?1.7:1.8).setCollideWorldBounds(true).setDepth(y);
    (enemy.body as Phaser.Physics.Arcade.Body).setCircle(boss?23:9,boss?12:9,boss?12:5);
    enemy.maxHp=boss?420:40;enemy.hp=enemy.maxHp;enemy.nextHit=0;enemy.boss=boss;this.enemies.push(enemy);
  }

  private attack(x:number,y:number,f:Phaser.Math.Vector2,combo:number){
    this.hitArc(x,y,f,combo===3?112:88,combo===3?62:45,combo===3?35:20);
    const slash=this.add.arc(x+f.x*48,y+f.y*48,30,205,335,false,combo===3?0x9cecff:0xffe28a,.85).setStrokeStyle(combo===3?7:4,0xffffff).setDepth(2000);
    this.tweens.add({targets:slash,alpha:0,scale:1.7,duration:190,onComplete:()=>slash.destroy()});
  }
  private skill(x:number,y:number,f:Phaser.Math.Vector2,index:number){
    if(index===0){this.hitArc(x,y,f,190,85,65);this.burst(x+f.x*80,y+f.y*80,0x9cecff,130);}
    if(index===1){this.hitRadius(x,y,175,42);this.burst(x,y,0xffcf7a,185);}
    if(index===2){this.hitRadius(x,y,245,100);this.burst(x,y,0xc7a4ff,260);}
  }
  private hitArc(x:number,y:number,f:Phaser.Math.Vector2,range:number,width:number,damage:number){
    for(const e of [...this.enemies]){const dx=e.x-x,dy=e.y-y,forward=dx*f.x+dy*f.y,side=Math.abs(dx*f.y-dy*f.x);if(forward>0&&forward<range&&side<width)this.damageEnemy(e,damage);}
  }
  private hitRadius(x:number,y:number,radius:number,damage:number){for(const e of [...this.enemies])if(Phaser.Math.Distance.Between(x,y,e.x,e.y)<radius)this.damageEnemy(e,damage);}
  private damageEnemy(e:Enemy,damage:number){
    e.hp-=damage;e.setTint(0xffffff);this.time.delayedCall(100,()=>e.active&&e.clearTint());
    if(e.hp<=0){e.destroy();this.enemies=this.enemies.filter(v=>v!==e);this.kills++;this.exp+=e.boss?250:20;
      while(this.exp>=100){this.exp-=100;this.level++;this.hp=Math.min(100,this.hp+15);}
      this.updateHud();}
  }
  private burst(x:number,y:number,color:number,radius:number){
    const ring=this.add.circle(x,y,12,color,.35).setStrokeStyle(5,0xffffff).setDepth(1800);
    this.tweens.add({targets:ring,radius,alpha:0,duration:280,onComplete:()=>ring.destroy()});
  }
  private endGame(won:boolean){this.gameOver=!won;this.victory=won;this.message.setText("VOCÊ FOI DERROTADO\nENTER para tentar novamente");}
  private updateHud(){this.hud?.setText(`APRENDIZ  •  Nv. ${this.level}  •  HP ${this.hp}/100  •  EXP ${this.exp}/100  •  Onda ${this.wave}/3  •  Abates ${this.kills}`);}
}