// =======================================================
// AETHERIA HORIZON - COZY RPG ENGINE (ASHMAN.DEV)
// =======================================================

const logger = document.getElementById("live-logger");

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 480,
  parent: "phaser-game-canvas",
  pixelArt: true, // Menjaga piksel tetap tajam & tidak blur saat di-scale
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 0 },
      debug: false, // Ubah ke true jika ingin melihat kotak sasis/hitbox
    },
  },
  scene: {
    preload: preload,
    create: create,
    update: update,
  },
};

const game = new Phaser.Game(config);

// Variabel Global
let player;
let cowNPC;
let sheepNPC;
let cursors;
let wasd;
let environmentObjects;
const PLAYER_SPEED = 130;

function preload() {
  // 1. Muat Karakter (Menggunakan Grid 32x32 karena sheet berisi Player, Ken, dan Rin)
  this.load.spritesheet("character_sheet", "assets/4-Way Animation.png", {
    frameWidth: 32,
    frameHeight: 32,
  });

  // 2. Muat Elemen Alam & Tanaman (Grid 32x32 untuk memotong Pohon, Batu, dan Batang pohon)
  this.load.spritesheet("nature_sheet", "assets/Farming & Harvesting.png", {
    frameWidth: 32,
    frameHeight: 32,
  });

  // 3. Muat Hewan Ternak (Grid 32x32 untuk memotong Sapi dan Domba)
  this.load.spritesheet("animals_sheet", "assets/Animals.png", {
    frameWidth: 32,
    frameHeight: 32,
  });
}

function create() {
  // === 1. DEKORASI DASAR RUMPUT ===
  this.cameras.main.setBackgroundColor("#588157"); // Warna hijau padang rumput alami
  this.physics.world.setBounds(0, 0, 1200, 1200);

  // === 2. SPAWN OBJEK ALAM (Pohon & Batu) ===
  environmentObjects = this.physics.add.staticGroup();

  // Mengambil objek secara spesifik dari index lembaran 'Farming & Harvesting'
  // Index 0-4 biasanya adalah pohon, index berikutnya adalah batu & tanaman tunggal
  const mapDecorations = [
    { x: 200, y: 150, frame: 0 }, // Pohon Besar 1
    { x: 600, y: 120, frame: 1 }, // Pohon Besar 2
    { x: 350, y: 380, frame: 12 }, // Batu Besar
    { x: 250, y: 400, frame: 24 }, // Tanaman/Crops tunggal
    { x: 280, y: 400, frame: 25 }, // Tanaman/Crops tunggal b
  ];

  mapDecorations.forEach((obj) => {
    let decor = environmentObjects.create(
      obj.x,
      obj.y,
      "nature_sheet",
      obj.frame,
    );
    decor.setScale(1.5).refreshBody();
    // Atur hitbox di bagian bawah objek saja agar karakter bisa berjalan di belakangnya (Efek 3D)
    decor.body.setSize(24, 16);
    decor.body.setOffset(4, 16);
  });

  // === 3. SPAWN HEWAN TERNAK (NPC) ===
  // Sapi (diambil dari baris atas hewan)
  cowNPC = this.physics.add.sprite(550, 250, "animals_sheet", 0).setScale(1.3);
  cowNPC.setImmovable(true);
  cowNPC.body.setSize(28, 20).setOffset(2, 12);

  // Domba (diambil dari baris bawah hewan)
  sheepNPC = this.physics.add
    .sprite(300, 280, "animals_sheet", 16)
    .setScale(1.2);
  sheepNPC.setImmovable(true);
  sheepNPC.body.setSize(24, 16).setOffset(4, 12);

  // === 4. SPAWN PLAYER UTAMA ===
  // Kita panggil karakter pertama (paling kiri) dari file '4-Way Animation.png'
  player = this.physics.add.sprite(400, 300, "character_sheet", 0);
  player.setCollideWorldBounds(true);
  player.setScale(1.4);

  // Hitbox kaki player agar pergerakan terasa halus saat melewati objek
  player.body.setSize(16, 12);
  player.body.setOffset(8, 20);

  // === 5. SISTEM KOLISI (TABRAKAN) ===
  this.physics.add.collider(player, environmentObjects);
  this.physics.add.collider(player, cowNPC, () => {
    logger.innerText = "Mooo! Sapi ini sedang bersantai.";
  });
  this.physics.add.collider(player, sheepNPC, () => {
    logger.innerText = "Mbeee! Domba bulu tebal menghalangi jalanmu.";
  });

  // === 6. SETUP KAMERA RPG ===
  this.cameras.main.setBounds(0, 0, 1200, 1200);
  this.cameras.main.startFollow(player, true, 0.1, 0.1);
  this.cameras.main.setZoom(1.5); // Zoom pas agar pixel art terlihat sempurna

  // === 7. KONTROL INPUT ===
  cursors = this.input.keyboard.createCursorKeys();
  wasd = this.input.keyboard.addKeys({
    up: Phaser.Input.Keyboard.KeyCodes.W,
    down: Phaser.Input.Keyboard.KeyCodes.S,
    left: Phaser.Input.Keyboard.KeyCodes.A,
    right: Phaser.Input.Keyboard.KeyCodes.D,
  });

  // === 8. GENERATE ANIMASI KARAKTER ===
  // Rumus koordinat LPC Master Sheet (12 Kolom horizontal):
  // Baris 1 (Down) = Frame 0-3 | Baris 2 (Left) = Frame 12-15
  // Baris 3 (Right) = Frame 24-27 | Baris 4 (Up) = Frame 36-39
  this.anims.create({
    key: "walk-down",
    frames: this.anims.generateFrameNumbers("character_sheet", {
      start: 0,
      end: 3,
    }),
    frameRate: 8,
    repeat: -1,
  });
  this.anims.create({
    key: "walk-left",
    frames: this.anims.generateFrameNumbers("character_sheet", {
      start: 12,
      end: 15,
    }),
    frameRate: 8,
    repeat: -1,
  });
  this.anims.create({
    key: "walk-right",
    frames: this.anims.generateFrameNumbers("character_sheet", {
      start: 24,
      end: 27,
    }),
    frameRate: 8,
    repeat: -1,
  });
  this.anims.create({
    key: "walk-up",
    frames: this.anims.generateFrameNumbers("character_sheet", {
      start: 36,
      end: 39,
    }),
    frameRate: 8,
    repeat: -1,
  });
}

