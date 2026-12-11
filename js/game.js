
/* =========================================
   KC FIGHTING STREET
   Main Game Engine
   Phaser 3.90
========================================= */

const W = 960;
const H = 540;

const $ = (id) => document.getElementById(id);

const screens = [
  "menu",
  "mode",
  "select",
  "arena",
  "result"
];

let selectedMode = "cpu";
let selectedFighter = "nova";
let selectedArena = "city";

let game = null;
let battle = null;

const touch = {
  left: false,
  right: false,
  jump: false,
  block: false,
  attack: false
};

const fighters = {
  nova: {
    name: "NOVA",
    speed: 210,
    power: 10,
    color: 0x287bd1,
    skin: 0xd99a76,
    accent: 0x4ed1c0
  },

  jax: {
    name: "JAX",
    speed: 255,
    power: 8,
    color: 0xc94e55,
    skin: 0xf0b58b,
    accent: 0xe2b74f
  }
};

/* =========================================
   SCREEN MANAGEMENT
========================================= */

function showScreen(name) {
  screens.forEach(screen => {
    const element = $(`screen-${screen}`);

    if (element) {
      element.classList.toggle("active", screen === name);
    }
  });

  $("battle-hud").classList.toggle(
    "active",
    name === "battle"
  );
}

/* =========================================
   CHARACTER INFORMATION
========================================= */

function updateFighterPreview() {
  const data = fighters[selectedFighter];

  $("fighter-name").textContent = data.name;

  $("fighter-desc").textContent =
    selectedFighter === "nova"
      ? "Petarung seimbang dengan kemampuan adaptasi."
      : "Petarung cepat dengan gaya bertarung agresif.";

  $("fighter-portrait").textContent =
    selectedFighter === "nova" ? "N" : "J";

  $("fighter-portrait").className =
    `portrait ${selectedFighter}`;

  $("fighter-stats").innerHTML =
    selectedFighter === "nova"
      ? "POWER ★★★☆☆<br>SPEED ★★★☆☆"
      : "POWER ★★★☆☆<br>SPEED ★★★★★";
}

/* =========================================
   BATTLE SCENE
========================================= */

class BattleScene extends Phaser.Scene {

  constructor() {
    super("Battle");
  }

