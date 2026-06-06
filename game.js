// 游戏配置
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 游戏状态
let gameState = {
    isRunning: false,
    isPaused: false,
    score: 0,
    lives: 3,
    level: 1
};

// 键盘控制
const keys = {
    w: false,
    a: false,
    s: false,
    d: false,
    space: false
};

// 玩家坦克类
class PlayerTank {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.speed = 3;
        this.direction = 'up';
        this.bullets = [];
        this.lastShootTime = 0;
        this.shootCooldown = 300;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

        // 根据方向旋转
        const rotations = { up: 0, right: 90, down: 180, left: 270 };
        ctx.rotate((rotations[this.direction] * Math.PI) / 180);

        // 绘制坦克主体
        ctx.fillStyle = '#27ae60';
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

        // 绘制炮管
        ctx.fillStyle = '#16a085';
        ctx.fillRect(-5, -this.height / 2 - 15, 10, 20);

        // 绘制履带
        ctx.fillStyle = '#1e8449';
        ctx.fillRect(-this.width / 2 - 2, -this.height / 2, 4, this.height);
        ctx.fillRect(this.width / 2 - 2, -this.height / 2, 4, this.height);

        ctx.restore();
    }

    move() {
        if (keys.w && this.y > 0) {
            this.y -= this.speed;
            this.direction = 'up';
        }
        if (keys.s && this.y < canvas.height - this.height) {
            this.y += this.speed;
            this.direction = 'down';
        }
        if (keys.a && this.x > 0) {
            this.x -= this.speed;
            this.direction = 'left';
        }
        if (keys.d && this.x < canvas.width - this.width) {
            this.x += this.speed;
            this.direction = 'right';
        }
    }

    shoot() {
        const now = Date.now();
        if (keys.space && now - this.lastShootTime > this.shootCooldown) {
            const bulletX = this.x + this.width / 2;
            const bulletY = this.y + this.height / 2;
            this.bullets.push(new Bullet(bulletX, bulletY, this.direction, 'player'));
            this.lastShootTime = now;
        }
    }

    update() {
        this.move();
        this.shoot();
        this.bullets = this.bullets.filter(bullet => bullet.active);
        this.bullets.forEach(bullet => bullet.update());
    }
}

// 子弹类
class Bullet {
    constructor(x, y, direction, owner) {
        this.x = x;
        this.y = y;
        this.width = 6;
        this.height = 6;
        this.speed = 7;
        this.direction = direction;
        this.owner = owner;
        this.active = true;
    }

    draw() {
        ctx.fillStyle = this.owner === 'player' ? '#f39c12' : '#e74c3c';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
    }

    update() {
        switch (this.direction) {
            case 'up':
                this.y -= this.speed;
                break;
            case 'down':
                this.y += this.speed;
                break;
            case 'left':
                this.x -= this.speed;
                break;
            case 'right':
                this.x += this.speed;
                break;
        }

        // 检查是否超出边界
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
            this.active = false;
        }
    }
}

// 敌方坦克类
class EnemyTank {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 40;
        this.speed = 1.5;
        this.direction = ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)];
        this.bullets = [];
        this.lastShootTime = 0;
        this.shootCooldown = 2000;
        this.lastDirectionChange = 0;
        this.directionChangeCooldown = 1500;
        this.health = 1;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x + this.width / 2, this.y + this.height / 2);

        const rotations = { up: 0, right: 90, down: 180, left: 270 };
        ctx.rotate((rotations[this.direction] * Math.PI) / 180);

        // 绘制敌方坦克主体
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);

        // 绘制炮管
        ctx.fillStyle = '#c0392b';
        ctx.fillRect(-5, -this.height / 2 - 15, 10, 20);

        // 绘制履带
        ctx.fillStyle = '#a93226';
        ctx.fillRect(-this.width / 2 - 2, -this.height / 2, 4, this.height);
        ctx.fillRect(this.width / 2 - 2, -this.height / 2, 4, this.height);

        ctx.restore();
    }

    move() {
        const now = Date.now();
        if (now - this.lastDirectionChange > this.directionChangeCooldown) {
            this.direction = ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)];
            this.lastDirectionChange = now;
        }

        let newX = this.x;
        let newY = this.y;

        switch (this.direction) {
            case 'up':
                newY -= this.speed;
                break;
            case 'down':
                newY += this.speed;
                break;
            case 'left':
                newX -= this.speed;
                break;
            case 'right':
                newX += this.speed;
                break;
        }

        // 边界检测
        if (newX >= 0 && newX <= canvas.width - this.width) {
            this.x = newX;
        } else {
            this.direction = this.direction === 'left' ? 'right' : 'left';
        }

        if (newY >= 0 && newY <= canvas.height - this.height) {
            this.y = newY;
        } else {
            this.direction = this.direction === 'up' ? 'down' : 'up';
        }
    }

    shoot() {
        const now = Date.now();
        if (now - this.lastShootTime > this.shootCooldown) {
            const bulletX = this.x + this.width / 2;
            const bulletY = this.y + this.height / 2;
            this.bullets.push(new Bullet(bulletX, bulletY, this.direction, 'enemy'));
            this.lastShootTime = now;
        }
    }

    update() {
        this.move();
        this.shoot();
        this.bullets = this.bullets.filter(bullet => bullet.active);
        this.bullets.forEach(bullet => bullet.update());
    }
}

// 碰撞检测
function checkCollision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

// 游戏对象
let player;
let enemies = [];

