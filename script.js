const gradeForm = document.getElementById("grade-form");
const formError = document.getElementById("form-error");
const resultCard = document.getElementById("result-card");

const subjectFields = [
  { name: "Mathematics", id: "mathematics" },
  { name: "English", id: "english" },
  { name: "Programming", id: "programming" },
  { name: "Database", id: "database" },
  { name: "Computer Science", id: "computer-science" }
];

function getGrade(score) {
  // Check from highest to lowest so each score matches exactly one grade band.
  if (score >= 90) {
    return { grade: "A+", remark: "Excellent" };
  } else if (score >= 85) {
    return { grade: "A", remark: "Very Good" };
  } else if (score >= 75) {
    return { grade: "B", remark: "Good" };
  } else if (score >= 60) {
    return { grade: "C", remark: "Satisfactory" };
  } else if (score >= 50) {
    return { grade: "D", remark: "Pass" };
  }

  return { grade: "F", remark: "Fail" };
}

function showError(message, field) {
  formError.textContent = message;
  formError.hidden = false;
  field.setAttribute("aria-invalid", "true");
  field.focus();
}

function clearValidation() {
  const fields = gradeForm.querySelectorAll("input");

  fields.forEach(function (field) {
    field.removeAttribute("aria-invalid");
  });

  formError.textContent = "";
  formError.hidden = true;
}

function setResultText(elementId, value) {
  document.getElementById(elementId).textContent = value;
}

gradeForm.addEventListener("submit", function (event) {
  event.preventDefault();
  clearValidation();

  const student = {
    fullName: document.getElementById("full-name").value.trim(),
    studentId: document.getElementById("student-id").value.trim(),
    department: document.getElementById("department").value.trim(),
    classSection: document.getElementById("class-section").value.trim()
  };

  const studentFields = [
    { value: student.fullName, id: "full-name", label: "Student Full Name" },
    { value: student.studentId, id: "student-id", label: "Student ID" },
    { value: student.department, id: "department", label: "Department" },
    { value: student.classSection, id: "class-section", label: "Class / Section" }
  ];

  for (const studentField of studentFields) {
    if (!studentField.value) {
      showError(studentField.label + " is required.", document.getElementById(studentField.id));
      return;
    }
  }

  const scores = [];

  for (const subject of subjectFields) {
    const field = document.getElementById(subject.id);
    const rawScore = field.value.trim();
    const score = Number(rawScore);

    if (rawScore === "" || !Number.isFinite(score)) {
      showError(subject.name + " score is required and must be a number.", field);
      return;
    }

    if (score < 0 || score > 100) {
      showError(subject.name + " score must be between 0 and 100.", field);
      return;
    }

    scores.push({ name: subject.name, score: score });
  }

  // Add all five scores, then divide by the number of subjects for the average.
  const total = scores.reduce(function (sum, subject) {
    return sum + subject.score;
  }, 0);
  const average = total / scores.length;
  const result = getGrade(average);
  const passed = average >= 50;

  setResultText("result-name", student.fullName);
  setResultText("result-id", student.studentId);
  setResultText("result-department", student.department);
  setResultText("result-class", student.classSection);
  setResultText("result-total", total.toFixed(2));
  setResultText("result-average", average.toFixed(2));
  setResultText("result-grade", result.grade);
  setResultText("result-remark", result.remark);

  const statusBadge = document.getElementById("result-status");
  statusBadge.textContent = passed ? "Pass" : "Fail";
  statusBadge.classList.toggle("fail", !passed);

  const subjectRows = document.getElementById("result-subjects");
  subjectRows.replaceChildren();

  scores.forEach(function (subject) {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    const scoreCell = document.createElement("td");
    const gradeCell = document.createElement("td");
    const subjectResult = getGrade(subject.score);
    const gradeBadge = document.createElement("span");

    nameCell.textContent = subject.name;
    scoreCell.textContent = subject.score.toString();
    gradeBadge.className = "grade-badge grade-" + subjectResult.grade.toLowerCase().replace("+", "-plus");
    gradeBadge.textContent = subjectResult.grade;
    gradeCell.append(gradeBadge);
    row.append(nameCell, scoreCell, gradeCell);
    subjectRows.append(row);
  });

  resultCard.hidden = false;
  resultCard.scrollIntoView({ behavior: "smooth", block: "start" });
});

gradeForm.addEventListener("reset", function () {
  clearValidation();
  resultCard.hidden = true;
  document.getElementById("result-subjects").replaceChildren();
});