function update() {
  let vx = 0;
  let vy = 0;

  // Deteksi Keyboard
  if (cursors.left.isDown || wasd.left.isDown) vx = -1;
  else if (cursors.right.isDown || wasd.right.isDown) vx = 1;

  if (cursors.up.isDown || wasd.up.isDown) vy = -1;
  else if (cursors.down.isDown || wasd.down.isDown) vy = 1;

  // Normalisasi kecepatan jalan miring
  let length = Math.sqrt(vx * vx + vy * vy);
  if (length > 0) {
    vx = (vx / length) * PLAYER_SPEED;
    vy = (vy / length) * PLAYER_SPEED;
  }

  player.setVelocity(vx, vy);

  // Jalankan Animasi Sesuai Arah
  if (vx < 0) {
    player.anims.play("walk-left", true);
  } else if (vx > 0) {
    player.anims.play("walk-right", true);
  } else if (vy < 0) {
    player.anims.play("walk-up", true);
  } else if (vy > 0) {
    player.anims.play("walk-down", true);
  } else {
    player.anims.stop();
  }

  // === Y-SORTING DEPTH (LOGIKA 3D TOP-DOWN) ===
  // Membuat karakter bisa berada di depan atau belakang pohon/hewan secara dinamis tergantung posisi kakinya
  player.setDepth(player.y);
  cowNPC.setDepth(cowNPC.y);
  sheepNPC.setDepth(sheepNPC.y);
  environmentObjects.getChildren().forEach((child) => {
    child.setDepth(child.y);
  });

  if (vx !== 0 || vy !== 0) {
    logger.innerText = `[Aetheria Horizon] Player berkoordinat di X: ${Math.round(player.x)} | Y: ${Math.round(player.y)}`;
  }
}