  create() {
    battle = this;

    this.mode = selectedMode;
    this.finished = false;

    this.timeLeft = 99;
    this.round = 1;
    this.combo = 0;
    this.comboTimer = 0;
    this.wave = 1;

    this.playerHP = 100;
    this.enemyHP = 100;

    this.drawArena();

    this.player = this.createFighter(
      260,
      420,
      selectedFighter,
      true
    );

    this.enemy = this.createFighter(
      700,
      420,
      "jax",
      false
    );

    this.player2 = null;
    this.teammate = null;

    if (this.mode === "pvp") {
      this.enemy.config = fighters.jax;
      this.enemy.isPlayer2 = true;
    }

    if (this.mode === "tag") {
      this.teammate = this.createFighter(
        210,
        420,
        selectedFighter === "nova" ? "jax" : "nova",
        true
      );

      this.teammate.active = false;
      this.teammate.visual.setVisible(false);
    }

    this.cursors = this.input.keyboard.createCursorKeys();

    this.keys = this.input.keyboard.addKeys({
      left: "A",
      right: "D",
      jump: "W",
      attack: "J",
      block: "K",
      tag: "L",

      attack2: "NUMPAD_ONE",
      block2: "NUMPAD_TWO"
    });

    this.physics.world.setBounds(0, 0, W, H);

    this.add.text(
      W / 2,
      18,
      "KC FIGHTING STREET",
      {
        fontFamily: "monospace",
        fontSize: "15px",
        color: "#efbd4b"
      }
    ).setOrigin(0.5).setDepth(10);

    this.updateHUD();

    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        if (this.finished) return;

        this.timeLeft--;

        $("timer").textContent = this.timeLeft;

        if (this.timeLeft <= 0) {
          this.finish();
        }
      }
    });

    this.input.keyboard.on("keydown-ESC", () => {
      this.finish();
    });
  }

  /* =====================================
     ARENA
  ===================================== */

  drawArena() {
    const bg = this.add.graphics();

    if (selectedArena === "city") {
      bg.fillGradientStyle(
        0x31254d,
        0x31254d,
        0x15182e,
        0x15182e,
        1
      );

      bg.fillRect(0, 0, W, H);

      bg.fillStyle(0xf2a65a, 0.9);
      bg.fillCircle(760, 140, 55);

      for (let i = 0; i < 12; i++) {
        const x = i * 90;
        const height = 100 + (i * 47 % 150);

        bg.fillStyle(
          i % 2 ? 0x24223d : 0x302747
        );

        bg.fillRect(x, 300 - height, 70, height);

        bg.fillStyle(0xe8b955, 0.5);

        for (let y = 315 - height; y < 285; y += 25) {
          for (let xx = x + 12; xx < x + 62; xx += 22) {
            bg.fillRect(xx, y, 7, 9);
          }
        }
      }

    } else {
      bg.fillGradientStyle(
        0x132c4c,
        0x132c4c,
        0x34254a,
        0x34254a,
        1
      );

      bg.fillRect(0, 0, W, H);

      bg.fillStyle(0x8ab6d6);
      bg.fillCircle(790, 100, 35);

      bg.fillStyle(0x25263d);
      bg.fillRect(0, 320, W, 130);

      for (let i = 0; i < 8; i++) {
        bg.fillStyle(0x4d4960);
        bg.fillRect(i * 130, 300, 90, 20);
      }
    }

    bg.fillStyle(0x171525);
    bg.fillRect(0, 440, W, 100);

    bg.fillStyle(0x70504a);
    bg.fillRect(0, 440, W, 5);

    for (let x = 20; x < W; x += 80) {
      bg.fillStyle(0x443348);
      bg.fillRect(x, 480, 42, 3);
    }
  }

  /* =====================================
     FIGHTER CREATION
  ===================================== */

  createFighter(x, y, kind, isPlayer) {
    const config = fighters[kind];

    const visual = this.add.container(x, y);

    const shadow = this.add.ellipse(
      0, 34, 70, 14, 0x080812, 0.4
    );

    const legs = this.add.rectangle(
      0, 28, 28, 22, 0x28243b
    );

    const body = this.add.rectangle(
      0, -4, 34, 48, config.color
    ).setStrokeStyle(3, 0x171323);

    const head = this.add.rectangle(
      0, -40, 30, 30, config.skin
    ).setStrokeStyle(3, 0x171323);

    const hair = this.add.rectangle(
      0, -56, 34, 9, 0x25202c
    );

    const band = this.add.rectangle(
      0, -21, 38, 7, config.accent
    );

    const arm1 = this.add.rectangle(
      -24, -7, 12, 30, config.color
    );

    const arm2 = this.add.rectangle(
      24, -7, 12, 30, config.color
    );

    visual.add([
      shadow,
      legs,
      body,
      head,
      hair,
      band,
      arm1,
      arm2
    ]);

    visual.setDepth(5);

    return {
      visual,
      config,
      isPlayer,
      isPlayer2: false,

      x,
      y,
      vx: 0,
      vy: 0,

      hp: 100,
      facing: isPlayer ? 1 : -1,

      grounded: true,
      attacking: false,
      blocking: false,

      attackCooldown: 0,
      active: true
    };
  }

  /* =====================================
     UPDATE LOOP
  ===================================== */

  update(time, delta) {
    if (this.finished) return;

    const dt = Math.min(delta / 1000, 0.04);

    this.updatePlayer(dt);
    this.updateEnemy(dt);

    if (this.teammate && this.teammate.active) {
      this.teammate.x = this.player.x;
      this.teammate.y = this.player.y;
      this.teammate.visual.setPosition(
        this.teammate.x,
        this.teammate.y
      );
    }

    this.updateCombo(dt);
    this.updateHUD();

    if (this.player.hp <= 0 || this.enemy.hp <= 0) {
      if (this.mode === "survival" && this.enemy.hp <= 0) {
        this.nextWave();
      } else {
        this.finish();
      }
    }

    if (this.mode === "tag") {
      if (Phaser.Input.Keyboard.JustDown(this.keys.tag)) {
        this.switchTeam();
      }
    }
  }

  /* =====================================
     PLAYER CONTROL
  ===================================== */

  updatePlayer(dt) {
    const p = this.player;

    if (!p.active) return;

    let direction = 0;

    if (
      this.keys.left.isDown ||
      this.cursors.left.isDown ||
      touch.left
    ) {
      direction = -1;
    }

    if (
      this.keys.right.isDown ||
      this.cursors.right.isDown ||
      touch.right
    ) {
      direction = 1;
    }

    p.blocking =
      this.keys.block.isDown || touch.block;

    if (p.blocking) {
      direction *= 0.35;
    }

    p.vx = direction * p.config.speed;

    if (
      (this.keys.jump.isDown ||
       this.cursors.up.isDown ||
       touch.jump) &&
      p.grounded
    ) {
      p.vy = -430;
      p.grounded = false;
    }

    if (
      (Phaser.Input.Keyboard.JustDown(this.keys.attack) ||
       touch.attack) &&
      p.attackCooldown <= 0
    ) {
      touch.attack = false;
      this.attack(p, this.enemy);
    }

    this.moveFighter(p, dt);
  }

  /* =====================================
     ENEMY / PLAYER 2
  ===================================== */

  updateEnemy(dt) {
    const e = this.enemy;

    if (!e.active) return;

    if (this.mode === "pvp") {
      let direction = 0;

      if (this.cursors.left.isDown) direction = -1;
      if (this.cursors.right.isDown) direction = 1;

      e.vx = direction * 190;

      e.blocking = this.keys.block2.isDown;

      if (
        Phaser.Input.Keyboard.JustDown(this.keys.attack2) &&
        e.attackCooldown <= 0
      ) {
        this.attack(e, this.player);
      }

      if (this.cursors.up.isDown && e.grounded) {
        e.vy = -430;
        e.grounded = false;
      }

    } else {
      const distance = this.player.x - e.x;

      if (Math.abs(distance) > 95) {
        e.vx = Math.sign(distance) * 120;
      } else {
        e.vx = 0;

        if (
          e.attackCooldown <= 0 &&
          Math.random() < 0.035
        ) {
          this.attack(e, this.player);
        }
      }

      e.blocking = false;
    }

    this.moveFighter(e, dt);
  }

  /* =====================================
     MOVEMENT
  ===================================== */

  moveFighter(f, dt) {
    f.vy += 950 * dt;

    f.x += f.vx * dt;
    f.y += f.vy * dt;

    if (f.y >= 420) {
      f.y = 420;
      f.vy = 0;
      f.grounded = true;
    }

    f.x = Phaser.Math.Clamp(f.x, 35, W - 35);

    f.visual.setPosition(f.x, f.y);

    f.visual.setScale(f.facing, 1);

    if (f.attackCooldown > 0) {
      f.attackCooldown -= dt;
    }

    f.facing = f.x < (f.isPlayer ? this.enemy.x : this.player.x)
      ? 1
      : -1;
  }

  /* =====================================
     ATTACK SYSTEM
  ===================================== */

  attack(attacker, target) {
    if (!attacker.active || !target.active) return;

    attacker.attackCooldown = 0.45;

    attacker.attacking = true;

    const distance = Math.abs(attacker.x - target.x);

    const facingTarget =
      Math.sign(target.x - attacker.x) === attacker.facing;

    if (distance < 125 && facingTarget) {
      if (!target.blocking) {
        const damage = attacker.isPlayer
          ? attacker.config.power
          : 7;

        target.hp = Math.max(0, target.hp - damage);

        target.vx = attacker.facing * 180;
        target.vy = -90;

        this.combo++;

        this.showHitEffect(target.x, target.y);
      } else {
        this.combo = 0;
      }
    }

    this.time.delayedCall(160, () => {
      attacker.attacking = false;
    });
  }

  showHitEffect(x, y) {
    const flash = this.add.circle(
      x,
      y - 35,
      18,
      0xffdf85
    ).setDepth(20);

    this.tweens.add({
      targets: flash,
      alpha: 0,
      scale: 2,
      duration: 180,
      onComplete: () => flash.destroy()
    });
  }

  updateCombo(dt) {
    if (this.combo > 0) {
      this.comboTimer += dt;

      if (this.comboTimer > 1.5) {
        this.combo = 0;
        this.comboTimer = 0;
      }
    }

    $("combo-counter").textContent =
      this.combo > 0 ? `${this.combo} HIT` : "0 HIT";
  }

  /* =====================================
     TAG TEAM
  ===================================== */

  switchTeam() {
    if (!this.teammate) return;

    const old = this.player;

    const next = this.teammate;

    this.teammate = old;
    this.player = next;

    this.teammate.active = false;
    this.teammate.visual.setVisible(false);

    this.player.active = true;
    this.player.visual.setVisible(true);

    this.player.x = old.x;
    this.player.y = old.y;

    this.player.hp = old.hp;
  }

  /* =====================================
     SURVIVAL
  ===================================== */

  nextWave() {
    this.wave++;

    if (this.wave > 5) {
      this.finish();
      return;
    }

    this.enemy.hp = 100;
    this.enemy.x = 700;
    this.enemy.y = 420;

    this.enemy.vx = 0;
    this.enemy.vy = 0;

    this.enemy.attackCooldown = 1;

    $("round-label").textContent =
      `WAVE ${this.wave}`;
  }

  /* =====================================
     HUD
  ===================================== */

  updateHUD() {
    $("player-health").style.width =
      `${this.player.hp}%`;

    $("enemy-health").style.width =
      `${this.enemy.hp}%`;

    $("player-label").textContent =
      this.mode === "pvp" ? "PLAYER 1" : "PLAYER";

    $("enemy-label").textContent =
      this.mode === "pvp" ? "PLAYER 2" : "ENEMY";
  }

  /* =====================================
     FINISH MATCH
  ===================================== */

  finish() {
    if (this.finished) return;

    this.finished = true;

    const playerWon =
      this.enemy.hp <= 0 ||
      (this.player.hp > this.enemy.hp);

    $("result-title").textContent =
      playerWon ? "VICTORY!" : "DEFEAT!";

    $("result-copy").textContent =
      `PLAYER: ${Math.ceil(this.player.hp)}% | ENEMY: ${Math.ceil(this.enemy.hp)}%`;

    showScreen("result");
  }
}

