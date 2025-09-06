// UI, Supabase integration and EmailJS for PG Admission Enquiry Form

// EmailJS configuration
const EMAILJS_SERVICE_ID = 'service_m81m0jq';
const EMAILJS_TEMPLATE_ID = 'template_4d2nobg';
const EMAILJS_PUBLIC_KEY = 'R8kC7SvFiTpTWYpik';

// Supabase configuration from centralized config
const SUPABASE_URL = window.SUPABASE_CONFIG?.url || 'https://danfcilutplomwluegll.supabase.co';
const SUPABASE_ANON_KEY = window.SUPABASE_CONFIG?.anonKey || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRhbmZjaWx1dHBsb213bHVlZ2xsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg2ODI2MjEsImV4cCI6MjA2NDI1ODYyMX0.T6mS6KvKrs1LgrVZStYtfUo4QUYg-TLxu4S7dp9BVSw';

// Initialize EmailJS
if (window.emailjs) {
  emailjs.init(EMAILJS_PUBLIC_KEY);
  console.log('EmailJS initialized');
}

// Initialize Supabase client with service role for admin operations
let supabaseClient = null;
if (window.supabase && SUPABASE_URL) {
  // Try to use service role key first for admin operations, fallback to anon key
  const serviceKey = window.SUPABASE_CONFIG?.serviceRoleKey;
  const key = serviceKey || SUPABASE_ANON_KEY;
  
  if (key) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, key);
    console.log('Supabase client initialized with', serviceKey ? 'service role' : 'anon key');
  }
}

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

// Send confirmation email to student
async function sendConfirmationEmail(studentData) {
  try {
    if (!window.emailjs) {
      console.error('EmailJS not loaded');
      return false;
    }

    const templateParams = {
      to_email: studentData.email,
      student_name: studentData.studentName,
      token_number: studentData.tokenNumber,
      course: studentData.pgCourse || 'Not specified',
      submission_date: new Date().toLocaleDateString('en-IN'),
      father_name: studentData.fatherName || 'Not provided',
      mobile: studentData.mobile || 'Not provided'
    };

    console.log('Sending email with params:', templateParams);

    const response = await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      templateParams
    );

    console.log('Email sent successfully:', response);
    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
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

// Get today's date in YYYY-MM-DD format for consistent comparison
function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Generate sequential token number with PG prefix
async function generateTokenNumber() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const todayPattern = `${year}/${month}/${day}`;
  
  try {
    if (!supabaseClient) {
      // Fallback if no database connection
      return `PG-${todayPattern}-1`;
    }
    
    const tableName = window.SUPABASE_CONFIG?.tableName || 'admission_enquiries';
    
    // Get the highest token number for today
    const { data, error } = await supabaseClient
      .from(tableName)
      .select('token_number')
      .like('token_number', `PG-${todayPattern}-%`)
      .order('token_number', { ascending: false })
      .limit(1);
    
    if (error) {
      console.error('Error fetching token numbers:', error);
      // Fallback to 1 if query fails
      return `PG-${todayPattern}-1`;
    }
    
    let nextSequence = 1;
    
    if (data && data.length > 0) {
      // Extract sequence number from the last token
      const lastToken = data[0].token_number;
      const sequencePart = lastToken.split('-').pop(); // Get part after last dash
      nextSequence = parseInt(sequencePart, 10) + 1;
    }
    
    // Format: PG-YYYY/MM/DD-X where X is sequence number
    return `PG-${todayPattern}-${nextSequence}`;
    
  } catch (err) {
    console.error('Error generating token number:', err);
    // Fallback to 1 if any error occurs
    return `PG-${todayPattern}-1`;
  }
}

function formatDate(d) {
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return { dd, mm, yyyy, dash: `${dd}-${mm}-${yyyy}`, slash: `${dd}/${mm}/${yyyy}` };
}

let SESSION_TOKEN_NUMBER = null;
async function setTopMeta() {
  const now = new Date();
  const f = formatDate(now);
  const tokenEl = document.getElementById('tokenMeta');
  const dateEl = document.getElementById('dateMeta');
  if (dateEl) dateEl.value = f.dash; // e.g., 19-08-2025
  // Generate and store a single session token for this submission
  SESSION_TOKEN_NUMBER = await generateTokenNumber();
  if (tokenEl) tokenEl.value = SESSION_TOKEN_NUMBER; // show the same token
}

