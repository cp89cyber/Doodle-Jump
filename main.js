/*
 * Doodle Jump clone for Khan Academy / ProcessingJS.
 *
 * Controls:
 * - Left / Right arrow keys move the player.
 * - Up arrow shoots.
 * - Enter restarts the run.
 *
 * This file is intentionally a single sketch so it can still be pasted into
 * Khan Academy. The cleanup here focuses on structure, naming, and safety
 * without changing the runtime model.
 */

var CANVAS_WIDTH = 400;
var CANVAS_HEIGHT = 400;
var FRAME_RATE = 60;
var GRID_SPACING = 16;
var MARGIN_LINE_X = 32;
var SCORE_BAR_HEIGHT = 25;

var PLATFORM_WIDTH = 40;
var PLATFORM_HEIGHT = 8;
var PLATFORM_MIN_X = 5;
var PLATFORM_MAX_X = 370;
var MOVING_PLATFORM_LEFT_BOUND = 5;
var MOVING_PLATFORM_RIGHT_BOUND = 370;
var PLATFORM_REMOVAL_Y = 400;
var GRAY_PLATFORM_REMOVAL_Y = 540;

var PLAYER_START_X = 200;
var PLAYER_START_Y = 200;
var PLAYER_WIDTH = 30;
var PLAYER_HEIGHT = 40;
var PLAYER_INITIAL_Y_VELOCITY = 8;
var PLAYER_MAX_X_VELOCITY = 5;
var PLAYER_X_ACCELERATION = 1.5;
var PLAYER_WRAP_RIGHT_X = 400;
var PLAYER_WRAP_LEFT_X = -20;
var PLAYER_WRAP_TO_LEFT_X = -20;
var PLAYER_WRAP_TO_RIGHT_X = 400;
var PLAYER_PLATFORM_BOUNCE_VELOCITY = 8;
var PLAYER_MONSTER_BOUNCE_VELOCITY = 10;
var SPRING_BOUNCE_VELOCITY = 12;
var TRAMPOLINE_BOUNCE_VELOCITY = 15;
var PROPELLER_BOUNCE_VELOCITY = 10;
var JETPACK_BOUNCE_VELOCITY = 15;
var BRACE_FRAMES = 15;
var TRAMPOLINE_ROTATION = 360;
var ROTATION_DECAY = 6;
var SHOT_COOLDOWN_FRAMES = 4;
var BULLET_X_SPEED = 3;
var BULLET_Y_SPEED = 8;
var BULLET_SIZE = 6;
var WORLD_SCROLL_TRIGGER_Y = 150;

var TERMINAL_VELOCITY = 4;
var GRAVITY = 0.15;
var FRICTION_DIVISOR = 8;

var PROPELLER_DURATION_FRAMES = 300;
var JETPACK_DURATION_FRAMES = 220;
var SHIELD_DURATION_FRAMES = 800;

var MONSTER_REMOVAL_Y = 400;
var POWERUP_REMOVAL_Y = 400;
var MONSTER_LEFT_BOUND = 5;
var MONSTER_RIGHT_BOUND = 380;

var FACING_LEFT = -1;
var FACING_RIGHT = 1;

var MONSTER_TYPES = {
    BLUE_FLOATING: 1,
    GREEN_JUMPING: 2
};

var PLATFORM_TYPES = {
    BASIC_GREEN: 1,
    MOVING_BLUE: 2,
    BREAKING_BROWN: 3,
    MOVING_GRAY: 4
};

var POWERUP_TYPES = {
    SPRING: 1,
    TRAMPOLINE: 2,
    PROPELLER_HAT: 3,
    JETPACK: 4,
    SHIELD: 5
};

var PLATFORM_FIELD = {
    X: 0,
    Y: 1,
    TYPE: 2,
    USE_COUNT: 3,
    X_VELOCITY: 4,
    Y_VELOCITY: 5
};

var BULLET_FIELD = {
    X: 0,
    Y: 1,
    X_VELOCITY: 2,
    Y_VELOCITY: 3
};

frameRate(FRAME_RATE);

function createPlatform(x, y, type, useCount, xVelocity, yVelocity) {
    var platform = [];
    platform[PLATFORM_FIELD.X] = x;
    platform[PLATFORM_FIELD.Y] = y;
    platform[PLATFORM_FIELD.TYPE] = type;
    platform[PLATFORM_FIELD.USE_COUNT] = useCount || 0;
    platform[PLATFORM_FIELD.X_VELOCITY] = xVelocity || 0;
    platform[PLATFORM_FIELD.Y_VELOCITY] = yVelocity || 0;
    return platform;
}

function createBullet(x, y, xVelocity, yVelocity) {
    var bullet = [];
    bullet[BULLET_FIELD.X] = x;
    bullet[BULLET_FIELD.Y] = y;
    bullet[BULLET_FIELD.X_VELOCITY] = xVelocity;
    bullet[BULLET_FIELD.Y_VELOCITY] = yVelocity;
    return bullet;
}

function roundVelocityTowardZero(value) {
    if (value === 0) {
        return 0;
    }

    return floor((abs(value) - abs(value) / FRICTION_DIVISOR) * 10) / 10 *
        (value / abs(value));
}

function drawPlatformHighlights(x, y, width, detailRed, detailGreen, detailBlue) {
    fill(detailRed, detailGreen, detailBlue);
    noStroke();
    rect(x + 3, y + 4, 4, 3, 3);
    rect(x + width - 5, y + 3, 4, 3, 3);
    stroke(0, 0, 0);
}

function drawStandardPlatform(x, y, width, bodyRed, bodyGreen, bodyBlue,
        detailRed, detailGreen, detailBlue) {
    fill(bodyRed, bodyGreen, bodyBlue);
    rect(x, y, width, PLATFORM_HEIGHT, 5);
    drawPlatformHighlights(x, y, width, detailRed, detailGreen, detailBlue);
}

