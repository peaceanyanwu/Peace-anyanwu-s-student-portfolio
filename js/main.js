/* ============================================================
   STUDENT PORTFOLIO — MAIN JAVASCRIPT
   Features: Navigation, Typewriter, Task Manager, Form Validation,
             Skill Bars, Intersection Observers, Dark Mode
   ============================================================ */

'use strict';

// ── State ────────────────────────────────────────────────────
const state = {
  tasks: JSON.parse(localStorage.getItem('portfolio_tasks_peace') || 'null') || getDefaultTasks(),
  currentPage: 'home',
  taskFilter: 'all',
  taskSearch: '',
  editingTaskId: null,
};

function getDefaultTasks() {
  return [
    { id: 't1', title: 'Complete Web Development Assignment', course: 'CSC 301', dueDate: getFutureDate(2), priority: 'high',   completed: false, createdAt: Date.now() },
    { id: 't2', title: 'Read Database Systems Chapter 5',    course: 'CSC 310', dueDate: getFutureDate(5), priority: 'medium', completed: false, createdAt: Date.now() },
    { id: 't3', title: 'Submit Data Structures Lab Report',  course: 'CSC 205', dueDate: getFutureDate(-1),priority: 'high',   completed: false, createdAt: Date.now() },
    { id: 't4', title: 'Group Project Presentation Slides',  course: 'CSC 400', dueDate: getFutureDate(7), priority: 'medium', completed: false, createdAt: Date.now() },
    { id: 't5', title: 'Watch Algorithm Analysis Lecture',   course: 'CSC 205', dueDate: getFutureDate(3), priority: 'low',    completed: true,  createdAt: Date.now() },
  ];
}

function getFutureDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function saveTasks() {
  localStorage.setItem('portfolio_tasks_peace', JSON.stringify(state.tasks));
}

function generateId() {
  return 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// ── Navigation ───────────────────────────────────────────────
function initNavigation() {
  const navbar   = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const navItems  = document.querySelectorAll('.nav-link[data-page]');

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // Hamburger
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Page routing
  navItems.forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const page = link.dataset.page;
      navigateTo(page);
      if (navLinks.classList.contains('open')) {
        hamburger.classList.remove('open');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  });

  // Also handle CTA / footer links
  document.addEventListener('click', e => {
    const target = e.target.closest('[data-nav]');
    if (target) {
      e.preventDefault();
      navigateTo(target.dataset.nav);
    }
  });
}

function navigateTo(pageId) {
  const pages   = document.querySelectorAll('.page');
  const navItems = document.querySelectorAll('.nav-link[data-page]');

  pages.forEach(p => p.classList.remove('active'));
  navItems.forEach(n => n.classList.remove('active'));

  const targetPage = document.getElementById(`page-${pageId}`);
  const targetNav  = document.querySelector(`.nav-link[data-page="${pageId}"]`);

  if (targetPage) {
    targetPage.classList.add('active');
    state.currentPage = pageId;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => initPageAnimations(), 100);

    if (pageId === 'planner') renderPlanner();
  }
  if (targetNav) targetNav.classList.add('active');
}

// ── Typewriter ───────────────────────────────────────────────
function initTypewriter() {
  const el = document.getElementById('typewriter');
  if (!el) return;

  const roles = [
    'Data Science Student',
    'Aspiring Data Analyst',
    'Problem Solver',
    'Python Enthusiast',
    'Tech for Africa',
  ];
  let roleIndex = 0, charIndex = 0, deleting = false;

  function type() {
    const current = roles[roleIndex];
    if (deleting) {
      el.textContent = current.slice(0, --charIndex);
      if (charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        setTimeout(type, 500);
        return;
      }
      setTimeout(type, 50);
    } else {
      el.textContent = current.slice(0, ++charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(type, 2000);
        return;
      }
      setTimeout(type, 85);
    }
  }
  type();
}