// 初始化游戏
function initGame() {
    player = new PlayerTank(canvas.width / 2 - 20, canvas.height - 60);
    enemies = [];
    gameState.score = 0;
    gameState.lives = 3;
    gameState.level = 1;
    updateUI();
    spawnEnemies();
}

// 生成敌人
function spawnEnemies() {
    const enemyCount = 3 + gameState.level;
    for (let i = 0; i < enemyCount; i++) {
        const x = Math.random() * (canvas.width - 40);
        const y = Math.random() * 200;
        enemies.push(new EnemyTank(x, y));
    }
}

// 更新UI
function updateUI() {
    document.getElementById('score').textContent = gameState.score;
    document.getElementById('lives').textContent = gameState.lives;
    document.getElementById('level').textContent = gameState.level;
}

// 游戏主循环
function gameLoop() {
    if (!gameState.isRunning || gameState.isPaused) return;

    // 清空画布
    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 绘制网格
    drawGrid();

    // 更新和绘制玩家
    player.update();
    player.draw();
    player.bullets.forEach(bullet => bullet.draw());

    // 更新和绘制敌人
    enemies.forEach(enemy => {
        enemy.update();
        enemy.draw();
        enemy.bullets.forEach(bullet => bullet.draw());
    });

    // 检测碰撞
    checkCollisions();

    // 检查游戏状态
    checkGameStatus();

    requestAnimationFrame(gameLoop);
}

// 绘制网格
function drawGrid() {
    ctx.strokeStyle = '#34495e';
    ctx.lineWidth = 1;

    for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

// 碰撞检测
function checkCollisions() {
    // 玩家子弹击中敌人
    player.bullets.forEach(bullet => {
        enemies.forEach((enemy, enemyIndex) => {
            if (bullet.active && checkCollision(bullet, enemy)) {
                bullet.active = false;
                enemy.health--;
                if (enemy.health <= 0) {
                    enemies.splice(enemyIndex, 1);
                    gameState.score += 100;
                    updateUI();

                    // 创建爆炸效果
                    createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
                }
            }
        });
    });

    // 敌人子弹击中玩家
    enemies.forEach(enemy => {
        enemy.bullets.forEach(bullet => {
            if (bullet.active && checkCollision(bullet, player)) {
                bullet.active = false;
                gameState.lives--;
                updateUI();

                // 创建爆炸效果
                createExplosion(player.x + player.width / 2, player.y + player.height / 2);

                if (gameState.lives <= 0) {
                    gameOver();
                }
            }
        });
    });

    // 敌人与玩家碰撞
    enemies.forEach((enemy, enemyIndex) => {
        if (checkCollision(player, enemy)) {
            enemies.splice(enemyIndex, 1);
            gameState.lives--;
            updateUI();
            createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);

            if (gameState.lives <= 0) {
                gameOver();
            }
        }
    });
}

// 爆炸效果
const explosions = [];

function createExplosion(x, y) {
    explosions.push({
        x: x,
        y: y,
        radius: 0,
        maxRadius: 30,
        alpha: 1
    });
}

function updateExplosions() {
    explosions.forEach((explosion, index) => {
        explosion.radius += 2;
        explosion.alpha -= 0.05;

        ctx.save();
        ctx.globalAlpha = explosion.alpha;
        ctx.fillStyle = '#f39c12';
        ctx.beginPath();
        ctx.arc(explosion.x, explosion.y, explosion.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (explosion.alpha <= 0) {
            explosions.splice(index, 1);
        }
    });
}

// 检查游戏状态
function checkGameStatus() {
    updateExplosions();

    if (enemies.length === 0) {
        gameState.level++;
        updateUI();
        setTimeout(() => {
            spawnEnemies();
        }, 1000);
    }
}

// 游戏结束
function gameOver() {
    gameState.isRunning = false;
    document.getElementById('finalScore').textContent = gameState.score;
    document.getElementById('gameOver').style.display = 'block';
    document.getElementById('pauseBtn').style.display = 'none';
    document.getElementById('restartBtn').style.display = 'none';
}

// 键盘事件监听
document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (key in keys) {
        keys[key] = true;
        e.preventDefault();
    }
    if (key === ' ') {
        keys.space = true;
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    if (key in keys) {
        keys[key] = false;
    }
    if (key === ' ') {
        keys.space = false;
    }
});

// 按钮事件
document.getElementById('startBtn').addEventListener('click', () => {
    initGame();
    gameState.isRunning = true;
    gameState.isPaused = false;
    document.getElementById('startBtn').style.display = 'none';
    document.getElementById('pauseBtn').style.display = 'inline-block';
    document.getElementById('restartBtn').style.display = 'inline-block';
    gameLoop();
});

document.getElementById('pauseBtn').addEventListener('click', () => {
    gameState.isPaused = !gameState.isPaused;
    document.getElementById('pauseBtn').textContent = gameState.isPaused ? '继续' : '暂停';
    if (!gameState.isPaused) {
        gameLoop();
    }
});

document.getElementById('restartBtn').addEventListener('click', () => {
    initGame();
    gameState.isRunning = true;
    gameState.isPaused = false;
    document.getElementById('pauseBtn').textContent = '暂停';
    document.getElementById('gameOver').style.display = 'none';
});

document.getElementById('playAgainBtn').addEventListener('click', () => {
    initGame();
    gameState.isRunning = true;
    gameState.isPaused = false;
    document.getElementById('gameOver').style.display = 'none';
    document.getElementById('pauseBtn').style.display = 'inline-block';
    document.getElementById('restartBtn').style.display = 'inline-block';
    document.getElementById('pauseBtn').textContent = '暂停';
    gameLoop();
});