var Monster = function(x, y, type, level) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.xVelocity = 0;
    this.yVelocity = 0;
    this.facing = FACING_RIGHT;
    this.level = level;
    this.width = 0;
    this.height = 0;

    switch (this.type) {
        case MONSTER_TYPES.BLUE_FLOATING:
            this.width = 25;
            this.height = 30;
            this.xVelocity = 2;
            break;
        case MONSTER_TYPES.GREEN_JUMPING:
            this.width = 55;
            this.height = 40;
            break;
        default:
            break;
    }
};

Monster.prototype.draw = function() {
    switch (this.type) {
        case MONSTER_TYPES.BLUE_FLOATING:
            fill(0, 98, 255);
            pushMatrix();
            translate(this.x + this.width / 2, this.y + this.height / 2);
            scale(-this.facing, 1);
            translate(-this.width / 2, -this.height / 2);
            rect(0, 0, this.width, this.height, 6);
            strokeWeight(0.3);
            arc(this.width / 2 + 0.5, 5, this.width - 1, 15, -180, 0);
            arc(5, this.height, 5, 8, 0, 180);
            arc(20, this.height, 5, 8, 0, 180);
            strokeWeight(1);
            fill(207, 193, 37);
            ellipse(9, 10, 12, 12);
            ellipse(9, 10, 1, 1);
            fill(95, 72, 150);
            arc(3, 19, 5, 8, 0, 180);
            arc(8, 19, 5, 8, 0, 180);
            arc(13, 19, 5, 8, 0, 180);
            line(1, 19, 17, 19);
            popMatrix();
            break;
        case MONSTER_TYPES.GREEN_JUMPING:
            fill(47, 120, 64);
            ellipse(this.x + this.width * 0.2, this.y + this.height * 1.04, 4, 6);
            ellipse(this.x + this.width * 0.4, this.y + this.height * 1.04, 4, 6);
            ellipse(this.x + this.width * 0.6, this.y + this.height * 1.04, 4, 6);
            ellipse(this.x + this.width * 0.84, this.y + this.height * 1.04, 4, 6);
            rect(this.x + this.width * 0.1, this.y + this.height * 0.4,
                this.width * 0.8, this.height * 0.6, 10);
            fill(235, 242, 177);
            ellipse(this.x + this.width * 0.3, this.y + this.height * 0.83, 6, 6);
            ellipse(this.x + this.width * 0.5, this.y + this.height * 0.76, 4, 9);
            ellipse(this.x + this.width * 0.7, this.y + this.height * 0.80, 4, 7);
            fill(115, 186, 58);
            beginShape();
            curveVertex(this.x + this.width * 0.8, this.y + this.height * 0.8);
            curveVertex(this.x, this.y + this.height * 0.8);
            curveVertex(this.x + this.width * 0.2, this.y + this.height * 0.2);
            curveVertex(this.x + this.width * 0.5, this.y + this.height * 0.1);
            curveVertex(this.x + this.width * 0.8, this.y + this.height * 0.2);
            curveVertex(this.x + this.width, this.y + this.height * 0.8);
            curveVertex(this.x + this.width * 0.8, this.y + this.height * 0.8);
            curveVertex(this.x + this.width * 0.6, this.y + this.height * 0.75);
            curveVertex(this.x + this.width * 0.3, this.y + this.height * 0.8);
            curveVertex(this.x, this.y + this.height * 0.8);
            curveVertex(this.x, this.y + this.height * 0.8);
            endShape();
            fill(237, 212, 113);
            ellipse(this.x + this.width * 0.5, this.y + this.height * 0.35, 6, 7);
            ellipse(this.x + this.width * 0.25, this.y + this.height * 0.5, 8, 9);
            ellipse(this.x + this.width * 0.75, this.y + this.height * 0.5, 8, 9);
            fill(0, 0, 0);
            ellipse(this.x + this.width * 0.5, this.y + this.height * 0.35, 1, 1);
            ellipse(this.x + this.width * 0.25, this.y + this.height * 0.5, 1, 1);
            ellipse(this.x + this.width * 0.75, this.y + this.height * 0.5, 1, 1);
            ellipse(this.x + this.width * 0.45, this.y + this.height * 0.6, 1, 1);
            ellipse(this.x + this.width * 0.55, this.y + this.height * 0.6, 1, 1);
            break;
        default:
            text("x_error", this.x, this.y);
            break;
    }
};

Monster.prototype.move = function() {
    this.x += this.xVelocity;
    this.y -= this.yVelocity;
};

Monster.prototype.handleCollisions = function() {
    var i;
    var platform;

    switch (this.type) {
        case MONSTER_TYPES.BLUE_FLOATING:
            if (this.x < MONSTER_LEFT_BOUND || this.x > MONSTER_RIGHT_BOUND) {
                this.xVelocity = -this.xVelocity;
                this.facing = -this.facing;
            }
            this.yVelocity = sin(frameCount * 15);
            break;
        case MONSTER_TYPES.GREEN_JUMPING:
            for (i = 0; i < this.level.platforms.length; i++) {
                platform = this.level.platforms[i];

                if (this.x < platform[PLATFORM_FIELD.X] + this.level.platformWidth &&
                        this.x + this.width > platform[PLATFORM_FIELD.X] &&
                        this.y + this.height > platform[PLATFORM_FIELD.Y] &&
                        this.y + this.height < platform[PLATFORM_FIELD.Y] + 5 &&
                        this.yVelocity < 0) {
                    this.yVelocity = 3;
                }
            }

            if (this.yVelocity > -TERMINAL_VELOCITY) {
                this.yVelocity -= GRAVITY;
            }
            break;
        default:
            break;
    }
};

Monster.prototype.run = function() {
    this.handleCollisions();
    this.move();
    this.draw();
};

var Player = function(game, level) {
    this.game = game;
    this.level = level;
    this.x = PLAYER_START_X;
    this.y = PLAYER_START_Y;
    this.width = PLAYER_WIDTH;
    this.height = PLAYER_HEIGHT;
    this.xVelocity = 0;
    this.yVelocity = PLAYER_INITIAL_Y_VELOCITY;
    this.rotation = 0;
    this.dazed = false;
    this.brace = 0;
    this.facing = FACING_RIGHT;
    this.boost = 0;
    this.boostFramesLeft = 0;
    this.defense = 0;
    this.defenseFramesLeft = 0;
    this.bullets = [];
    this.shotCooldown = 0;
};

