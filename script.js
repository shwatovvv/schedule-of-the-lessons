const themeBtn = document.getElementById("theme");

const savedTheme = localStorage.getItem("theme");
const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
const currentTheme = savedTheme || (systemPrefersDark ? "dark" : "light");

document.documentElement.setAttribute("data-theme", currentTheme);

themeBtn.addEventListener("click", () => {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const newTheme = isDark ? "light" : "dark";

  document.documentElement.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
});

const themeIcon = document.getElementById("button");

let isDark = false;

themeBtn.addEventListener("click", () => {
  isDark = !isDark;

  if (isDark) {                       // перевіряю тему юху
    themeIcon.src = "./pics/light.png";
    document.body.classList.add("dark-theme");
  } else {
    themeIcon.src = "./pics/dark.png";
    document.body.classList.remove("dark-theme");
  }
});


const SEMESTER_START = new Date(2026, 8, 1);

// сьогоднішня дата
function getDateInfo() {
  const now = new Date();

  // датааааааааааааааааааааааа
  const day = String(now.getDate()).padStart(2, "0");
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const year = now.getFullYear();
  const formattedDate = `${day}.${month}.${year}`;

  // дістаю день
  const dayOfWeek = String(now.getDay());

  const diffMs = now - SEMESTER_START;
  const diffWeeks = Math.floor(diffMs / (1000 * 60 * 60 * 24 * 7));
  const weekNumber = diffWeeks + 1;
  const parity = weekNumber % 2 === 0 ? "even" : "odd";

  return { formattedDate, dayOfWeek, weekNumber, parity };
}

async function loadSchedule() {
  const { formattedDate, dayOfWeek, weekNumber, parity } = getDateInfo();

  //право там де дати
  document.getElementById("current-date").textContent = formattedDate;
  document.getElementById("week-number").textContent = `${weekNumber} (${parity === "even" ? "парний" : "непарний"})`;

  const container = document.getElementById("lessons-container");

  try {
    const response = await fetch("schedule.json");
    const data = await response.json();

    const bells = data.bells;
    const rawLessons = data.days[dayOfWeek] || [];

    // фільтрррррррррррррррррррррррррр
    const todayLessons = rawLessons.filter(
      (lesson) => lesson.week === "all" || lesson.week === parity
    );

    if (todayLessons.length === 0) {
      container.innerHTML = `<div class="lesson-row empty">Сьогодні пар немає 🎉</div>`;
      return;
    }

    // заганяю куда треба япі
    container.innerHTML = todayLessons
      .map((lesson) => {
        const timeInfo = bells[lesson.num];
        const timeString = timeInfo ? `${timeInfo.start}–${timeInfo.end}` : "—";

        return `
          <div class="lesson-row">
            <span class="col-num">${lesson.num}</span>
            <span class="col-name">${lesson.name}</span>
            <span class="col-time">${timeString}</span>
            <span class="col-room">${lesson.room}</span>
          </div>
        `;
      })
      .join("");
  } catch (error) {                                       // яневміюкодити вдруг помилка
    console.error("Помилка завантаження розкладу:", error);
    container.innerHTML = `<div class="lesson-row empty">Не вдалося завантажити розклад</div>`;
  }
}

loadSchedule();