// ── Skill Bars ───────────────────────────────────────────────
function initSkillBars() {
  const bars = document.querySelectorAll('.skill-fill[data-width]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.width = e.target.dataset.width + '%';
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(b => observer.observe(b));
}

// ── Intersection Observer for Reveals ────────────────────────
function initRevealObserver() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function initPageAnimations() {
  initRevealObserver();
  initSkillBars();
}

// ── Counter Animation ─────────────────────────────────────────
function animateCounters() {
  document.querySelectorAll('.count-up').forEach(el => {
    const target = parseInt(el.dataset.target);
    let current = 0;
    const step = Math.ceil(target / 40);
    const tick = () => {
      current = Math.min(current + step, target);
      el.textContent = current;
      if (current < target) requestAnimationFrame(tick);
    };
    tick();
  });
}

// ── PLANNER ──────────────────────────────────────────────────
function renderPlanner() {
  renderTaskSummary();
  renderTaskList();
}

function renderTaskSummary() {
  const total     = state.tasks.length;
  const completed = state.tasks.filter(t => t.completed).length;
  const pending   = total - completed;
  const overdue   = state.tasks.filter(t => !t.completed && new Date(t.dueDate) < new Date()).length;

  setText('summary-total',     total);
  setText('summary-completed', completed);
  setText('summary-pending',   pending);
  setText('summary-overdue',   overdue);

  // Progress bar
  const pct = total ? Math.round((completed / total) * 100) : 0;
  const bar = document.getElementById('progress-fill');
  const pctLabel = document.getElementById('progress-pct');
  if (bar) bar.style.width = pct + '%';
  if (pctLabel) pctLabel.textContent = pct + '%';
}

function renderTaskList() {
  const list = document.getElementById('taskList');
  if (!list) return;

  let tasks = [...state.tasks];

  // Filter
  if (state.taskFilter === 'pending')   tasks = tasks.filter(t => !t.completed);
  if (state.taskFilter === 'completed') tasks = tasks.filter(t => t.completed);
  if (state.taskFilter === 'high')      tasks = tasks.filter(t => t.priority === 'high');

  // Search
  if (state.taskSearch) {
    const q = state.taskSearch.toLowerCase();
    tasks = tasks.filter(t =>
      t.title.toLowerCase().includes(q) ||
      (t.course || '').toLowerCase().includes(q)
    );
  }

  // Sort: pending first, then by due date
  tasks.sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return new Date(a.dueDate) - new Date(b.dueDate);
  });

  if (tasks.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">•</div>
        <h3>${state.taskSearch ? 'No tasks match your search' : 'No tasks here'}</h3>
        <p style="color:var(--gray-500);font-size:.85rem">${state.taskSearch ? 'Try a different search term.' : 'Add a new task using the form.'}</p>
      </div>`;
    return;
  }

  list.innerHTML = tasks.map(task => renderTaskItem(task)).join('');

  // Bind events
  list.querySelectorAll('.task-check').forEach(btn => {
    btn.addEventListener('click', () => toggleTask(btn.dataset.id));
  });
  list.querySelectorAll('.task-action-btn.delete').forEach(btn => {
    btn.addEventListener('click', () => deleteTask(btn.dataset.id));
  });
  list.querySelectorAll('.task-action-btn.edit').forEach(btn => {
    btn.addEventListener('click', () => startEditTask(btn.dataset.id));
  });
}

function renderTaskItem(task) {
  const today = new Date(); today.setHours(0,0,0,0);
  const due   = new Date(task.dueDate);
  const diff  = Math.ceil((due - today) / 86400000);
  let dueClass = 'ok', dueText = '';

  if (task.completed) {
    dueText = 'Completed';
  } else if (diff < 0) {
    dueClass = 'overdue'; dueText = `Overdue by ${Math.abs(diff)}d`;
  } else if (diff === 0) {
    dueClass = 'upcoming'; dueText = 'Due today!';
  } else if (diff <= 3) {
    dueClass = 'upcoming'; dueText = `Due in ${diff}d`;
  } else {
    dueText = `Due ${task.dueDate}`;
  }

  return `
    <div class="task-item priority-${task.priority} ${task.completed ? 'completed' : ''}" id="task-${task.id}">
      <div class="priority-dot"></div>
      <div class="task-check" data-id="${task.id}" title="Toggle complete">${task.completed ? '✓' : ''}</div>
      <div class="task-body">
        <div class="task-title">${escapeHtml(task.title)}</div>
        <div class="task-meta">
          ${task.course ? `<span class="task-course">${escapeHtml(task.course)}</span>` : ''}
          <span class="task-due ${dueClass}">${dueText}</span>
          <span class="tag tag-${task.priority === 'high' ? 'amber' : task.priority === 'medium' ? 'teal' : 'white'}" style="font-size:.68rem">${task.priority}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="task-action-btn edit" data-id="${task.id}" title="Edit">Edit</button>
        <button class="task-action-btn delete" data-id="${task.id}" title="Delete">Delete</button>
      </div>
    </div>`;
}

function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderPlanner();
    showToast(task.completed ? 'Task completed' : 'Task reopened');
  }
}

function deleteTask(id) {
  const taskEl = document.getElementById(`task-${id}`);
  if (taskEl) {
    taskEl.style.transition = 'all 0.25s ease';
    taskEl.style.opacity = '0';
    taskEl.style.transform = 'translateX(20px)';
    setTimeout(() => {
      state.tasks = state.tasks.filter(t => t.id !== id);
      saveTasks();
      renderPlanner();
      showToast('Task deleted');
    }, 250);
  }
}

function startEditTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (!task) return;
  state.editingTaskId = id;
  setValue('taskTitle',    task.title);
  setValue('taskCourse',   task.course || '');
  setValue('taskDueDate',  task.dueDate);
  setValue('taskPriority', task.priority);

  const btn = document.getElementById('addTaskBtn');
  if (btn) btn.textContent = '💾 Update Task';

  document.getElementById('taskTitle')?.focus();
  document.getElementById('cancelEditBtn')?.classList.remove('hidden');
  showToast('✏️ Editing task…');
}

function cancelEdit() {
  state.editingTaskId = null;
  resetTaskForm();
  const btn = document.getElementById('addTaskBtn');
  if (btn) btn.textContent = '+ Add Task';
  document.getElementById('cancelEditBtn')?.classList.add('hidden');
}

function resetTaskForm() {
  ['taskTitle','taskCourse','taskDueDate'].forEach(id => setValue(id, ''));
  setValue('taskPriority', 'medium');
}

function initPlannerForm() {
  const form = document.getElementById('taskForm');
  if (!form) return;

  // Default due date = tomorrow
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  const dueDateInput = document.getElementById('taskDueDate');
  if (dueDateInput) {
    dueDateInput.min = new Date().toISOString().split('T')[0];
    dueDateInput.value = tomorrow.toISOString().split('T')[0];
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const title    = getValue('taskTitle').trim();
    const course   = getValue('taskCourse').trim();
    const dueDate  = getValue('taskDueDate');
    const priority = getValue('taskPriority');

    if (!title) {
      showToast('⚠️ Please enter a task title', 'warn');
      document.getElementById('taskTitle')?.focus();
      return;
    }
    if (!dueDate) {
      showToast('⚠️ Please select a due date', 'warn');
      return;
    }

    if (state.editingTaskId) {
      const task = state.tasks.find(t => t.id === state.editingTaskId);
      if (task) { task.title = title; task.course = course; task.dueDate = dueDate; task.priority = priority; }
      state.editingTaskId = null;
      showToast('✅ Task updated!');
    } else {
      state.tasks.unshift({ id: generateId(), title, course, dueDate, priority, completed: false, createdAt: Date.now() });
      showToast('✅ Task added!');
    }

    saveTasks();
    renderPlanner();
    resetTaskForm();
    const btn = document.getElementById('addTaskBtn');
    if (btn) btn.textContent = '+ Add Task';
    document.getElementById('cancelEditBtn')?.classList.add('hidden');

    // Reset due date to tomorrow
    if (dueDateInput) dueDateInput.value = tomorrow.toISOString().split('T')[0];
  });

  document.getElementById('cancelEditBtn')?.addEventListener('click', cancelEdit);

  // Filters
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.taskFilter = btn.dataset.filter;
      renderTaskList();
    });
  });

  // Search
  document.getElementById('taskSearch')?.addEventListener('input', e => {
    state.taskSearch = e.target.value;
    renderTaskList();
  });

  // Clear all completed
  document.getElementById('clearCompletedBtn')?.addEventListener('click', () => {
    const count = state.tasks.filter(t => t.completed).length;
    if (!count) { showToast('No completed tasks to clear', 'warn'); return; }
    if (confirm(`Remove ${count} completed task${count > 1 ? 's' : ''}?`)) {
      state.tasks = state.tasks.filter(t => !t.completed);
      saveTasks();
      renderPlanner();
      showToast(`🗑️ Cleared ${count} completed task${count > 1 ? 's' : ''}`);
    }
  });
}

// ── Contact Form Validation ───────────────────────────────────
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  const fields = {
    contactName:    { label: 'Name',         validate: v => v.trim().length >= 2 ? '' : 'Please enter your full name (min 2 characters).' },
    contactEmail:   { label: 'Email',        validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.' },
    contactPhone:   { label: 'Phone',        validate: v => /^\+?[\d\s\-()]{7,15}$/.test(v.trim()) ? '' : 'Phone must contain digits only (7-15 digits).' },
    contactMessage: { label: 'Message',      validate: v => v.trim().length >= 10 ? '' : 'Please enter a message (min 10 characters).' },
  };

  function showError(id, msg) {
    const input = document.getElementById(id);
    const errEl = document.getElementById(id + 'Error');
    if (input) input.classList.toggle('error', !!msg);
    if (errEl) { errEl.textContent = msg; errEl.classList.toggle('visible', !!msg); }
  }

  function validateField(id) {
    const field = fields[id];
    if (!field) return true;
    const val = getValue(id);
    const err = field.validate(val);
    showError(id, err);
    return !err;
  }

  // Live validation on blur
  Object.keys(fields).forEach(id => {
    const input = document.getElementById(id);
    input?.addEventListener('blur', () => validateField(id));
    input?.addEventListener('input', () => {
      if (input.classList.contains('error')) validateField(id);
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const allValid = Object.keys(fields).map(validateField).every(Boolean);
    if (!allValid) {
      showToast('⚠️ Please fix the errors above', 'warn');
      return;
    }

    // Simulate submission
    const btn = form.querySelector('button[type=submit]');
    if (btn) { btn.textContent = '⏳ Sending…'; btn.disabled = true; }

    setTimeout(() => {
      form.reset();
      Object.keys(fields).forEach(id => showError(id, ''));
      const banner = document.getElementById('successBanner');
      if (banner) banner.classList.add('show');
      if (btn) { btn.textContent = '📨 Send Message'; btn.disabled = false; }
      showToast('✅ Message sent successfully!');
      setTimeout(() => banner?.classList.remove('show'), 5000);
    }, 1200);
  });
}

// ── Toast Notifications ───────────────────────────────────────
function showToast(msg, type = 'success') {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.style.cssText = `
      position:fixed;bottom:2rem;right:2rem;z-index:9999;
      background:var(--navy-mid);color:var(--white);
      padding:.85rem 1.4rem;border-radius:var(--radius-md);
      font-size:.88rem;font-weight:500;
      box-shadow:var(--shadow-lg);border:1px solid rgba(255,255,255,.1);
      transition:all .3s ease;opacity:0;transform:translateY(10px);
      max-width:320px;line-height:1.4;
    `;
    document.body.appendChild(toast);
  }
  if (type === 'warn') toast.style.borderColor = 'rgba(245,158,11,.4)';
  else toast.style.borderColor = 'rgba(0,201,167,.4)';

  toast.textContent = msg;
  toast.style.opacity = '1';
  toast.style.transform = 'translateY(0)';

  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
  }, 3500);
}

// ── Utilities ────────────────────────────────────────────────
function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}
function getValue(id) {
  const el = document.getElementById(id);
  return el ? el.value : '';
}
function setValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}
function escapeHtml(s) {
  const d = document.createElement('div');
  d.textContent = s;
  return d.innerHTML;
}

// ── Project Filter ────────────────────────────────────────────
function initProjectFilter() {
  document.querySelectorAll('.proj-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.proj-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.cat;
      document.querySelectorAll('.project-card[data-cat]').forEach(card => {
        const show = cat === 'all' || card.dataset.cat === cat;
        card.style.display = show ? '' : 'none';
        if (show) card.style.animation = 'fadeInUp .4s ease';
      });
    });
  });
}

// ── Init ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initTypewriter();
  initSkillBars();
  initRevealObserver();
  initPlannerForm();
  initContactForm();
  initProjectFilter();
  animateCounters();

  // Activate home page
  navigateTo('home');

  // Smooth counter for hero stats on scroll
  const heroObserver = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) animateCounters(); });
  }, { threshold: 0.5 });
  document.querySelectorAll('.hero-stats').forEach(el => heroObserver.observe(el));
});