function setupPgUgDependency() {
  const pg = $('#pgCourse');
  const ug = $('#ugCourse');
  const ugField = ug ? ug.closest('.field') : null;
  const formTitle = $('.form-title');
  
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

  const updateFormTitle = (course) => {
    if (formTitle) {
      if (course && course !== '') {
        formTitle.textContent = `${course} ADMISSION ENQUIRY FORM`;
      } else {
        formTitle.textContent = 'ADMISSION ENQUIRY FORM';
      }
    }
  };

  const update = () => {
    const pgVal = pg.value;
    const options = ugOptionsByPg[pgVal];
    const show = Array.isArray(options);
    ugField.classList.toggle('hidden', !show);
    
    // Update form title based on selection
    updateFormTitle(pgVal);
    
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

    // Generate a new token for this submission
    SESSION_TOKEN_NUMBER = await generateTokenNumber();
    const tokenField = document.getElementById('tokenMeta');
    if (tokenField) tokenField.value = SESSION_TOKEN_NUMBER;

    // Get form values
    const formData = new FormData(form);
    const formValues = {};
    
    for (let [key, value] of formData.entries()) {
      if (value.trim() !== '') {
        formValues[key] = value.trim();
      }
    }
    
    console.log('Form values:', formValues);

    const submitBtn = form.querySelector('button[type="submit"]');
    const resetBtn = form.querySelector('button[type="reset"]');
    submitBtn && (submitBtn.disabled = true);
    resetBtn && (resetBtn.disabled = true);

    try {
      if (!supabaseClient) throw new Error('Supabase client not initialized');
      
      const tableName = window.SUPABASE_CONFIG?.tableName || 'admission_enquiries';
      const now = new Date().toISOString();
      
      // Create payload with all form data - let's try a comprehensive approach
      const payload = {
        token_number: SESSION_TOKEN_NUMBER,
        enquiry_date: now,
        student_name: formValues.studentName || '',
        student_email: formValues.email || ''
      };
      
      // Add other fields if they have values - using common database column names
      if (formValues.mobile) payload.student_mobile = formValues.mobile;
      if (formValues.fatherName) payload.father_name = formValues.fatherName;
      if (formValues.motherName) payload.mother_name = formValues.motherName;
      if (formValues.fatherMobile) payload.father_mobile = formValues.fatherMobile;
      if (formValues.motherMobile) payload.mother_mobile = formValues.motherMobile;
      if (formValues.address) payload.address = formValues.address;
      if (formValues.reference) payload.reference = formValues.reference;
      
      // Course related fields - try multiple possible column names
      if (formValues.pgCourse) {
        payload.course = formValues.pgCourse;
        payload.pg_course_type = formValues.pgCourse;
      }
      if (formValues.ugCourse) {
        payload.ug_course_type = formValues.ugCourse;
      }
      if (formValues.entranceExam) {
        payload.entrance_exam = formValues.entranceExam;
      }
      
      // Add UG CGPA if valid
      if (formValues.ugCgpa) {
        const cgpaValue = parseFloat(formValues.ugCgpa);
        if (!isNaN(cgpaValue) && cgpaValue >= 0 && cgpaValue <= 10) {
          payload.ug_cgpa = cgpaValue;
        }
      }
      
      console.log('Simplified payload:', payload);
      
      // Try to insert the data
      const { data, error } = await supabaseClient
        .from(tableName)
        .insert([payload])
        .select();
        
      if (error) {
        console.error('Insert error:', error);
        throw error;
      }
      
      console.log('Successfully inserted:', data);
      
      // Send confirmation email to student
      const emailData = {
        email: formValues.email,
        studentName: formValues.studentName,
        tokenNumber: SESSION_TOKEN_NUMBER,
        pgCourse: formValues.pgCourse,
        fatherName: formValues.fatherName,
        mobile: formValues.mobile
      };
      
      const emailSent = await sendConfirmationEmail(emailData);
      if (emailSent) {
        console.log('Confirmation email sent successfully');
      } else {
        console.log('Failed to send confirmation email, but form was submitted successfully');
      }
      
      // Show success message
      $('#token').textContent = SESSION_TOKEN_NUMBER;
      $('#success').classList.remove('hidden');
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      
      // Reset the form and hide it
      form.reset();
      form.classList.add('hidden');
      
      // Set a timeout to hide the success message and show the form again after 5 seconds
      setTimeout(() => {
        $('#success').classList.add('hidden');
        form.classList.remove('hidden');
        // Reset the token and date for a new submission
        setTopMeta();
        // Reset the form title in case it was changed
        const formTitle = $('.form-title');
        if (formTitle) formTitle.textContent = 'ADMISSION ENQUIRY FORM';
      }, 5000);
      
    } catch (err) {
      console.error('Submission error:', err);
      alert(`Submission failed: ${err.message || 'Unknown error'}. Please check the console for details.`);
    } finally {
      submitBtn && (submitBtn.disabled = false);
      resetBtn && (resetBtn.disabled = false);
    }
  });
}

// Function to convert input to uppercase
function setupUppercaseInputs() {
  const nameInputs = ['#studentName', '#fatherName', '#motherName'];
  
  nameInputs.forEach(selector => {
    const input = $(selector);
    if (input) {
      input.addEventListener('input', (e) => {
        e.target.value = e.target.value.toUpperCase();
      });
    }
  });
}

window.addEventListener('DOMContentLoaded', async () => {
  renderCourses();
  setYear();
  await setTopMeta();
  setupPgUgDependency();
  setupUppercaseInputs();
  attachFormHandlers();
});