Player.prototype.draw = function() {
    var bulletIndex;
    var bullet;
    var legIndex;

    for (bulletIndex = 0; bulletIndex < this.bullets.length; bulletIndex++) {
        bullet = this.bullets[bulletIndex];
        fill(47, 255, 0);
        ellipse(bullet[BULLET_FIELD.X], bullet[BULLET_FIELD.Y], BULLET_SIZE, BULLET_SIZE);
    }

    pushMatrix();
    translate(this.x + this.width / 2, this.y + this.height / 2);
    rotate(this.rotation);
    scale(this.facing, 1);
    translate(-this.width / 2, -this.height / 2);

    if (this.defense === POWERUP_TYPES.SHIELD) {
        if (this.defenseFramesLeft > 100 ||
                this.defenseFramesLeft % 10 < 5 && this.defenseFramesLeft > 0) {
            fill(84, 186, 41, 80);
            stroke(160, 219, 41);
            strokeWeight(3);
            ellipse(this.width / 2, this.height / 2, 100, 100);
            strokeWeight(1);
            stroke(0, 0, 0);
        }
    }

    fill(0, 255, 0);
    for (legIndex = 1; legIndex <= 4; legIndex++) {
        if (this.brace === 0) {
            line(this.width * (legIndex * 0.21), this.height * 0.9,
                this.width * (legIndex * 0.21), this.height * 1.02);
            line(this.width * (legIndex * 0.21), this.height * 1.02,
                this.width * (legIndex * 0.21) + this.width * 0.1, this.height * 1.02);
        } else {
            line(this.width * (legIndex * 0.21), this.height * 0.9,
                this.width * (legIndex * 0.21), this.height * 0.98);
            line(this.width * (legIndex * 0.21), this.height * 0.98,
                this.width * (legIndex * 0.21) + this.width * 0.1, this.height * 0.98);
        }
    }

    fill(190, 245, 39);
    rect(0, this.height * 0.3, this.width, this.height * 0.6);
    strokeWeight(0.45);
    arc(this.width / 2 + 0.5, this.height * 0.35, this.width, this.height * 0.7, -180, 0);
    strokeWeight(1);
    fill(75, 184, 48);
    rect(0, this.height * 0.68, this.width, this.height * 0.1);
    rect(0, this.height * 0.82, this.width, this.height * 0.08);
    fill(190, 245, 39);
    strokeWeight(1.2);

    if (this.shotCooldown > 0) {
        beginShape();
        curveVertex(this.width * 0.6, 0);
        curveVertex(this.width * 0.6, 0);
        curveVertex(this.width * 0.7, -this.height * 0.15);
        curveVertex(this.width * 0.73, -this.height * 0.2);
        curveVertex(this.width * 0.85, -this.height * 0.1);
        curveVertex(this.width * 0.75, 2);
        curveVertex(this.width * 0.75, 2);
        endShape();
        ellipse(this.width * 0.8, -this.height * 0.15, 7, 6);
        fill(0, 0, 0);
        ellipse(this.width * 0.43, this.height * 0.22, 1, 2);
        ellipse(this.width * 0.58, this.height * 0.22, 1, 2);
    } else {
        beginShape();
        curveVertex(this.width, this.height * 0.4);
        curveVertex(this.width, this.height * 0.4);
        curveVertex(this.width * 1.15, this.height * 0.42);
        curveVertex(this.width * 1.45, this.height * 0.4);
        curveVertex(this.width * 1.45, this.height * 0.55);
        curveVertex(this.width * 1.15, this.height * 0.53);
        curveVertex(this.width, this.height * 0.55);
        curveVertex(this.width, this.height * 0.55);
        endShape();
        ellipse(this.width * 1.41, this.height * 0.48, 5, 7);
        fill(0, 0, 0);
        ellipse(this.width * 0.8, this.height * 0.35, 1, 2);
        ellipse(this.width * 0.67, this.height * 0.35, 1, 2);
    }

    strokeWeight(1);

    if (this.boost === POWERUP_TYPES.PROPELLER_HAT) {
        fill(202, 22, 22);
        strokeWeight(0.3);
        arc(this.width / 2 + 1, this.height * 0.2, this.width * 0.9, 20, -180, 0);
        fill(32, 153, 46);
        arc(this.width / 2, this.height * 0.2, this.width / 4, 20, -180, 0);
        strokeWeight(1);
        line(this.width / 2, this.height * 0.2 - 10, this.width / 2, this.height * 0.2 - 15);
        fill(97, 97, 97);
        pushMatrix();
        translate(this.width / 2, this.height * 0.2 - 15);
        rotate(sin(frameCount * 40) * 10);
        ellipse(0, 0, 30, 4);
        ellipse(0, 0, 20, 3);
        ellipse(0, 0, 10, 2);
        popMatrix();
    }

    if (this.boost === POWERUP_TYPES.JETPACK) {
        pushMatrix();
        if (this.boostFramesLeft < 24) {
            translate(0, 240 - this.boostFramesLeft * 10);
            rotate(-(48 - this.boostFramesLeft * 4));
        } else {
            fill(110, 120, 143);
            rect(-this.width * 0.1, this.height * 0.3, this.width * 0.05, 4);
            rect(-this.width * 0.1, this.height * 0.7, this.width * 0.05, 4);
            stroke(140, 18, 18);
            for (legIndex = 0; legIndex < 18; legIndex++) {
                line((legIndex * -0.6) - 2, this.height,
                    -legIndex + 2, this.height + 16 + sin(legIndex * 12128) * 3);
            }
            stroke(0, 0, 0);
        }

        strokeWeight(0.6);
        fill(150, 150, 150);
        arc(-7, this.height, 12, this.height * 1.8, -180, 0);
        strokeWeight(0.2);
        fill(219, 194, 35);
        arc(-7, this.height * 0.3, 8, this.height * 0.4, -180, 0);
        strokeWeight(1);
        line(-2, this.height, -13, this.height);
        line(-4, this.height - 3, -10, this.height - 3);
        line(-4, this.height - 5, -10, this.height - 5);
        popMatrix();
    }

    if (this.dazed) {
        noFill();
        image(this.game.starImage,
            this.width / 2 - 7 + sin(frameCount * 10) * 16,
            -7 + cos(frameCount * 10 + 10) * 6, 15, 15);
        image(this.game.starImage,
            this.width / 2 - 7 + sin(frameCount * 10 + 100) * 16,
            -7 + cos(frameCount * 10 + 100) * 6, 15, 15);
        image(this.game.starImage,
            this.width / 2 - 7 + sin(frameCount * 10 + 200) * 16,
            -7 + cos(frameCount * 10 + 200) * 6, 15, 15);
    }

    popMatrix();
};