/* =========================================
   GAME CONFIGURATION
========================================= */

const config = {
  type: Phaser.AUTO,

  parent: "game",

  width: W,
  height: H,

  backgroundColor: "#171126",

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  scene: []
};

game = new Phaser.Game(config);

game.scene.add("Battle", BattleScene, false);

/* =========================================
   MENU EVENTS
========================================= */

$("start-btn").addEventListener("click", () => {
  showScreen("mode");
});

document.querySelectorAll(".mode-choice").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".mode-choice")
      .forEach(b => b.classList.remove("selected"));

    button.classList.add("selected");

    selectedMode = button.dataset.mode;
  });
});

$("mode-next").addEventListener("click", () => {
  showScreen("select");
});

$("mode-back").addEventListener("click", () => {
  showScreen("menu");
});

/* =========================================
   FIGHTER EVENTS
========================================= */

document.querySelectorAll(".fighter-choice").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".fighter-choice")
      .forEach(b => b.classList.remove("selected"));

    button.classList.add("selected");

    selectedFighter = button.dataset.fighter;

    updateFighterPreview();
  });
});

$("to-arena").addEventListener("click", () => {
  showScreen("arena");
});

$("select-back").addEventListener("click", () => {
  showScreen("mode");
});

/* =========================================
   ARENA EVENTS
========================================= */

