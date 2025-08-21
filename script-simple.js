// Simple PG Admission Enquiry Form - No Database Operations

const coursesList = [
  'MBA', 'MCA', 'M.E. CSE', 'M.E. ECE', 'M.E. Mechanical', 'M.Tech AI', 'M.Tech Data Science'
];

const state = {
  preferences: [] // array of course names in selected order
};

function $(sel) { return document.querySelector(sel); }
function $all(sel) { return Array.from(document.querySelectorAll(sel)); }

function renderCourses() {
  const wrap = $('#courses');
  if (!wrap) return; // Section removed
  wrap.innerHTML = '';
  coursesList.forEach(name => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.setAttribute('data-course', name);
    chip.innerHTML = `<span class="label">${name}</span>`;
    chip.addEventListener('click', () => togglePreference(name, chip));
    wrap.appendChild(chip);
  });
  renderPreferences();
}

function togglePreference(name, chipEl) {
  const idx = state.preferences.indexOf(name);
  if (idx === -1) {
    state.preferences.push(name);
    chipEl.classList.add('active');
  } else {
    state.preferences.splice(idx, 1);
    chipEl.classList.remove('active');
  }
  updateChipOrders();
  renderPreferences();
  $('#coursePreferences').value = JSON.stringify(state.preferences);
}

function updateChipOrders() {
  $all('.chip').forEach(chip => {
    const name = chip.getAttribute('data-course');
    const order = state.preferences.indexOf(name);
    const existing = chip.querySelector('.order');
    if (order !== -1) {
      if (!existing) {
        const b = document.createElement('span');
        b.className = 'order';
        chip.appendChild(b);
      }
      chip.querySelector('.order').textContent = order + 1;
      chip.classList.add('active');
    } else {
      if (existing) existing.remove();
      chip.classList.remove('active');
    }
  });
}

function renderPreferences() {
  const box = $('#preferences');
  if (!box) return; // Section removed
  box.innerHTML = '';
  state.preferences.forEach((name, i) => {
    const item = document.createElement('div');
    item.className = 'pref-item';
    item.innerHTML = `
      <span class="pref-order">${i + 1}</span>
      <span class="pref-name">${name}</span>
      <span style="margin-left:auto"></span>
      <button type="button" class="btn btn-ghost" data-remove="${name}">Remove</button>
    `;
    item.querySelector('[data-remove]').addEventListener('click', () => removePreference(name));
    box.appendChild(item);
  });
}

function removePreference(name) {
  const idx = state.preferences.indexOf(name);
  if (idx !== -1) {
    state.preferences.splice(idx, 1);
    updateChipOrders();
    renderPreferences();
    $('#coursePreferences').value = JSON.stringify(state.preferences);
  }
}

function setYear() {
  const y = new Date().getFullYear();
  $('#year').textContent = y;
}

function validate(form) {
  let valid = true;
  const req = [
    ['#studentName', v => v.trim().length > 0],
    ['#email', v => /.+@.+\..+/.test(v)],
    ['#mobile', v => /^\d{10}$/.test(v)],
  ];

  req.forEach(([sel, fn]) => {
    const input = document.querySelector(sel);
    if (!input) return; // Field not present; skip
    const field = input.closest('.field');
    const ok = fn(input.value || '');
    if (field) field.classList.toggle('invalid', !ok);
    if (!ok) valid = false;
  });

  // Validate UG CGPA field if it has a value
  const ugCgpaInput = document.querySelector('#ugCgpa');
  if (ugCgpaInput && ugCgpaInput.value.trim()) {
    const cgpaValue = parseFloat(ugCgpaInput.value);
    const cgpaField = ugCgpaInput.closest('.field');
    const isCgpaValid = !isNaN(cgpaValue) && cgpaValue >= 0 && cgpaValue <= 10;
    
    if (cgpaField) {
      cgpaField.classList.toggle('invalid', !isCgpaValid);
    }
    
    if (!isCgpaValid) {
      valid = false;
    }
  }

  // Optional: if father/mother/guardian mobile filled, enforce 10 digits
  const fmob = document.querySelector('#fatherMobile');
  if (fmob && fmob.value.trim().length > 0) {
    const ok = /^\d{10}$/.test(fmob.value.trim());
    fmob.closest('.field').classList.toggle('invalid', !ok);
    if (!ok) valid = false;
  }
  const mmob = document.querySelector('#motherMobile');
  if (mmob && mmob.value.trim().length > 0) {
    const ok = /^\d{10}$/.test(mmob.value.trim());
    mmob.closest('.field').classList.toggle('invalid', !ok);
    if (!ok) valid = false;
  }
  const gmob = $('#guardianMobile');
  if (gmob && gmob.value.trim().length > 0) {
    const ok = /^\d{10}$/.test(gmob.value.trim());
    gmob.closest('.field').classList.toggle('invalid', !ok);
    if (!ok) valid = false;
  }

  return valid;
}

