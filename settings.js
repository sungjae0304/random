const form = document.getElementById('addStudentForm');
const numInput = document.getElementById('studentNumInput');
const nameInput = document.getElementById('studentNameInput');
const studentList = document.getElementById('studentList');
const totalCount = document.getElementById('totalCount');
const emptyState = document.getElementById('emptyState');
const clearAllBtn = document.getElementById('clearAllBtn');
const addDummyBtn = document.getElementById('addDummyBtn');

let students = [];

// Load from LocalStorage
function loadStudents() {
    const saved = localStorage.getItem('randomPresenter_students');
    if (saved) {
        students = JSON.parse(saved);
        // Sort by number
        students.sort((a, b) => a.num - b.num);
    }
    renderList();
}

// Save to LocalStorage
function saveStudents() {
    localStorage.setItem('randomPresenter_students', JSON.stringify(students));
    renderList();
}

// Render the list to DOM
function renderList() {
    studentList.innerHTML = '';
    
    if (students.length === 0) {
        emptyState.classList.add('show');
    } else {
        emptyState.classList.remove('show');
        
        students.forEach(student => {
            const li = document.createElement('li');
            li.className = 'student-item';
            
            li.innerHTML = `
                <div class="student-info">
                    <span class="num">${student.num}</span>
                    <span class="name">${student.name}</span>
                </div>
                <button class="delete-btn" onclick="deleteStudent(${student.num})" title="삭제">
                    ✖
                </button>
            `;
            studentList.appendChild(li);
        });
    }
    
    totalCount.textContent = `총 ${students.length}명`;
}

// Add new student
form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const num = parseInt(numInput.value, 10);
    const name = nameInput.value.trim();
    
    if (!num || !name) return;
    
    // Check if number already exists
    const existing = students.find(s => s.num === num);
    if (existing) {
        alert('이미 존재하는 번호입니다.');
        return;
    }
    
    students.push({ num, name });
    students.sort((a, b) => a.num - b.num);
    
    saveStudents();
    
    // Reset form
    numInput.value = '';
    nameInput.value = '';
    numInput.focus();
});

// Delete student (called globally from onclick)
window.deleteStudent = function(num) {
    if (confirm(`${num}번 학생을 삭제하시겠습니까?`)) {
        students = students.filter(s => s.num !== num);
        saveStudents();
    }
};

// Clear All
clearAllBtn.addEventListener('click', () => {
    if (students.length === 0) return;
    if (confirm('모든 학생 명단을 정말 삭제하시겠습니까?')) {
        students = [];
        saveStudents();
    }
});

// Add dummy data for testing
addDummyBtn.addEventListener('click', () => {
    const dummyData = [
        { num: 1, name: '김민수' },
        { num: 2, name: '이서연' },
        { num: 3, name: '박지훈' },
        { num: 4, name: '최예은' },
        { num: 5, name: '정우진' }
    ];
    
    // Merge without duplicates
    dummyData.forEach(d => {
        if (!students.find(s => s.num === d.num)) {
            students.push(d);
        }
    });
    
    students.sort((a, b) => a.num - b.num);
    saveStudents();
});

// Init
document.addEventListener('DOMContentLoaded', loadStudents);
