// Elements
const drawBtn = document.getElementById('drawBtn');
const giftBox = document.getElementById('giftBox');
const resultName = document.getElementById('resultName');
const studentNumber = document.getElementById('studentNumber');
const studentName = document.getElementById('studentName');
const canvas = document.getElementById('confettiCanvas');
const ctx = canvas.getContext('2d');

// State
let students = [];
let secretTargetNumber = null;
let isDrawing = false;

// Confetti Setup
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
let particles = [];

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

// Load students from LocalStorage
function loadStudents() {
    const saved = localStorage.getItem('randomPresenter_students');
    if (saved) {
        students = JSON.parse(saved);
    }
}

// Secret Feature Listener
// Teacher presses Shift + number keys, then Enter
let secretBuffer = '';
window.addEventListener('keydown', (e) => {
    // Only capture if Shift is held down
    if (e.shiftKey && !isNaN(e.key) && e.key !== ' ') {
        secretBuffer += e.key;
    }

    if (e.key === 'Enter' && secretBuffer.length > 0) {
        secretTargetNumber = parseInt(secretBuffer, 10);
        console.log(`Secret target set to: ${secretTargetNumber}`); // For debug, maybe remove in prod
        secretBuffer = ''; // Reset buffer
    }

    // Reset if releasing shift without enter, just to be safe
    if (e.key === 'Shift') {
        // We handle keyup for this
    }
});

window.addEventListener('keyup', (e) => {
    if (e.key === 'Shift') {
        secretBuffer = ''; // Clear buffer if shift is released
    }
});

// Draw Logic
function drawPresenter() {
    if (isDrawing || students.length === 0) return;
    
    isDrawing = true;
    drawBtn.disabled = true;
    drawBtn.textContent = '뽑는 중...';
    
    // Reset classes
    giftBox.classList.remove('is-open');
    resultName.classList.remove('show');
    resultName.classList.add('hidden');
    
    // Add shaking animation
    giftBox.classList.add('is-shaking');
    
    // Select presenter
    let selectedStudent;
    
    if (secretTargetNumber !== null) {
        const target = students.find(s => s.num === secretTargetNumber);
        if (target) {
            selectedStudent = target;
        } else {
            // Fallback if secret number is invalid
            selectedStudent = students[Math.floor(Math.random() * students.length)];
        }
        secretTargetNumber = null; // Consume secret
    } else {
        selectedStudent = students[Math.floor(Math.random() * students.length)];
    }
    
    // Set result
    studentNumber.textContent = `${selectedStudent.num}번`;
    studentName.textContent = selectedStudent.name;

    // Timing events
    setTimeout(() => {
        giftBox.classList.remove('is-shaking');
        giftBox.classList.add('is-open');
        
        setTimeout(() => {
            resultName.classList.remove('hidden');
            resultName.classList.add('show');
            createConfetti();
            
            setTimeout(() => {
                isDrawing = false;
                drawBtn.disabled = false;
                drawBtn.textContent = '다시 뽑기!';
            }, 1000);
            
        }, 500); // Wait for box lid to open
        
    }, 1500); // Shaking duration
}

// Confetti Implementation
function createConfetti() {
    particles = [];
    const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#FF9A9E', '#A8E6CF'];
    
    for (let i = 0; i < 150; i++) {
        particles.push({
            x: canvas.width / 2,
            y: canvas.height / 2 + 50,
            r: Math.random() * 6 + 2,
            dx: Math.random() * 20 - 10,
            dy: Math.random() * -15 - 5,
            color: colors[Math.floor(Math.random() * colors.length)],
            tilt: Math.floor(Math.random() * 10) - 10,
            tiltAngleInc: (Math.random() * 0.07) + 0.05,
            tiltAngle: 0
        });
    }
    animateConfetti();
}

function animateConfetti() {
    requestAnimationFrame(animateConfetti);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    particles.forEach((p, index) => {
        p.tiltAngle += p.tiltAngleInc;
        p.y += (Math.cos(p.tiltAngle) + 1 + p.r / 2) / 2;
        p.x += Math.sin(p.tiltAngle) * 2;
        p.dy += 0.1; // gravity
        p.x += p.dx;
        p.y += p.dy;
        
        ctx.beginPath();
        ctx.lineWidth = p.r;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r);
        ctx.stroke();
        
        // Remove particles that are out of bounds
        if (p.y > canvas.height) {
            particles.splice(index, 1);
        }
    });
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    loadStudents();
    
    if (students.length === 0) {
        drawBtn.disabled = true;
        drawBtn.textContent = '학생 명단을 추가해주세요';
    }
    
    drawBtn.addEventListener('click', drawPresenter);
});
