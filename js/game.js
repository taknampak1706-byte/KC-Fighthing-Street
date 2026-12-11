
const config = {
  type: Phaser.AUTO,
  width: 960,
  height: 540,
  parent: "game-container",
  backgroundColor: "#111111",

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },

  scene: {
    create: function () {
      this.add.text(480, 180, "KC FIGHTING STREET", {
        fontSize: "42px",
        color: "#ffffff",
        fontStyle: "bold"
      }).setOrigin(0.5);

      this.add.text(480, 250, "THE STREET FIGHT BEGINS", {
        fontSize: "20px",
        color: "#ff4444"
      }).setOrigin(0.5);

      this.add.text(480, 350, "GAME ENGINE READY", {
        fontSize: "18px",
        color: "#aaaaaa"
      }).setOrigin(0.5);
    }
  }
};

const game = new Phaser.Game(config);
