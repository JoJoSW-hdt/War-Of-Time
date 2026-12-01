import Phaser from "phaser";

export class Apprentice extends Phaser.Physics.Arcade.Sprite {
  private readonly keys: Record<string, Phaser.Input.Keyboard.Key>;
  private facing = new Phaser.Math.Vector2(0, 1);
  private attackCooldown = 0;
  private comboStep = 0;
  private comboTimer = 0;
  private skillCooldowns = [0, 0, 0];

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, "apprentice-placeholder");
    scene.add.existing(this); scene.physics.add.existing(this);
    this.setDepth(y).setCollideWorldBounds(true).setSize(22, 18).setOffset(5, 10).setScale(2);
    this.keys = scene.input.keyboard!.addKeys("W,A,S,D,UP,DOWN,LEFT,RIGHT,J,Q,E,R") as Record<string, Phaser.Input.Keyboard.Key>;
  }

  update(_time: number, delta: number) {
    const body = this.body as Phaser.Physics.Arcade.Body;
    const left=this.keys.A.isDown||this.keys.LEFT.isDown, right=this.keys.D.isDown||this.keys.RIGHT.isDown;
    const up=this.keys.W.isDown||this.keys.UP.isDown, down=this.keys.S.isDown||this.keys.DOWN.isDown;
    const direction=new Phaser.Math.Vector2(Number(right)-Number(left),Number(down)-Number(up));
    if(direction.lengthSq()>0){ direction.normalize(); this.facing.copy(direction); body.setVelocity(direction.x*190,direction.y*190); }
    else body.setVelocity(0,0);

    this.attackCooldown=Math.max(0,this.attackCooldown-delta);
    this.comboTimer=Math.max(0,this.comboTimer-delta);
    this.skillCooldowns=this.skillCooldowns.map(v=>Math.max(0,v-delta));
    if(this.comboTimer===0) this.comboStep=0;

    if(Phaser.Input.Keyboard.JustDown(this.keys.J)&&this.attackCooldown===0){
      this.comboStep=this.comboStep%3+1; this.comboTimer=650; this.attackCooldown=210;
      this.scene.events.emit("player-attack",this.x,this.y,this.facing.clone(),this.comboStep);
    }
    (["Q","E","R"] as const).forEach((key,index)=>{
      if(Phaser.Input.Keyboard.JustDown(this.keys[key])&&this.skillCooldowns[index]===0){
        this.skillCooldowns[index]=[4200,6500,9500][index];
        this.scene.events.emit("player-skill",this.x,this.y,this.facing.clone(),index);
      }
    });
    this.setDepth(this.y);
  }
}