function generateToken() {
  return Math.random().toString(36).substr(2, 9).toUpperCase();
}

function generateTokenNumber() {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(1000 + Math.random() * 9000); // 4-digit random number
  return `TKN-${year}${month}${day}-${random}`;
}

function formatDate(d) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return { dd, mm, yyyy, dash: `${dd}-${mm}-${yyyy}`, slash: `${dd}/${mm}/${yyyy}` };
}

function setTopMeta() {
  const now = new Date();
  const f = formatDate(now);
  const tokenEl = document.getElementById('tokenMeta');
  const dateEl = document.getElementById('dateMeta');
  if (dateEl) dateEl.value = f.dash; // e.g., 19-08-2025
  if (tokenEl) tokenEl.value = `${f.slash}/01`; // e.g., 19/08/2025/01
}

function setupPgUgDependency() {
  const pg = $('#pgCourse');
  const ug = $('#ugCourse');
  const ugField = ug ? ug.closest('.field') : null;
  if (!pg || !ug || !ugField) return;

  const ugOptionsByPg = {
    'MBA': ['BBA', 'B.COM', 'BCA', 'B.E/B.TECH', 'BSC', 'OTHERS'],
    'MCA': ['BCA', 'B.E (COMPUTER SCIENCE)', 'BSC/B.COM/B.A (WITH MATHS IN 12TH OR DEGREE)']
  };

  const setSelectOptions = (select, options) => {
    // Preserve first placeholder option; rebuild the rest
    const placeholder = select.querySelector('option[value=""]');
    select.innerHTML = '';
    if (placeholder) {
      select.appendChild(placeholder);
    } else {
      const ph = document.createElement('option');
      ph.value = '';
      ph.textContent = 'Select';
      select.appendChild(ph);
    }
    options.forEach(val => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = val;
      select.appendChild(opt);
    });
  };

  const update = () => {
    const pgVal = pg.value;
    const options = ugOptionsByPg[pgVal];
    const show = Array.isArray(options);
    ugField.classList.toggle('hidden', !show);
    if (!show) {
      ug.value = '';
      setSelectOptions(ug, []);
    } else {
      setSelectOptions(ug, options);
      ug.value = '';
    }
  };

  pg.addEventListener('change', update);
  update(); // initialize state on load
}

function attachFormHandlers() {
  const form = $('#enquiry-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validate(form)) return;

    // Get all form values
    const formData = new FormData(form);
    const formValues = {};
    
    // Convert FormData to a plain object
    for (let [key, value] of formData.entries()) {
      if (value.trim() !== '') {
        formValues[key] = value.trim();
      }
    }
    
    // Log all form values for debugging
    console.log('All form values:', formValues);
    
    const submitBtn = form.querySelector('button[type="submit"]');
    const resetBtn = form.querySelector('button[type="reset"]');
    submitBtn && (submitBtn.disabled = true);
    resetBtn && (resetBtn.disabled = true);

    try {
      // SIMPLE SOLUTION: Just show success without database insert
      console.log('Form submitted successfully!');
      console.log('Form data collected:', formValues);
      
      // Generate token for display
      const tokenNumber = generateTokenNumber();
      
      // Show success message
      $('#token').textContent = tokenNumber;
      $('#success').classList.remove('hidden');
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      
      // Log success
      console.log('✅ Form submitted successfully with token:', tokenNumber);
      console.log('📝 Form data:', formValues);
      
      // Store form data in localStorage for demo purposes
      const submissions = JSON.parse(localStorage.getItem('formSubmissions') || '[]');
      submissions.push({
        id: Date.now(),
        token: tokenNumber,
        timestamp: new Date().toISOString(),
        data: formValues
      });
      localStorage.setItem('formSubmissions', JSON.stringify(submissions));
      
      console.log('💾 Form data saved to localStorage');
      
    } catch (err) {
      console.error('Error:', err);
      alert(`Submission failed: ${err.message || 'Unknown error'}. Check console for details.`);
    } finally {
      submitBtn && (submitBtn.disabled = false);
      resetBtn && (resetBtn.disabled = false);
    }
  });
}

window.addEventListener('DOMContentLoaded', () => {
  renderCourses();
  setYear();
  setTopMeta();
  setupPgUgDependency();
  attachFormHandlers();
}); 