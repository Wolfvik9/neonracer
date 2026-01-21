const canvas = document.getElementById('gameCanvas'); //получает доступ к холсту, где рисуется игра.
const ctx = canvas.getContext('2d');//создает "инструмент" для рисования на холсте (линии, цвета, фигуры).
const timerUI = document.getElementById('timer');//находят текстовые блоки для отображения времени и скорости игроку.
const speedUI = document.getElementById('speed');
const startScreen = document.getElementById('startScreen');
const startButton = document.getElementById('startButton');

let isGameStarted = false; // Состояние начала игры
let startTime = null;
let gameActive = true;

let car = {
    x: 60, y: 60,
    w: 30, h: 16,
    angle: 0,
    speed: 0,
    accel: 0.18,
    friction: 0.05
};

const mazeWalls = [
    {x: 0, y: 0, w: 800, h: 15}, {x: 0, y: 585, w: 800, h: 15},
    {x: 0, y: 0, w: 15, h: 600}, {x: 785, y: 0, w: 15, h: 600},
    {x: 160, y: 0, w: 25, h: 420},
    {x: 320, y: 180, w: 25, h: 420},
    {x: 480, y: 0, w: 25, h: 420},
    {x: 640, y: 180, w: 25, h: 420}
];

const target = {x: 690, y: 500, w: 80, h: 80};//цель
let keys = {};

// Обработка нажатия на кнопку старт
startButton.onclick = () => {
    startScreen.style.display = 'none';
    isGameStarted = true;
    startTime = Date.now(); // Время начинает считаться только сейчас
};

window.addEventListener('keydown', (e) => keys[e.code] = true);
window.addEventListener('keyup', (e) => keys[e.code] = false);

//обнаружение столкновений
function hitTest(nx, ny) {
    for (let wall of mazeWalls) {
        if (nx > wall.x - 10 && nx < wall.x + wall.w + 10 && 
            ny > wall.y - 10 && ny < wall.y + wall.h + 10) return true;
    }
    return false;
}

function loop() {
    if (!gameActive) return;

    if (isGameStarted) {
        // Управление
        if (keys['ArrowLeft']) car.angle -= 0.06;// лево - поворот против часовой стрелки (уменьшение угла поворота)
        if (keys['ArrowRight']) car.angle += 0.06;// право - по часовой стрелки
        if (keys['ArrowUp']) car.speed += car.accel; // вверх - увеличение скорости
        if (keys['ArrowDown']) car.speed -= car.accel; // вниз - торможение

        car.speed *= (1 - car.friction); //плавное замедление
        //корректное перемещение
        let nx = car.x + Math.cos(car.angle) * car.speed;
        let ny = car.y + Math.sin(car.angle) * car.speed;

        if (hitTest(nx, ny)) {
            car.speed = 0; // Снижение скорости до нуля при ударе
        } else { //путь свободен
            car.x = nx;
            car.y = ny;
        }

        // Таймер обновляется только после старта
        timerUI.innerText = ((Date.now() - startTime) / 1000).toFixed(1);
    }

    if (car.x > target.x && car.y > target.y) {
        gameActive = false;
        alert("ГОНКА ЗАВЕРШЕНА! Ваше время: " + timerUI.innerText + "с");
        location.reload();//перезагрузка страницы
    }

    speedUI.innerText = Math.abs(Math.round(car.speed * 20));
    render();
    requestAnimationFrame(loop);
}

function render() {
    ctx.clearRect(0, 0, 800, 600);//очищение игрового поля перед началом 
    
    // Стены с неоновым свечением
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ff007f";
    ctx.fillStyle = "#ff007f";
    mazeWalls.forEach(w => ctx.fillRect(w.x, w.y, w.w, w.h));

    // Цель
    ctx.shadowColor = "#39ff14";
    ctx.fillStyle = "rgba(57, 255, 20, 0.3)";
    ctx.fillRect(target.x, target.y, target.w, target.h);
    ctx.strokeStyle = "#39ff14";
    ctx.lineWidth = 3;
    ctx.strokeRect(target.x, target.y, target.w, target.h);

    // Машинка
    ctx.shadowColor = "#4cc9f0";
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle); // для того чтобы было нарисовано под нужным углом
    ctx.fillStyle = "#4cc9f0";
    ctx.fillRect(-car.w/2, -car.h/2, car.w, car.h); //корпус машины
    ctx.fillStyle = "#fff";
    ctx.fillRect(car.w/2-5, -car.h/2, 5, 5);// фары
    ctx.fillRect(car.w/2-5, car.h/2-5, 5, 5);
    ctx.restore();
    ctx.shadowBlur = 0;
}

loop();