Player.prototype.updatePosition = function() {
    this.x += this.xVelocity;
    this.y -= this.yVelocity;
};

Player.prototype.handleWorldWrap = function() {
    if (this.x > PLAYER_WRAP_RIGHT_X) {
        this.x = PLAYER_WRAP_TO_LEFT_X;
    }

    if (this.x < PLAYER_WRAP_LEFT_X) {
        this.x = PLAYER_WRAP_TO_RIGHT_X;
    }
};

Player.prototype.updateBullets = function() {
    var bulletIndex;
    var bullet;

    for (bulletIndex = 0; bulletIndex < this.bullets.length; bulletIndex++) {
        bullet = this.bullets[bulletIndex];
        bullet[BULLET_FIELD.X] += bullet[BULLET_FIELD.X_VELOCITY];
        bullet[BULLET_FIELD.Y] -= bullet[BULLET_FIELD.Y_VELOCITY];
    }
};

Player.prototype.updateBoostState = function() {
    if (this.boost === POWERUP_TYPES.PROPELLER_HAT) {
        this.yVelocity = PROPELLER_BOUNCE_VELOCITY;
    }

    if (this.boost === POWERUP_TYPES.JETPACK) {
        this.yVelocity = JETPACK_BOUNCE_VELOCITY;
    }

    if (this.boostFramesLeft > 0) {
        this.boostFramesLeft--;
    } else {
        this.boost = 0;
    }
};

Player.prototype.updateDefenseState = function() {
    if (this.defenseFramesLeft > 0) {
        this.defenseFramesLeft--;
    } else {
        this.defense = 0;
    }
};

Player.prototype.updateMovement = function() {
    this.updatePosition();
    this.handleWorldWrap();
    this.updateBullets();
    this.updateBoostState();
    this.updateDefenseState();
};

Player.prototype.shoot = function() {
    var yVelocity = 10;

    if (this.yVelocity > 0) {
        yVelocity = this.yVelocity + BULLET_Y_SPEED;
    }

    this.bullets.push(createBullet(
        this.x + this.width / 2 + this.facing * 6,
        this.y - 5,
        this.facing * BULLET_X_SPEED,
        yVelocity
    ));
};

Player.prototype.handlePlatformCollisions = function() {
    var platformIndex;
    var platform;

    for (platformIndex = 0; platformIndex < this.level.platforms.length; platformIndex++) {
        platform = this.level.platforms[platformIndex];

        if (this.x < platform[PLATFORM_FIELD.X] + this.level.platformWidth &&
                this.x + this.width > platform[PLATFORM_FIELD.X] &&
                this.y + this.height > platform[PLATFORM_FIELD.Y] &&
                this.y + this.height < platform[PLATFORM_FIELD.Y] + 7 &&
                this.yVelocity < 0 && !this.dazed) {
            switch (platform[PLATFORM_FIELD.TYPE]) {
                case PLATFORM_TYPES.BREAKING_BROWN:
                    if (platform[PLATFORM_FIELD.USE_COUNT] === 0) {
                        platform[PLATFORM_FIELD.USE_COUNT]++;
                    }
                    break;
                default:
                    this.yVelocity = PLAYER_PLATFORM_BOUNCE_VELOCITY;
                    platform[PLATFORM_FIELD.USE_COUNT]++;
                    this.brace = BRACE_FRAMES;
                    break;
            }
        }
    }
};

Player.prototype.handleMonsterCollisions = function() {
    var monsterIndex;
    var monster;

    for (monsterIndex = this.level.monsters.length - 1; monsterIndex >= 0; monsterIndex--) {
        monster = this.level.monsters[monsterIndex];

        if (this.x < monster.x + monster.width &&
                this.x + this.width > monster.x &&
                this.y + this.height > monster.y - 2 &&
                this.y + this.height < monster.y + 5 &&
                this.yVelocity < 0 && !this.dazed && this.boost === 0) {
            this.level.monsters.splice(monsterIndex, 1);
            this.yVelocity = PLAYER_MONSTER_BOUNCE_VELOCITY;
        } else if (this.x < monster.x + monster.width &&
                this.x + this.width > monster.x &&
                this.y + this.height > monster.y &&
                this.y < monster.y + monster.height &&
                this.defense === 0 && this.boost === 0) {
            this.dazed = true;
        }
    }
};

