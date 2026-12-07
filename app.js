const courses = [
  {
    id: "entrepreneurship",
    title: "Entrepreneurship & Small Business Foundations",
    category: "Entrepreneurship",
    lessons: ["From idea to opportunity", "Know your customer", "Build a business model", "Plan your launch", "Manage risk and growth", "Pitch your business plan"],
    duration: "4.5 hours",
    description: "Turn a promising idea into a practical plan—and learn what it takes to bring it to life.",
    color: "mint",
    icon: "↗",
  },
  {
    id: "finance",
    title: "Finance for Small Business",
    category: "Finance",
    lessons: ["Read the numbers", "Cash flow essentials", "Budget with confidence", "Pricing for sustainability", "Funding your business"],
    duration: "3.5 hours",
    description: "Understand the financial decisions that help a small business stay healthy and grow sustainably.",
    color: "butter",
    icon: "$",
  },
  {
    id: "marketing",
    title: "Marketing & Customer Discovery",
    category: "Marketing",
    lessons: ["Discover your market", "Define your audience", "Shape your brand", "Choose your channels", "Measure what matters"],
    duration: "3 hours",
    description: "Find the people your business serves and build thoughtful ways to reach and keep them.",
    color: "peach",
    icon: "◎",
  },
  {
    id: "operations",
    title: "People, Operations & Leadership",
    category: "Operations",
    lessons: ["Design everyday operations", "Lead a small team", "Build a healthy culture", "Serve customers well"],
    duration: "3 hours",
    description: "Create reliable ways of working, support your people, and lead with purpose.",
    color: "lavender",
    icon: "✳",
  },
];

const storageKey = "smallBizAcademyProgress";
const defaultProgress = { entrepreneurship: 2, finance: 1 };
let progress = loadProgress();
let activeCourseId = null;

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return { ...defaultProgress };
    return Object.fromEntries(courses.map((course) => {
      const value = Number(saved[course.id]);
      return [course.id, Number.isInteger(value) ? Math.min(course.lessons.length, Math.max(0, value)) : 0];
    }));
  } catch {
    return { ...defaultProgress };
  }
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    // Keep progress usable for this visit when browser storage is unavailable.
  }
}

function progressFor(course) {
  const completed = progress[course.id] || 0;
  return Math.round((completed / course.lessons.length) * 100);
}

function renderCourses() {
  const search = document.querySelector("#course-search").value.trim().toLowerCase();
  const category = document.querySelector("#course-category").value;
  const visibleCourses = courses.filter((course) => {
    const matchesSearch = `${course.title} ${course.category} ${course.description}`.toLowerCase().includes(search);
    return matchesSearch && (category === "all" || course.category === category);
  });

  document.querySelector("#course-grid").innerHTML = visibleCourses.map((course) => {
    const completed = progress[course.id] || 0;
    const percent = progressFor(course);
    return `
      <article class="course-card">
        <div class="course-art ${course.color}"><span class="course-art-icon" aria-hidden="true">${course.icon}</span><span class="art-caption">${course.category}</span></div>
        <div class="course-card-content">
          <div class="course-meta"><span>${course.category}</span><span>·</span><span>${course.duration}</span></div>
          <h3>${course.title}</h3>
          <p>${course.description}</p>
          <div class="course-card-progress">
            <div class="progress-label"><span>${percent}% complete</span><span>${completed}/${course.lessons.length} lessons</span></div>
            <div class="progress-track"><span style="width: ${percent}%"></span></div>
          </div>
          <button class="course-link" type="button" data-open-course="${course.id}">${completed ? "Continue learning" : "Explore course"} <span aria-hidden="true">→</span></button>
        </div>
      </article>`;
  }).join("");
  document.querySelector("#empty-state").hidden = visibleCourses.length !== 0;
  document.querySelectorAll("[data-open-course]").forEach((button) => {
    button.addEventListener("click", () => openCourse(button.dataset.openCourse));
  });
}

function renderDashboard() {
  const started = courses.filter((course) => (progress[course.id] || 0) > 0).length;
  const completedLessons = Object.values(progress).reduce((total, count) => total + count, 0);
  document.querySelector("#active-course-count").textContent = started;
  document.querySelector("#completed-lesson-count").textContent = completedLessons;

  const featured = courses[0];
  const completed = progress[featured.id] || 0;
  const percent = progressFor(featured);
  document.querySelector("#featured-progress-label").textContent = `${percent}% complete`;
  document.querySelector("#featured-lesson-label").textContent = `${completed} of ${featured.lessons.length} lessons`;
  document.querySelector("#featured-progress-bar").style.width = `${percent}%`;
  renderCourses();
}

const today = new Date();
const dateElement = document.querySelector("#today-date");
dateElement.dateTime = today.toISOString().slice(0, 10);
dateElement.textContent = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
}).format(today);
document.querySelector("#copyright-year").textContent = today.getFullYear();

function openCourse(courseId) {
  const course = courses.find((item) => item.id === courseId);
  if (!course) return;
  activeCourseId = course.id;
  const dialog = document.querySelector("#course-dialog");
  document.querySelector("#dialog-category").textContent = `${course.category} · ${course.duration}`;
  document.querySelector("#dialog-title").textContent = course.title;
  document.querySelector("#dialog-description").textContent = course.description;
  renderDialogProgress(course);
  dialog.showModal();
}

function renderDialogProgress(course) {
  const completed = progress[course.id] || 0;
  const percent = progressFor(course);
  document.querySelector("#dialog-progress-label").textContent = `${percent}% complete`;
  document.querySelector("#dialog-lesson-label").textContent = `${completed} of ${course.lessons.length} lessons`;
  document.querySelector("#dialog-progress-bar").style.width = `${percent}%`;
  document.querySelector("#module-list").innerHTML = course.lessons.map((lesson, index) => `
    <li class="${index < completed ? "module-complete" : ""}">
      <span class="module-status" aria-hidden="true">${index < completed ? "✓" : String(index + 1).padStart(2, "0")}</span>
      <span>${lesson}</span>${index < completed ? '<span class="module-done">DONE</span>' : ""}
    </li>`).join("");
  const isComplete = completed === course.lessons.length;
  document.querySelector("#complete-lesson").hidden = isComplete;
  document.querySelector("#course-complete-message").hidden = !isComplete;
}

document.querySelector("#course-search").addEventListener("input", renderCourses);
document.querySelector("#course-category").addEventListener("change", renderCourses);
document.querySelector("#complete-lesson").addEventListener("click", () => {
  const course = courses.find((item) => item.id === activeCourseId);
  if (!course || progress[course.id] >= course.lessons.length) return;
  progress[course.id] = (progress[course.id] || 0) + 1;
  saveProgress();
  renderDashboard();
  renderDialogProgress(course);
});
document.querySelector(".dialog-close").addEventListener("click", () => document.querySelector("#course-dialog").close());
document.querySelector("#course-dialog").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) event.currentTarget.close();
});

renderDashboard();
