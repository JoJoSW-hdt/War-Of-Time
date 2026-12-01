import Phaser from "phaser";
import { Apprentice } from "../entities/Apprentice";

type Enemy = Phaser.Physics.Arcade.Sprite & { hp: number; nextHit: number };

export class ArenaScene extends Phaser.Scene {
  private player!: Apprentice; private enemies: Enemy[]=[]; private hp=100; private exp=0; private level=1;
  private hud!: Phaser.GameObjects.Text;
  constructor(){super("Arena");}

  create(){
    this.physics.world.setBounds(0,0,1800,1100); this.cameras.main.setBounds(0,0,1800,1100);
    this.drawArena(); this.createTextures(); this.player=new Apprentice(this,900,550);
    this.cameras.main.startFollow(this.player,true,0.08,0.08);
    this.spawnEnemy(700,450); this.spawnEnemy(1120,420); this.spawnEnemy(1050,700); this.spawnEnemy(600,720);
    this.hud=this.add.text(18,18,"",{fontFamily:"Arial",fontSize:"18px",color:"#fff4d0",backgroundColor:"#18233ddd",padding:{x:12,y:10}}).setScrollFactor(0).setDepth(1000);
    this.add.text(18,70,"WASD / setas: mover  •  J: ataque",{fontFamily:"Arial",fontSize:"14px",color:"#fff",backgroundColor:"#18233dbb",padding:{x:10,y:7}}).setScrollFactor(0).setDepth(1000);
    this.events.on("player-attack",(x:number,y:number,f:Phaser.Math.Vector2)=>this.attack(x,y,f)); this.updateHud();
  }

  update(time:number,delta:number){
    this.player.update(time,delta);
    for(const enemy of [...this.enemies]){
      if(!enemy.active) continue;
      const distance=Phaser.Math.Distance.Between(this.player.x,this.player.y,enemy.x,enemy.y);
      if(distance>34) this.physics.moveToObject(enemy,this.player,58);
      else { enemy.setVelocity(0,0); if(time>enemy.nextHit){enemy.nextHit=time+1100;this.hp=Math.max(0,this.hp-5);this.updateHud();} }
      enemy.setDepth(enemy.y);
    }
  }

  private drawArena(){
    const g=this.add.graphics(); g.fillGradientStyle(0x5e9b68,0x5e9b68,0x477d58,0x477d58,1); g.fillRect(0,0,1800,1100);
    g.fillStyle(0x7eb477,0.65);
    for(let i=0;i<95;i++) g.fillCircle(Phaser.Math.Between(25,1775),Phaser.Math.Between(25,1075),Phaser.Math.Between(3,10));
    g.fillStyle(0xc5a879,0.9); g.fillRoundedRect(500,470,800,170,70);
    g.lineStyle(8,0x345b42,0.9); g.strokeRect(12,12,1776,1076); g.setDepth(-10);
  }

  private createTextures(){
    const g=this.make.graphics({x:0,y:0});
    g.fillStyle(0x28345c);g.fillRoundedRect(10,18,28,30,8);g.fillStyle(0xe8b995);g.fillCircle(24,13,11);
    g.fillStyle(0x39243a);g.fillRect(12,4,24,8);g.fillStyle(0xc49a48);g.fillRect(9,28,30,5);
    g.generateTexture("apprentice-placeholder",48,52);g.clear();
    g.fillStyle(0xe66c91);g.fillEllipse(18,17,34,28);g.fillStyle(0x382c49);g.fillCircle(12,16,2);g.fillCircle(24,16,2);
    g.generateTexture("slime",36,28);g.destroy();
  }

  private spawnEnemy(x:number,y:number){
    const enemy=this.physics.add.sprite(x,y,"slime") as Enemy; enemy.setScale(1.8).setCollideWorldBounds(true).setDepth(y);
    (enemy.body as Phaser.Physics.Arcade.Body).setCircle(9,9,5); enemy.hp=40;enemy.nextHit=0;this.enemies.push(enemy);
  }

  private attack(x:number,y:number,f:Phaser.Math.Vector2){
    const slash=this.add.arc(x+f.x*48,y+f.y*48,28,205,335,false,0xffe28a,0.75).setStrokeStyle(4,0xffffff).setDepth(2000);
    this.tweens.add({targets:slash,alpha:0,scale:1.5,duration:160,onComplete:()=>slash.destroy()});
    for(const enemy of [...this.enemies]){
      const dx=enemy.x-x,dy=enemy.y-y,forward=dx*f.x+dy*f.y,side=Math.abs(dx*f.y-dy*f.x);
      if(forward>0&&forward<88&&side<48){
        enemy.hp-=20;enemy.setTint(0xffffff);this.time.delayedCall(100,()=>enemy.active&&enemy.clearTint());
        if(enemy.hp<=0){enemy.destroy();this.enemies=this.enemies.filter(e=>e!==enemy);this.exp+=20;if(this.exp>=100){this.level++;this.exp-=100;}this.updateHud();}
      }
    }
  }
  private updateHud(){this.hud?.setText(`APRENDIZ • Nível ${this.level} • HP ${this.hp}/100 • EXP ${this.exp}/100 • Monstros ${this.enemies.length}`);}
}