Player.prototype.handlePowerupCollisions = function() {
    var powerupIndex;
    var powerup;

    for (powerupIndex = 0; powerupIndex < this.level.powerups.length; powerupIndex++) {
        powerup = this.level.powerups[powerupIndex];

        if (this.x < powerup.x + powerup.width &&
                this.x + this.width > powerup.x &&
                this.y + this.height > powerup.y - 2 &&
                this.y + this.height < powerup.y + 3 &&
                this.yVelocity < 0 && !this.dazed && powerup.usedCount === 0) {
            switch (powerup.type) {
                case POWERUP_TYPES.SPRING:
                    this.yVelocity = SPRING_BOUNCE_VELOCITY;
                    powerup.usedCount++;
                    break;
                case POWERUP_TYPES.TRAMPOLINE:
                    this.yVelocity = TRAMPOLINE_BOUNCE_VELOCITY;
                    this.rotation = TRAMPOLINE_ROTATION;
                    powerup.usedCount++;
                    break;
                default:
                    break;
            }
        }

        if (this.x < powerup.x + powerup.width &&
                this.x + this.width > powerup.x &&
                this.y + this.height > powerup.y &&
                this.y < powerup.y + powerup.height &&
                !this.dazed && powerup.usedCount === 0) {
            switch (powerup.type) {
                case POWERUP_TYPES.PROPELLER_HAT:
                    if (this.boost === 0) {
                        this.boost = POWERUP_TYPES.PROPELLER_HAT;
                        this.boostFramesLeft = PROPELLER_DURATION_FRAMES;
                        powerup.usedCount++;
                    }
                    break;
                case POWERUP_TYPES.JETPACK:
                    if (this.boost === 0) {
                        this.boost = POWERUP_TYPES.JETPACK;
                        this.boostFramesLeft = JETPACK_DURATION_FRAMES;
                        powerup.usedCount++;
                    }
                    break;
                case POWERUP_TYPES.SHIELD:
                    if (this.defense === 0) {
                        this.defense = POWERUP_TYPES.SHIELD;
                        this.defenseFramesLeft = SHIELD_DURATION_FRAMES;
                        powerup.usedCount++;
                    }
                    break;
                default:
                    break;
            }
        }
    }
};

Player.prototype.applyGravityAndFriction = function() {
    if (this.yVelocity > -TERMINAL_VELOCITY) {
        this.yVelocity -= GRAVITY;
    }

    if (this.xVelocity !== 0) {
        this.xVelocity = roundVelocityTowardZero(this.xVelocity);
    }
};

Player.prototype.updateAnimationState = function() {
    if (this.brace > 0) {
        this.brace--;
    }

    if (this.rotation > 0) {
        this.rotation -= ROTATION_DECAY;
    }
};

Player.prototype.handleWorldScroll = function() {
    if (this.y < WORLD_SCROLL_TRIGGER_Y - this.level.getOffset() &&
            this.yVelocity > 0) {
        this.level.addOffset(this.yVelocity);

        if (round(random(0, this.y - this.level.getLastPlatformY() / 120)) === 0) {
            this.level.spawnPlatform();
        }

        if (this.y < this.level.getSecondToLastPlatformY()) {
            this.level.spawnPlatform();
        } else if (round(random(0, 40)) === 20) {
            this.level.spawnPlatform();
        }
    }
};

Player.prototype.handleBulletMonsterHits = function() {
    var bulletIndex;
    var monsterIndex;
    var bullet;
    var monster;

    for (bulletIndex = 0; bulletIndex < this.bullets.length; bulletIndex++) {
        bullet = this.bullets[bulletIndex];

        for (monsterIndex = this.level.monsters.length - 1; monsterIndex >= 0; monsterIndex--) {
            monster = this.level.monsters[monsterIndex];

            if (bullet[BULLET_FIELD.X] < monster.x + monster.width + 5 &&
                    bullet[BULLET_FIELD.X] > monster.x - 5 &&
                    bullet[BULLET_FIELD.Y] > monster.y - 5 &&
                    bullet[BULLET_FIELD.Y] < monster.y + 5) {
                this.level.monsters.splice(monsterIndex, 1);
            }
        }
    }
};

Player.prototype.handleInput = function() {
    if (this.game.isKeyDown(RIGHT)) {
        if (this.xVelocity < PLAYER_MAX_X_VELOCITY) {
            this.xVelocity += PLAYER_X_ACCELERATION;
            this.facing = FACING_RIGHT;
        }
    }

    if (this.game.isKeyDown(LEFT)) {
        if (this.xVelocity > -PLAYER_MAX_X_VELOCITY) {
            this.xVelocity -= PLAYER_X_ACCELERATION;
            this.facing = FACING_LEFT;
        }
    }

    if (this.game.isKeyDown(UP) && this.shotCooldown === 0) {
        this.shoot();
        this.shotCooldown = SHOT_COOLDOWN_FRAMES;
    } else if (!this.game.isKeyDown(UP) && this.shotCooldown > 0) {
        this.shotCooldown--;
    }
};

Player.prototype.run = function() {
    this.handlePlatformCollisions();
    this.handleMonsterCollisions();
    this.handlePowerupCollisions();
    this.applyGravityAndFriction();
    this.updateAnimationState();
    this.handleWorldScroll();
    this.handleBulletMonsterHits();
    this.updateMovement();
    this.handleInput();
    this.draw();
};

var Powerup = function(x, y) {
    this.type = ceil(random(0, 5));
    this.width = 0;
    this.height = 0;
    this.x = x;

    switch (this.type) {
        case POWERUP_TYPES.SPRING:
            this.width = 10;
            this.height = 10;
            this.x = x + round(random(0, 15));
            break;
        case POWERUP_TYPES.TRAMPOLINE:
            this.width = 30;
            this.height = 15;
            this.x = x + 5;
            break;
        case POWERUP_TYPES.PROPELLER_HAT:
            this.width = 25;
            this.height = 25;
            this.x = x + 5;
            break;
        case POWERUP_TYPES.JETPACK:
            this.width = 20;
            this.height = 30;
            this.x = x + round(random(0, 17));
            break;
        case POWERUP_TYPES.SHIELD:
            this.width = 25;
            this.height = 25;
            this.x = x + 3;
            break;
        default:
            break;
    }

    this.y = y - this.height;
    this.usedCount = 0;
};

