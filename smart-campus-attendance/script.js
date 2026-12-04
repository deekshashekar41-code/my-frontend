
// Get HTML elements
const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");
const searchInput = document.getElementById("searchInput");
const attendanceDate = document.getElementById("attendanceDate");

// Set today's date
const today = new Date().toLocaleDateString("en-CA");

attendanceDate.value = today;
document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Load saved students
let students = JSON.parse(
    localStorage.getItem("students")
) || [];

// Save students to browser storage
function saveData() {
    localStorage.setItem("students", JSON.stringify(students));
}

// Get attendance for selected date
function getStatus(student, date) {
    return student.attendance[date] || "Not Marked";
}

// Add student
studentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("studentName").value.trim();
    const usn = document.getElementById("studentUSN").value.trim();
    const department = document.getElementById("department").value.trim();
    const semester = document.getElementById("semester").value;

    // Check duplicate USN
    const duplicate = students.some(
        student => student.usn.toLowerCase() === usn.toLowerCase()
    );

    if (duplicate) {
        alert("This USN already exists!");
        return;
    }

    const newStudent = {
        id: Date.now(),
        name: name,
        usn: usn,
        department: department,
        semester: semester,
        attendance: {}
    };

    students.push(newStudent);

    saveData();
    displayStudents();

    studentForm.reset();

    alert("Student added successfully!");
});

// Display students
function displayStudents() {
    studentTable.innerHTML = "";

    const date = attendanceDate.value || today;
    const search = searchInput.value.toLowerCase();

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(search) ||
        student.usn.toLowerCase().includes(search)
    );

    filteredStudents.forEach(student => {
        const status = getStatus(student, date);

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.usn)}</td>
            <td>${escapeHTML(student.department)}</td>
            <td>${escapeHTML(student.semester)}</td>
            <td>
                <span class="status ${
                    status === "Present" ? "present" :
                    status === "Absent" ? "absent" : ""
                }">
                    ${status}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="present-btn"
                        onclick="markAttendance(${student.id}, 'Present')">
                        P
                    </button>
                    <button class="absent-btn"
                        onclick="markAttendance(${student.id}, 'Absent')">
                        A
                    </button>
                    <button class="delete-btn"
                        onclick="deleteStudent(${student.id})">
                        Delete
                    </button>
                </div>
            </td>
        `;

        studentTable.appendChild(row);
    });

    document.getElementById("emptyMessage").style.display =
        filteredStudents.length === 0 ? "block" : "none";

    updateDashboard();
}

// Prevent HTML from being inserted through student details
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Mark attendance
function markAttendance(id, status) {
    const student = students.find(student => student.id === id);

    if (!student) return;

    const date = attendanceDate.value;

    if (!date) {
        alert("Please select a date!");
        return;
    }

    student.attendance[date] = status;

    saveData();
    displayStudents();
}

// Delete student
function deleteStudent(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this student?"
    );

    if (confirmDelete) {
        students = students.filter(student => student.id !== id);

        saveData();
        displayStudents();
    }
}

// Update dashboard statistics
function updateDashboard() {
    const date = attendanceDate.value || today;

    let present = 0;
    let absent = 0;

    students.forEach(student => {
        const status = getStatus(student, date);

        if (status === "Present") present++;
        if (status === "Absent") absent++;
    });

    const total = students.length;
    const marked = present + absent;

    const rate = marked > 0
        ? Math.round((present / marked) * 100)
        : 0;

    document.getElementById("totalStudents").textContent = total;
    document.getElementById("presentCount").textContent = present;
    document.getElementById("absentCount").textContent = absent;
    document.getElementById("attendanceRate").textContent = rate + "%";
}

// Search students
searchInput.addEventListener("input", displayStudents);

// Change attendance date
attendanceDate.addEventListener("change", displayStudents);

// Initial display
displayStudents();
