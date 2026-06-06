const STORAGE_KEY = 'habitTrackerData';

let habits = [];
let selectedDate = new Date();

function getTodayKey() {
  return formatDateKey(new Date());
}

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDisplayDate(date) {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      habits = JSON.parse(raw);
    } catch {
      habits = [];
    }
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
}

function getDateKey() {
  return formatDateKey(selectedDate);
}

function isToday() {
  return getDateKey() === getTodayKey();
}

function calculateStreak(habit) {
  const dates = Object.keys(habit.dates).sort().reverse();
  let streak = 0;
  const today = new Date();
  let checkDate = new Date(today);

  if (!isToday() && !habit.dates[getDateKey()]) {
    return 0;
  }

  const checkKey = getDateKey();
  if (!isToday() && habit.dates[checkKey]) {
    checkDate = new Date(selectedDate);
  }

  while (true) {
    const key = formatDateKey(checkDate);
    if (habit.dates[key]) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

function render() {
  const list = document.getElementById('habitList');
  const dateEl = document.getElementById('currentDate');
  dateEl.textContent = formatDisplayDate(selectedDate);

  if (habits.length === 0) {
    list.innerHTML = '<p class="empty-state">No habits yet. Add one above to get started!</p>';
    return;
  }

  list.innerHTML = '';
  const dateKey = getDateKey();
  const today = isToday();

  habits.forEach((habit, index) => {
    const item = document.createElement('div');
    item.className = 'habit-item';

    const checked = habit.dates[dateKey] || false;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'habit-check';
    checkbox.checked = checked;
    checkbox.setAttribute('aria-label', `Mark "${habit.name}" as ${checked ? 'incomplete' : 'complete'}`);
    if (!today) {
      checkbox.disabled = true;
    }
    checkbox.addEventListener('change', () => {
      if (checked) {
        delete habit.dates[dateKey];
      } else {
        habit.dates[dateKey] = true;
      }
      saveData();
      render();
    });

    const nameSpan = document.createElement('span');
    nameSpan.className = 'habit-name';
    nameSpan.textContent = habit.name;

    const streak = calculateStreak(habit);
    const streakSpan = document.createElement('span');
    streakSpan.className = `habit-streak${streak > 0 ? ' active' : ''}`;
    streakSpan.textContent = `${streak} day${streak !== 1 ? 's' : ''}`;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'habit-delete';
    deleteBtn.textContent = '✕';
    deleteBtn.setAttribute('aria-label', `Delete "${habit.name}"`);
    deleteBtn.addEventListener('click', () => {
      habits.splice(index, 1);
      saveData();
      render();
    });

    item.appendChild(checkbox);
    item.appendChild(nameSpan);
    item.appendChild(streakSpan);
    item.appendChild(deleteBtn);
    list.appendChild(item);
  });
}

function addHabit(name) {
  habits.push({
    name: name.trim(),
    dates: {}
  });
  saveData();
  render();
}

document.getElementById('addForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('habitInput');
  const name = input.value.trim();
  if (name) {
    addHabit(name);
    input.value = '';
  }
});

document.getElementById('prevDay').addEventListener('click', () => {
  selectedDate.setDate(selectedDate.getDate() - 1);
  render();
});

document.getElementById('nextDay').addEventListener('click', () => {
  selectedDate.setDate(selectedDate.getDate() + 1);
  render();
});

document.getElementById('resetToday').addEventListener('click', () => {
  const dateKey = getDateKey();
  let changed = false;
  habits.forEach(habit => {
    if (habit.dates[dateKey]) {
      delete habit.dates[dateKey];
      changed = true;
    }
  });
  if (changed) {
    saveData();
    render();
  }
});

document.getElementById('resetAll').addEventListener('click', () => {
  if (confirm('This will delete ALL habit data. Are you sure?')) {
    habits = [];
    saveData();
    render();
  }
});

loadData();
render();