Powerup.prototype.draw = function() {
    var curveIndex;
    var space;

    switch (this.type) {
        case POWERUP_TYPES.SPRING:
            noFill();
            stroke(97, 97, 97);
            pushMatrix();
            translate(this.x, this.y);
            beginShape();
            space = (this.usedCount + 1) * 2;
            for (curveIndex = 0; curveIndex < 4; curveIndex++) {
                curveVertex(0, this.height - curveIndex * space);
                curveVertex(this.width / 2,
                    this.height - curveIndex * space - space * 0.8);
                curveVertex(this.width,
                    this.height - curveIndex * space - space * 0.5);
                curveVertex(this.width / 2,
                    this.height - curveIndex * space + space / 6);
            }
            endShape();
            stroke(0, 0, 0);
            popMatrix();
            break;
        case POWERUP_TYPES.TRAMPOLINE:
            line(this.x + this.width / 2, this.y + this.height / 2,
                this.x + this.width / 2, this.y + this.height);
            line(this.x + this.width / 2 - 5, this.y + this.height / 2,
                this.x + 2, this.y + this.height);
            line(this.x + this.width / 2 + 5, this.y + this.height / 2,
                this.x + this.width - 2, this.y + this.height);
            fill(150, 150, 150);
            ellipse(this.x + this.width / 2, this.y + this.height / 2,
                this.width * 0.8, this.height * 0.5);
            fill(255, 0, 0);
            ellipse(this.x + this.width / 2, this.y + this.height / 2 - 1,
                this.width * 0.6, this.height * 0.4);
            fill(247, 255, 0);
            ellipse(this.x + this.width / 2,
                this.y + this.height / 2 - 2 + this.usedCount,
                this.width * 0.4, this.height * 0.2);
            break;
        case POWERUP_TYPES.PROPELLER_HAT:
            if (this.usedCount === 0) {
                strokeWeight(0.5);
                fill(209, 27, 27);
                arc(this.x + this.width / 2, this.y + this.height,
                    this.width, this.height, -180, 0);
                fill(62, 179, 62);
                arc(this.x + this.width / 2, this.y + this.height,
                    this.width / 3, this.height, -180, 0);
                strokeWeight(1);
                fill(219, 184, 28);
                ellipse(this.x + this.width / 2 - 5, this.y + this.height / 2 - 4, 12, 3);
                ellipse(this.x + this.width / 2 + 5, this.y + this.height / 2 - 4, 12, 3);
                line(this.x, this.y + this.height, this.x + this.width - 1, this.y + this.height);
                line(this.x + this.width / 2 - 1, this.y + this.height / 2,
                    this.x + this.width / 2 - 1, this.y + this.height / 2 - 6);
            }
            break;
        case POWERUP_TYPES.JETPACK:
            if (this.usedCount === 0) {
                fill(104, 87, 140);
                rect(this.x + this.width * 0.4, this.y + this.height * 0.3,
                    this.width / 2, 5);
                rect(this.x + this.width * 0.4, this.y + this.height * 0.7,
                    this.width / 2, 5);
                strokeWeight(0.5);
                fill(148, 148, 148);
                arc(this.x + this.width * 0.2, this.y + this.height,
                    this.width / 2, this.height * 2, -180, 0);
                arc(this.x + this.width * 0.8, this.y + this.height,
                    this.width / 2, this.height * 2, -180, 0);
                strokeWeight(0.1);
                fill(224, 210, 61);
                arc(this.x + this.width * 0.2, this.y + this.height / 5,
                    this.width / 3, this.height * 0.4, -180, 0);
                arc(this.x + this.width * 0.8, this.y + this.height / 5,
                    this.width / 3, this.height * 0.4, -180, 0);
                strokeWeight(1);
                line(this.x - 1, this.y + this.height, this.x + this.width, this.y + this.height);
                line(this.x + 1, this.y + this.height * 0.9,
                    this.x + this.width / 4, this.y + this.height * 0.9);
                line(this.x + this.width * 0.7, this.y + this.height * 0.9,
                    this.x + this.width - 2, this.y + this.height * 0.9);
                line(this.x + 1, this.y + this.height * 0.8,
                    this.x + this.width / 4, this.y + this.height * 0.8);
                line(this.x + this.width * 0.7, this.y + this.height * 0.8,
                    this.x + this.width - 2, this.y + this.height * 0.8);
            }
            break;
        case POWERUP_TYPES.SHIELD:
            if (this.usedCount === 0) {
                noStroke();
                fill(214, 153, 11, 80);
                ellipse(this.x + this.width / 2, this.y + this.height / 2,
                    this.width, this.height);
                stroke(0, 0, 0);
                fill(53, 150, 48);
                beginShape();
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.8);
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.8);
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.2);
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.2);
                curveVertex(this.x + this.width * 0.4, this.y + this.height * 0.3);
                curveVertex(this.x + this.width * 0.2, this.y + this.height * 0.2);
                curveVertex(this.x + this.width * 0.2, this.y + this.height * 0.2);
                curveVertex(this.x + this.width * 0.2, this.y + this.height * 0.6);
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.8);
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.8);
                endShape();
                fill(48, 74, 148);
                beginShape();
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.8);
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.8);
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.2);
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.2);
                curveVertex(this.x + this.width * 0.6, this.y + this.height * 0.3);
                curveVertex(this.x + this.width * 0.8, this.y + this.height * 0.2);
                curveVertex(this.x + this.width * 0.8, this.y + this.height * 0.2);
                curveVertex(this.x + this.width * 0.8, this.y + this.height * 0.6);
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.8);
                curveVertex(this.x + this.width / 2, this.y + this.height * 0.8);
                endShape();
            }
            break;
        default:
            break;
    }
};

Powerup.prototype.run = function() {
    this.draw();
};

var Level = function(game) {
    this.game = game;
    this.platforms = [];
    this.monsters = [];
    this.powerups = [];
    this.platformWidth = PLATFORM_WIDTH;
    this.offset = 0;
};