document.querySelectorAll(".arena-choice").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".arena-choice")
      .forEach(b => b.classList.remove("selected"));

    button.classList.add("selected");

    selectedArena = button.dataset.arena;
  });
});

$("arena-back").addEventListener("click", () => {
  showScreen("select");
});

/* =========================================
   START BATTLE
========================================= */

function startFight() {
  if (game.scene.isActive("Battle")) {
    game.scene.stop("Battle");
  }

  Object.keys(touch).forEach(key => {
    touch[key] = false;
  });

  showScreen("battle");

  game.scene.start("Battle");
}

$("fight-btn").addEventListener("click", startFight);

$("rematch-btn").addEventListener("click", startFight);

$("menu-btn").addEventListener("click", () => {
  if (game.scene.isActive("Battle")) {
    game.scene.stop("Battle");
  }

  showScreen("menu");
});

/* =========================================
   MOBILE TOUCH CONTROLS
========================================= */

document.querySelectorAll("#mobile-controls button")
  .forEach(button => {

    const key = button.dataset.key;

    const down = event => {
      event.preventDefault();
      touch[key] = true;
    };

    const up = event => {
      event.preventDefault();
      touch[key] = false;
    };

    button.addEventListener("pointerdown", down);

    ["pointerup", "pointercancel", "pointerleave"]
      .forEach(eventName => {
        button.addEventListener(eventName, up);
      });
  });

/* =========================================
   INITIALIZE
========================================= */

updateFighterPreview();

showScreen("menu");