Level.prototype.seedInitialPlatforms = function() {
    this.platforms.push(createPlatform(random(PLATFORM_MIN_X, PLATFORM_MAX_X), random(300, 400),
        PLATFORM_TYPES.BASIC_GREEN, 0, 0, 0));
    this.platforms.push(createPlatform(random(PLATFORM_MIN_X, PLATFORM_MAX_X), random(100, 200),
        PLATFORM_TYPES.BASIC_GREEN, 0, 0, 0));
    this.platforms.push(createPlatform(random(PLATFORM_MIN_X, PLATFORM_MAX_X), random(100, 300),
        PLATFORM_TYPES.BASIC_GREEN, 0, 0, 0));
    this.platforms.push(createPlatform(random(PLATFORM_MIN_X, PLATFORM_MAX_X), random(0, 50),
        PLATFORM_TYPES.BASIC_GREEN, 0, 0, 0));
    this.platforms.push(createPlatform(random(PLATFORM_MIN_X, PLATFORM_MAX_X), random(0, -50),
        PLATFORM_TYPES.BASIC_GREEN, 0, 0, 0));
    this.platforms.push(createPlatform(random(PLATFORM_MIN_X, PLATFORM_MAX_X), random(-40, -200),
        PLATFORM_TYPES.BASIC_GREEN, 0, 0, 0));
    this.platforms.push(createPlatform(random(PLATFORM_MIN_X, PLATFORM_MAX_X), random(0, 300),
        PLATFORM_TYPES.BASIC_GREEN, 0, 0, 0));
};

Level.prototype.maybeSpawnMonster = function(x, y) {
    if (round(random(0, 10)) === 1) {
        switch (round(random(1, 2))) {
            case MONSTER_TYPES.BLUE_FLOATING:
                this.monsters.push(new Monster(
                    random(PLATFORM_MIN_X, PLATFORM_MAX_X),
                    random(-20, -60) - this.offset,
                    MONSTER_TYPES.BLUE_FLOATING,
                    this
                ));
                break;
            case MONSTER_TYPES.GREEN_JUMPING:
                this.monsters.push(new Monster(x - 5, y - 55, MONSTER_TYPES.GREEN_JUMPING, this));
                break;
            default:
                break;
        }

        return true;
    }

    return false;
};

Level.prototype.maybeSpawnPowerup = function(x, y) {
    if (round(random(0, 10)) === 1) {
        this.powerups.push(new Powerup(x, y));
    }
};

Level.prototype.spawnPlatform = function() {
    var type;
    var xVelocity;
    var yVelocity;
    var x;
    var y;

    switch (round(random(1, 12))) {
        case 1:
            type = PLATFORM_TYPES.MOVING_BLUE;
            xVelocity = 2;
            yVelocity = 0;
            break;
        case 2:
            type = PLATFORM_TYPES.BREAKING_BROWN;
            xVelocity = 0;
            yVelocity = 0;
            this.spawnPlatform();
            break;
        case 3:
            type = PLATFORM_TYPES.MOVING_GRAY;
            xVelocity = 0;
            yVelocity = 2;
            break;
        default:
            type = PLATFORM_TYPES.BASIC_GREEN;
            xVelocity = 0;
            yVelocity = 0;
            break;
    }

    x = random(PLATFORM_MIN_X, PLATFORM_MAX_X);
    y = random(-10, -50) - this.offset;
    this.platforms.push(createPlatform(x, y, type, 0, xVelocity, yVelocity));

    if (type === PLATFORM_TYPES.BASIC_GREEN) {
        if (!this.maybeSpawnMonster(x, y)) {
            this.maybeSpawnPowerup(x, y);
        }
    }
};

Level.prototype.getOffset = function() {
    return this.offset;
};

Level.prototype.getLastPlatformY = function() {
    if (this.platforms.length === 0) {
        return 0;
    }

    return this.platforms[this.platforms.length - 1][PLATFORM_FIELD.Y];
};

Level.prototype.getSecondToLastPlatformY = function() {
    if (this.platforms.length < 2) {
        return this.getLastPlatformY();
    }

    return this.platforms[this.platforms.length - 2][PLATFORM_FIELD.Y];
};

Level.prototype.addOffset = function(value) {
    this.offset += value;

    if (value > 0) {
        this.game.score += value;
    }
};

Level.prototype.updatePlatforms = function() {
    var platformIndex = 0;
    var platform;

    while (platformIndex < this.platforms.length) {
        platform = this.platforms[platformIndex];

        switch (platform[PLATFORM_FIELD.TYPE]) {
            case PLATFORM_TYPES.MOVING_BLUE:
                if (platform[PLATFORM_FIELD.X] < MOVING_PLATFORM_LEFT_BOUND) {
                    platform[PLATFORM_FIELD.X_VELOCITY] = -platform[PLATFORM_FIELD.X_VELOCITY];
                } else if (platform[PLATFORM_FIELD.X] > MOVING_PLATFORM_RIGHT_BOUND) {
                    platform[PLATFORM_FIELD.X_VELOCITY] = -platform[PLATFORM_FIELD.X_VELOCITY];
                }
                break;
            case PLATFORM_TYPES.BREAKING_BROWN:
                if (platform[PLATFORM_FIELD.USE_COUNT] !== 0) {
                    if (platform[PLATFORM_FIELD.Y_VELOCITY] < TERMINAL_VELOCITY) {
                        platform[PLATFORM_FIELD.Y_VELOCITY] += 1;
                    }
                }
                break;
            case PLATFORM_TYPES.MOVING_GRAY:
                if (floor(platform[PLATFORM_FIELD.X] + frameCount) % 100 === 0) {
                    platform[PLATFORM_FIELD.Y_VELOCITY] = -platform[PLATFORM_FIELD.Y_VELOCITY];
                }
                break;
            default:
                break;
        }

        platform[PLATFORM_FIELD.X] += platform[PLATFORM_FIELD.X_VELOCITY];
        platform[PLATFORM_FIELD.Y] += platform[PLATFORM_FIELD.Y_VELOCITY];

        if (platform[PLATFORM_FIELD.TYPE] === PLATFORM_TYPES.MOVING_GRAY) {
            if (platform[PLATFORM_FIELD.Y] > GRAY_PLATFORM_REMOVAL_Y - this.offset) {
                this.platforms.splice(platformIndex, 1);
                continue;
            }
        } else if (platform[PLATFORM_FIELD.Y] > PLATFORM_REMOVAL_Y - this.offset) {
            this.platforms.splice(platformIndex, 1);
            continue;
        }

        platformIndex++;
    }
};

Level.prototype.drawBreakingPlatform = function(x, y, useCount) {
    fill(163, 110, 63);
    pushMatrix();
    translate(x, y);
    strokeWeight(0.8);

    if (useCount !== 0) {
        rotate(5);
    }

    beginShape();
    curveVertex(this.platformWidth / 2 - 2, 0);
    curveVertex(this.platformWidth / 2 - 2, 0);
    curveVertex(3, 1);
    curveVertex(3, 8);
    curveVertex(this.platformWidth / 2 - 4, 8);
    curveVertex(this.platformWidth / 2 - 4, 8);
    curveVertex(this.platformWidth / 2 - 4, 4);
    curveVertex(this.platformWidth / 2 - 4, 4);
    curveVertex(this.platformWidth / 2 - 2, 0);
    curveVertex(this.platformWidth / 2 - 2, 0);
    endShape();

    if (useCount !== 0) {
        rotate(-10);
    }

    beginShape();
    curveVertex(this.platformWidth / 2 + 2, 0);
    curveVertex(this.platformWidth / 2 + 2, 0);
    curveVertex(this.platformWidth - 3, 1);
    curveVertex(this.platformWidth - 3, 8);
    curveVertex(this.platformWidth / 2 + 3, 8);
    curveVertex(this.platformWidth / 2 + 3, 8);
    curveVertex(this.platformWidth / 2, 4);
    curveVertex(this.platformWidth / 2, 4);
    curveVertex(this.platformWidth / 2 + 2, 0);
    curveVertex(this.platformWidth / 2 + 2, 0);
    endShape();

    strokeWeight(1);
    fill(186, 143, 106);
    noStroke();
    rect(3, 4, 4, 3, 3);
    rect(this.platformWidth - 5, 3, 4, 3, 3);
    stroke(0, 0, 0);
    popMatrix();
};

Level.prototype.drawPlatforms = function() {
    var platformIndex;
    var platform;
    var x;
    var y;
    var type;
    var useCount;

    for (platformIndex = 0; platformIndex < this.platforms.length; platformIndex++) {
        platform = this.platforms[platformIndex];
        x = platform[PLATFORM_FIELD.X];
        y = platform[PLATFORM_FIELD.Y];
        type = platform[PLATFORM_FIELD.TYPE];
        useCount = platform[PLATFORM_FIELD.USE_COUNT];

        switch (type) {
            case PLATFORM_TYPES.BASIC_GREEN:
                drawStandardPlatform(x, y, this.platformWidth,
                    51, 242, 3, 189, 230, 187);
                break;
            case PLATFORM_TYPES.MOVING_BLUE:
                drawStandardPlatform(x, y, this.platformWidth,
                    5, 177, 240, 149, 194, 214);
                break;
            case PLATFORM_TYPES.BREAKING_BROWN:
                this.drawBreakingPlatform(x, y, useCount);
                break;
            case PLATFORM_TYPES.MOVING_GRAY:
                drawStandardPlatform(x, y, this.platformWidth,
                    110, 110, 110, 148, 148, 148);
                break;
            default:
                fill(0, 0, 0);
                rect(x, y, this.platformWidth, 5);
                break;
        }
    }
};

Level.prototype.updatePowerups = function() {
    var powerupIndex = 0;
    var powerup;

    while (powerupIndex < this.powerups.length) {
        powerup = this.powerups[powerupIndex];
        powerup.run();

        if (powerup.y > POWERUP_REMOVAL_Y - this.offset) {
            this.powerups.splice(powerupIndex, 1);
            continue;
        }

        powerupIndex++;
    }
};

Level.prototype.updateMonsters = function() {
    var monsterIndex = 0;
    var monster;

    while (monsterIndex < this.monsters.length) {
        monster = this.monsters[monsterIndex];
        monster.run();

        if (monster.y > MONSTER_REMOVAL_Y - this.offset) {
            this.monsters.splice(monsterIndex, 1);
            continue;
        }

        monsterIndex++;
    }
};

Level.prototype.run = function() {
    this.drawPlatforms();
    this.updatePlatforms();
    this.updatePowerups();
    this.updateMonsters();
};

var Game = function() {
    this.input = {};
    this.starImage = getImage("space/star");
    this.resetGame();
};

Game.prototype.resetGame = function() {
    this.score = 0;
    this.level = new Level(this);
    this.level.seedInitialPlatforms();
    this.player = new Player(this, this.level);
};

Game.prototype.isKeyDown = function(code) {
    return !!this.input[code];
};

Game.prototype.handleKeyChange = function(code, isDown) {
    this.input[code] = isDown;
};

Game.prototype.drawBackgroundGrid = function() {
    var gridLine;

    background(255, 255, 255);
    stroke(221, 222, 189);
    for (gridLine = 1; gridLine <= CANVAS_HEIGHT / GRID_SPACING; gridLine++) {
        line(0, gridLine * GRID_SPACING, CANVAS_WIDTH, gridLine * GRID_SPACING);
        line(gridLine * GRID_SPACING, 0, gridLine * GRID_SPACING, CANVAS_HEIGHT);
    }
    stroke(235, 176, 176);
    line(MARGIN_LINE_X, 0, MARGIN_LINE_X, CANVAS_HEIGHT);
    stroke(0, 0, 0);
};

Game.prototype.drawScoreBar = function() {
    fill(0, 0, 0, 40);
    rect(-1, -1, CANVAS_WIDTH + 2, SCORE_BAR_HEIGHT);
    fill(0, 0, 0);
    textSize(20);
    text(round(this.score), 40, 19);
};

Game.prototype.runFrame = function() {
    this.drawBackgroundGrid();

    pushMatrix();
    translate(0, this.level.getOffset());
    this.level.run();
    this.player.run();
    popMatrix();

    this.drawScoreBar();

    if (this.isKeyDown(ENTER)) {
        this.resetGame();
    }
};

var game = new Game();

var draw = function() {
    game.runFrame();
};

var keyPressed = function() {
    game.handleKeyChange(keyCode, true);
};

var keyReleased = function() {
    game.handleKeyChange(keyCode, false);
};
