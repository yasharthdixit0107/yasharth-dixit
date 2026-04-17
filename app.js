const doctors = [
  { id: 1, name: 'Dr. Aisha Mehta', specialty: 'Cardiologist', hospital: 'Sunrise Heart Center', availability: '09:00 AM - 12:00 PM', fee: 1800 },
  { id: 2, name: 'Dr. Rohan Verma', specialty: 'Neurologist', hospital: 'Metro Neuro Hospital', availability: '11:30 AM - 03:30 PM', fee: 2200 },
  { id: 3, name: 'Dr. Neha Kapoor', specialty: 'Pediatrician', hospital: 'Bloom Children Hospital', availability: '10:00 AM - 01:00 PM', fee: 1400 },
  { id: 4, name: 'Dr. Arjun Rao', specialty: 'Orthopedic Surgeon', hospital: 'Ortho Plus Clinic', availability: '04:00 PM - 07:00 PM', fee: 2500 },
  { id: 5, name: 'Dr. Sana Iqbal', specialty: 'Dermatologist', hospital: 'Radiant Skin Hospital', availability: '01:00 PM - 05:00 PM', fee: 1600 },
  { id: 6, name: 'Dr. Vikram Singh', specialty: 'General Physician', hospital: 'Harmony Multispeciality', availability: '08:30 AM - 11:30 AM', fee: 1000 },
  { id: 7, name: 'Dr. Priya Nair', specialty: 'Gynecologist', hospital: 'Lotus Women Care', availability: '02:00 PM - 06:00 PM', fee: 2000 },
  { id: 8, name: 'Dr. Kabir Malhotra', specialty: 'ENT Specialist', hospital: 'ClearVoice Hospital', availability: '05:00 PM - 08:00 PM', fee: 1500 }
];

const hospitals = [
  { name: 'Sunrise Heart Center', revenue: 1750000, city: 'New Delhi', occupancy: '86%' },
  { name: 'Metro Neuro Hospital', revenue: 2210000, city: 'Mumbai', occupancy: '91%' },
  { name: 'Bloom Children Hospital', revenue: 1320000, city: 'Bengaluru', occupancy: '78%' },
  { name: 'Harmony Multispeciality', revenue: 2860000, city: 'Hyderabad', occupancy: '94%' }
];

const patientNames = [
  'Aarav Sharma', 'Vivaan Gupta', 'Aditya Singh', 'Vihaan Patel', 'Arjun Khanna',
  'Sai Reddy', 'Reyansh Joshi', 'Krish Malhotra', 'Ishaan Kapoor', 'Atharv Jain',
  'Anaya Mehra', 'Diya Shah', 'Myra Bansal', 'Aadhya Nair', 'Kiara Sethi',
  'Saanvi Rao', 'Pari Chawla', 'Aarohi Verma', 'Navya Kulkarni', 'Siya Menon',
  'Yashika Arora', 'Ritika Sinha', 'Mehul Desai', 'Tanmay Saxena', 'Harsh Vora',
  'Dev Bhatia', 'Nikhil Tandon', 'Sarthak Goyal', 'Pranav Sood', 'Kunal Oberoi',
  'Pooja Anand', 'Sneha Pillai', 'Rhea Dutta', 'Manya Kohli', 'Trisha Bose',
  'Kavya Thomas', 'Tara Luthra', 'Ira Chhabra', 'Naina Bedi', 'Simran Gill',
  'Rahul Bedi', 'Deepak Mishra', 'Manav Puri', 'Rudra Seth', 'Omkar Patil',
  'Zoya Ali', 'Sara Qureshi', 'Aaliya Khan', 'Fatima Noor', 'Anika Das'
];

const appointmentSlots = ['09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '04:30 PM'];
const totalPatients = 50;
const totalDoctors = doctors.length;
const totalRevenue = hospitals.reduce((sum, hospital) => sum + hospital.revenue, 0);
const visiblePatients = patientNames.slice(0, totalPatients);
const totalHospitals = hospitals.length;
const currentPage = document.body.dataset.page || 'dashboard';
const signupStorageKey = 'careaxis-signup-user';

const state = {
  formData: {
    patientName: visiblePatients[0],
    doctorName: doctors[0].name,
    date: '2026-04-18',
    slot: '10:30 AM'
  },
  signupForm: {
    email: '',
    password: '1234'
  },
  bookings: [],
  confirmation: '',
  errorMessage: '',
  isLoadingBookings: true,
  isSubmitting: false,
  isDeleting: false,
  deletingId: null,
  signupMessage: '',
  signupError: '',
  signedUpUser: null
};

const pages = [
  { key: 'dashboard', href: 'index.html', label: 'Dashboard', kicker: 'Hospital overview', title: 'See your full care network at a glance.', description: 'Monitor revenue, doctors, occupancy, and live appointment flow from a dark neon operations dashboard.' },
  { key: 'patients', href: 'patients.html', label: 'Patients', kicker: 'Patient registry', title: 'Browse all 50 active patients in one smart directory.', description: 'Review the patient roster, IDs, activity status, and care assignments in a dedicated patient management page.' },
  { key: 'doctors', href: 'doctors.html', label: 'Doctors', kicker: 'Doctor network', title: 'Explore the specialists available across your hospital system.', description: 'Scan specialties, hospital assignments, fees, and availability before opening the booking flow.' },
  { key: 'appointments', href: 'appointments.html', label: 'Appointments', kicker: 'Booking center', title: 'Book and save appointments with persistent backend storage.', description: 'Create appointments, review the latest bookings, and keep every change stored permanently through the backend.' },
  { key: 'signup', href: 'signup.html', label: 'Signup', kicker: 'Demo access', title: 'Create a quick CareAxis demo account.', description: 'Enter your email and the demo password 1234 to activate access on this device.' }
];

function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(value);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getPageMeta() {
  return pages.find((page) => page.key === currentPage) || pages[0];
}

function getDoctorByName(name) {
  return doctors.find((doctor) => doctor.name === name) || doctors[0];
}

function readSignupUser() {
  try {
    const raw = window.localStorage.getItem(signupStorageKey);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function saveSignupUser(user) {
  window.localStorage.setItem(signupStorageKey, JSON.stringify(user));
  state.signedUpUser = user;
}

function renderTopNav() {
  const visiblePages = state.signedUpUser ? pages : pages.filter((page) => page.key === 'signup');
  return visiblePages.map((page) => {
    const activeClass = page.key === currentPage ? 'nav-link active' : 'nav-link';
    return `<a class="${activeClass} page-link" href="${page.href}" data-page-target="${page.href}">${page.label}</a>`;
  }).join('');
}

function renderPageHero() {
  const meta = getPageMeta();
  return `
    <section class="page-hero transition-surface">
      <div class="hero-intro">
        <span class="eyebrow">${escapeHtml(meta.kicker)}</span>
        <h1>${escapeHtml(meta.title)}</h1>
        <p>${escapeHtml(meta.description)}</p>
      </div>
      <div class="hero-quick-stats">
        <button class="quick-stat interactive-card page-link" href="doctors.html" data-page-target="doctors.html">
          <span>Total Doctors</span>
          <strong>${totalDoctors}</strong>
        </button>
        <button class="quick-stat interactive-card page-link" href="patients.html" data-page-target="patients.html">
          <span>Total Patients</span>
          <strong>${totalPatients}</strong>
        </button>
        <button class="quick-stat interactive-card page-link" href="signup.html" data-page-target="signup.html">
          <span>Demo Access</span>
          <strong>${state.signedUpUser ? 'Active' : 'Open'}</strong>
        </button>
      </div>
    </section>
  `;
}

function renderSceneMetrics() {
  return `
    <div class="scene-metrics">
      <div class="scene-metric interactive-card">
        <span>Live occupancy</span>
        <strong>91%</strong>
        <small>Peak usage across metro units</small>
      </div>
      <div class="scene-metric interactive-card">
        <span>Signal health</span>
        <strong>99.2%</strong>
        <small>Realtime sync across booking nodes</small>
      </div>
    </div>
  `;
}

function renderDashboardScene() {
  return `
    <div class="canvas-wrap visual-stage">
      <div class="scene-grid-floor"></div>
      <div class="scene-aura scene-aura-one"></div>
      <div class="scene-aura scene-aura-two"></div>
      <div class="scene-particle particle-one"></div>
      <div class="scene-particle particle-two"></div>
      <div class="scene-particle particle-three"></div>
      <div class="medical-orbit orbit-one"></div>
      <div class="medical-orbit orbit-two"></div>
      <div class="holo-column column-left"></div>
      <div class="holo-column column-right"></div>
      <div class="data-platform">
        <span class="platform-ring ring-outer"></span>
        <span class="platform-ring ring-inner"></span>
      </div>
      <div class="medical-core">
        <div class="medical-cross medical-cross-vertical"></div>
        <div class="medical-cross medical-cross-horizontal"></div>
        <div class="medical-glow medical-glow-a"></div>
        <div class="medical-glow medical-glow-b"></div>
      </div>
      <div class="data-cube">
        <span class="cube-face cube-front"></span>
        <span class="cube-face cube-back"></span>
        <span class="cube-face cube-left"></span>
        <span class="cube-face cube-right"></span>
        <span class="cube-face cube-top"></span>
        <span class="cube-face cube-bottom"></span>
      </div>
      <div class="holo-panel panel-left interactive-card">
        <span>Next available</span>
        <strong>${escapeHtml(doctors[0].availability)}</strong>
      </div>
      <div class="holo-panel panel-right interactive-card">
        <span>Avg consult fee</span>
        <strong>${formatCurrency(Math.round(doctors.reduce((sum, doctor) => sum + doctor.fee, 0) / totalDoctors))}</strong>
      </div>
      <div class="medical-shadow"></div>
    </div>
    ${renderSceneMetrics()}
  `;
}

function renderDashboardPage() {
  const latestBookings = state.bookings.slice(0, 4).map((booking) => `
    <li>
      <div class="booking-item-main">
        <strong>${escapeHtml(booking.patientName)}</strong>
        ${escapeHtml(booking.doctorName)} on ${escapeHtml(booking.date)} at ${escapeHtml(booking.slot)}
      </div>
      <button class="delete-btn" type="button" data-delete-id="${booking.id}" ${state.isDeleting ? 'disabled' : ''}>Delete</button>
    </li>
  `).join('') || '<li><strong>No recent appointments</strong>Open the appointments page to create the first booking.</li>';

  return `
    <section class="hero dashboard-hero transition-surface">
      <div class="hero-copy">
        <span class="eyebrow">Neon Care Command Center</span>
        <h2>Run your healthcare system from a cinematic multi-page dashboard.</h2>
        <p>
          Move between dedicated pages for doctors, patients, appointments, and signup while keeping your key healthcare metrics visible in one operations-friendly experience.
        </p>
        <div class="hero-actions">
          <a class="primary-btn page-link" href="appointments.html" data-page-target="appointments.html">Open Booking Center</a>
          <a class="secondary-btn page-link" href="signup.html" data-page-target="signup.html">Open Signup</a>
        </div>
        <div class="hero-grid">
          <button class="metric-card interactive-card page-link" href="doctors.html" data-page-target="doctors.html">
            <h3>Total Doctors</h3>
            <div class="metric-value">${totalDoctors}</div>
            <p>Specialists available across the network.</p>
          </button>
          <button class="metric-card interactive-card page-link" href="index.html" data-page-target="index.html">
            <h3>Total Hospitals</h3>
            <div class="metric-value">${totalHospitals}</div>
            <p>Hospitals contributing to the revenue stream.</p>
          </button>
          <button class="metric-card interactive-card page-link" href="patients.html" data-page-target="patients.html">
            <h3>Total Patients</h3>
            <div class="metric-value">${totalPatients}</div>
            <p>All patient names are available in the registry page.</p>
          </button>
        </div>
      </div>

      <div class="hero-visual">
        ${renderDashboardScene()}
        <div class="visual-badge">
          <div>
            <strong>${formatCurrency(totalRevenue)}</strong>
            <span>Total network revenue</span>
          </div>
          <div>
            <strong>${state.bookings.length || 0}</strong>
            <span>Saved appointments</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section-card transition-surface">
      <div class="section-head">
        <div class="section-copy">
          <h2>Hospital Revenue Summary</h2>
          <p>Compare hospital revenue, city coverage, and current occupancy across the care network.</p>
        </div>
      </div>
      <div class="revenue-grid">
        ${hospitals.map((hospital) => `
          <button class="revenue-card interactive-card page-link" href="appointments.html" data-page-target="appointments.html">
            <h3>${escapeHtml(hospital.name)}</h3>
            <div class="revenue-amount">${formatCurrency(hospital.revenue)}</div>
            <p>${escapeHtml(hospital.city)} hospital with ${escapeHtml(hospital.occupancy)} bed occupancy.</p>
          </button>
        `).join('')}
      </div>
    </section>

    <section class="section-card dashboard-grid transition-surface">
      <div class="panel-callout interactive-card page-link" href="signup.html" data-page-target="signup.html">
        <h3>Quick Signup Access</h3>
        <p>${state.signedUpUser ? `Signed in as ${escapeHtml(state.signedUpUser.email)}.` : 'Create a quick local demo account with your email and password 1234.'}</p>
        <div class="callout-links">
          <span class="ghost-link">Open Signup Page</span>
          <span class="ghost-link">Use password 1234</span>
        </div>
      </div>
      <div class="panel-callout">
        <div class="section-actions">
          <h3>Recent Appointments</h3>
          <button class="clear-btn" type="button" data-clear-history ${state.isDeleting || !state.bookings.length ? 'disabled' : ''}>Clear History</button>
        </div>
        <ul class="booking-list compact-list">${latestBookings}</ul>
      </div>
    </section>
  `;
}

function renderPatientsPage() {
  return `
    <section class="section-card transition-surface">
      <div class="section-head">
        <div class="section-copy">
          <h2>Patient Directory</h2>
          <p>All 50 patients are available here with their patient IDs and active status.</p>
        </div>
      </div>
      <div class="patient-list expanded-list">
        ${visiblePatients.map((patient, index) => `
          <button class="patient-chip patient-card interactive-card page-link" href="appointments.html" data-page-target="appointments.html">
            <div>
              <strong>${escapeHtml(patient)}</strong>
              <span>Patient ID: PT-${String(index + 1).padStart(3, '0')}</span>
            </div>
            <span>Book</span>
          </button>
        `).join('')}
      </div>
    </section>
  `;
}

function renderDoctorsPage() {
  return `
    <section class="section-card transition-surface">
      <div class="section-head">
        <div class="section-copy">
          <h2>Doctors Available for Booking</h2>
          <p>Review specialties, fees, hospital names, and timing before moving to the appointments page.</p>
        </div>
      </div>
      <div class="doctor-grid expanded-doctor-grid">
        ${doctors.map((doctor) => {
          const initials = doctor.name.split(' ').slice(1).map((part) => part[0]).join('');
          return `
            <button class="doctor-card interactive-card page-link" href="appointments.html" data-page-target="appointments.html">
              <div class="doctor-avatar">${escapeHtml(initials)}</div>
              <h3>${escapeHtml(doctor.name)}</h3>
              <p>${escapeHtml(doctor.specialty)}</p>
              <div class="doctor-meta">
                <span>${escapeHtml(doctor.hospital)}</span>
                <span>${formatCurrency(doctor.fee)}</span>
              </div>
              <div class="doctor-meta">
                <span>Availability</span>
                <span>${escapeHtml(doctor.availability)}</span>
              </div>
              <span class="ghost-link inline-link">Book this doctor</span>
            </button>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

function renderSignupPage() {
  return `
    <section class="section-card auth-shell transition-surface">
      <div class="auth-card">
        <span class="eyebrow">Demo Signup</span>
        <h2>Create your CareAxis access</h2>
        <p>Enter your email and use password <strong>1234</strong> to activate this local demo account.</p>
        <form class="form-grid" id="signup-form">
          <label>
            Email ID
            <input type="email" name="email" value="${escapeHtml(state.signupForm.email)}" placeholder="name@example.com" required />
          </label>
          <label>
            Password
            <input type="password" name="password" value="${escapeHtml(state.signupForm.password)}" required />
          </label>
          <button type="submit" class="submit-btn">Create Demo Account</button>
        </form>
        ${state.signupMessage ? `<div class="booking-confirmation"><strong>Signup complete</strong><span>${escapeHtml(state.signupMessage)}</span></div>` : ''}
        ${state.signupError ? `<div class="booking-error"><strong>Signup notice</strong><span>${escapeHtml(state.signupError)}</span></div>` : ''}
      </div>
      <div class="patient-panel auth-side-panel">
        <h3>Access Rules</h3>
        <div class="doctor-focus-meta"><span>Password</span><strong>1234</strong></div>
        <div class="doctor-focus-meta"><span>Storage</span><strong>Saved in browser</strong></div>
        <div class="doctor-focus-meta"><span>Status</span><strong>${state.signedUpUser ? 'Signed up' : 'Waiting for signup'}</strong></div>
        ${state.signedUpUser ? `<div class="doctor-focus-meta"><span>User</span><strong>${escapeHtml(state.signedUpUser.email)}</strong></div>` : ''}
        <a class="ghost-link page-link inline-link" href="appointments.html" data-page-target="appointments.html">Go to appointments</a>
      </div>
    </section>
  `;
}

function renderPatientOptions() {
  return visiblePatients.map((patient) => {
    const selected = patient === state.formData.patientName ? 'selected' : '';
    return `<option value="${escapeHtml(patient)}" ${selected}>${escapeHtml(patient)}</option>`;
  }).join('');
}

function renderDoctorOptions() {
  return doctors.map((doctor) => {
    const selected = doctor.name === state.formData.doctorName ? 'selected' : '';
    return `<option value="${escapeHtml(doctor.name)}" ${selected}>${escapeHtml(doctor.name)} - ${escapeHtml(doctor.specialty)}</option>`;
  }).join('');
}

function renderSlotOptions() {
  return appointmentSlots.map((slot) => {
    const selected = slot === state.formData.slot ? 'selected' : '';
    return `<option value="${escapeHtml(slot)}" ${selected}>${escapeHtml(slot)}</option>`;
  }).join('');
}

function renderBookings() {
  if (state.isLoadingBookings) {
    return '<li><strong>Loading</strong>Reading saved appointments from the backend...</li>';
  }

  if (!state.bookings.length) {
    return '<li><strong>No appointments yet</strong>Create the first appointment from the form on this page.</li>';
  }

  return state.bookings.slice(0, 8).map((booking) => `
    <li>
      <div class="booking-item-main">
        <strong>${escapeHtml(booking.patientName)}</strong>
        ${escapeHtml(booking.doctorName)} on ${escapeHtml(booking.date)} at ${escapeHtml(booking.slot)}
      </div>
      <button class="delete-btn" type="button" data-delete-id="${booking.id}" ${state.isDeleting ? 'disabled' : ''}>
        ${state.deletingId === booking.id ? 'Deleting...' : 'Delete'}
      </button>
    </li>
  `).join('');
}

function renderAppointmentsPage() {
  const selectedDoctor = getDoctorByName(state.formData.doctorName);

  return `
    <section class="section-card dashboard-grid transition-surface">
      <div class="booking-card full-height">
        <div class="section-actions">
          <h3>Book a Doctor Appointment</h3>
          <button class="clear-btn" type="button" data-clear-history ${state.isDeleting || !state.bookings.length ? 'disabled' : ''}>Delete History</button>
        </div>
        <p>Choose a patient, select a doctor, and save the appointment permanently through the backend.</p>
        <form class="form-grid" id="appointment-form">
          <label>
            Patient Name
            <select name="patientName">${renderPatientOptions()}</select>
          </label>

          <label>
            Doctor Name
            <select name="doctorName">${renderDoctorOptions()}</select>
          </label>

          <div class="form-grid two-col">
            <label>
              Appointment Date
              <input type="date" name="date" value="${escapeHtml(state.formData.date)}" />
            </label>
            <label>
              Time Slot
              <select name="slot">${renderSlotOptions()}</select>
            </label>
          </div>

          <button type="submit" class="submit-btn" ${state.isSubmitting ? 'disabled' : ''}>
            ${state.isSubmitting ? 'Saving Appointment...' : 'Confirm Appointment'}
          </button>
        </form>

        ${state.confirmation ? `
          <div class="booking-confirmation">
            <strong>Appointment confirmed</strong>
            <span>${escapeHtml(state.confirmation)}</span>
          </div>
        ` : ''}

        ${state.errorMessage ? `
          <div class="booking-error">
            <strong>Backend notice</strong>
            <span>${escapeHtml(state.errorMessage)}</span>
          </div>
        ` : ''}
      </div>

      <div class="section-stack">
        <button class="patient-panel doctor-focus-card interactive-card page-link" href="doctors.html" data-page-target="doctors.html">
          <h3>Selected Doctor</h3>
          <div class="doctor-focus-header">
            <div class="doctor-avatar large-avatar">${escapeHtml(selectedDoctor.name.split(' ').slice(1).map((part) => part[0]).join(''))}</div>
            <div>
              <h4>${escapeHtml(selectedDoctor.name)}</h4>
              <p>${escapeHtml(selectedDoctor.specialty)}</p>
            </div>
          </div>
          <div class="doctor-focus-meta">
            <span>Hospital</span>
            <strong>${escapeHtml(selectedDoctor.hospital)}</strong>
          </div>
          <div class="doctor-focus-meta">
            <span>Availability</span>
            <strong>${escapeHtml(selectedDoctor.availability)}</strong>
          </div>
          <div class="doctor-focus-meta">
            <span>Consultation Fee</span>
            <strong>${formatCurrency(selectedDoctor.fee)}</strong>
          </div>
        </button>

        <div class="patient-panel">
          <div class="section-actions">
            <h3>Latest Saved Appointments</h3>
            <span class="panel-status">${state.bookings.length} total</span>
          </div>
          <ul class="booking-list">${renderBookings()}</ul>
        </div>
      </div>
    </section>
  `;
}

function renderPageContent() {
  switch (currentPage) {
    case 'patients':
      return renderPatientsPage();
    case 'doctors':
      return renderDoctorsPage();
    case 'appointments':
      return renderAppointmentsPage();
    case 'signup':
      return renderSignupPage();
    default:
      return renderDashboardPage();
  }
}

function renderShell() {
  const root = document.getElementById('root');
  root.innerHTML = `
    <div class="page-transition-overlay">
      <div class="transition-core">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
    <main class="page-shell page-enter">
      <nav class="navbar transition-surface">
        <div class="brand">
          <div class="brand-mark">CA</div>
          <div>
            <h1>CareAxis Health Management</h1>
            <p>Neon multi-page hospital operations workspace</p>
          </div>
        </div>
        <div class="nav-links">${renderTopNav()}</div>
      </nav>
      ${renderPageHero()}
      ${renderPageContent()}
      <p class="footer-note">Built as a multi-page healthcare management website with demo signup, deletable history, and persistent appointment storage.</p>
    </main>
  `;

  bindGlobalEvents();
  bindPageEvents();
  bindMotionEffects();
}

function navigateWithTransition(href) {
  if (!href) {
    return;
  }

  sessionStorage.setItem('careaxis-transition', 'enter');
  document.body.classList.add('is-leaving');
  window.setTimeout(() => {
    window.location.href = href;
  }, 560);
}

function bindGlobalEvents() {
  document.querySelectorAll('.page-link').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const href = link.getAttribute('href') || link.dataset.pageTarget;
      if (!href) {
        return;
      }

      event.preventDefault();
      navigateWithTransition(href);
    });
  });

  document.querySelectorAll('.interactive-card').forEach((card) => {
    card.addEventListener('mousemove', (event) => {
      const rect = card.getBoundingClientRect();
      const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
      const offsetY = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty('--rotate-x', `${(-offsetY * 8).toFixed(2)}deg`);
      card.style.setProperty('--rotate-y', `${(offsetX * 10).toFixed(2)}deg`);
      card.style.setProperty('--pointer-x', `${((event.clientX - rect.left) / rect.width * 100).toFixed(2)}%`);
      card.style.setProperty('--pointer-y', `${((event.clientY - rect.top) / rect.height * 100).toFixed(2)}%`);
      card.style.setProperty('--glow-shift-x', `${(offsetX * 18).toFixed(2)}px`);
      card.style.setProperty('--glow-shift-y', `${(offsetY * 18).toFixed(2)}px`);
    });

    card.addEventListener('mouseleave', () => {
      card.style.removeProperty('--rotate-x');
      card.style.removeProperty('--rotate-y');
      card.style.removeProperty('--pointer-x');
      card.style.removeProperty('--pointer-y');
      card.style.removeProperty('--glow-shift-x');
      card.style.removeProperty('--glow-shift-y');
    });
  });

  document.querySelectorAll('[data-delete-id]').forEach((button) => {
    button.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      await deleteAppointment(String(button.dataset.deleteId || '').trim());
    });
  });

  document.querySelectorAll('[data-clear-history]').forEach((button) => {
    button.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      const shouldDelete = window.confirm('Delete all saved appointment history?');
      if (!shouldDelete) {
        return;
      }
      await clearAppointmentHistory();
    });
  });
}

function bindMotionEffects() {
  const stage = document.querySelector('.visual-stage');
  if (stage) {
    stage.addEventListener('mousemove', (event) => {
      const rect = stage.getBoundingClientRect();
      const offsetX = (event.clientX - rect.left) / rect.width - 0.5;
      const offsetY = (event.clientY - rect.top) / rect.height - 0.5;
      stage.style.setProperty('--scene-rotate-x', `${(-offsetY * 10).toFixed(2)}deg`);
      stage.style.setProperty('--scene-rotate-y', `${(offsetX * 14).toFixed(2)}deg`);
      stage.style.setProperty('--scene-shift-x', `${(offsetX * 22).toFixed(2)}px`);
      stage.style.setProperty('--scene-shift-y', `${(offsetY * 18).toFixed(2)}px`);
    });

    stage.addEventListener('mouseleave', () => {
      stage.style.removeProperty('--scene-rotate-x');
      stage.style.removeProperty('--scene-rotate-y');
      stage.style.removeProperty('--scene-shift-x');
      stage.style.removeProperty('--scene-shift-y');
    });
  }

  const surfaces = document.querySelectorAll('.transition-surface');
  if (!surfaces.length) {
    return;
  }

  if (typeof window.IntersectionObserver !== 'function') {
    surfaces.forEach((surface) => surface.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  surfaces.forEach((surface) => observer.observe(surface));
}

function bindPageEvents() {
  if (currentPage === 'appointments') {
    const form = document.getElementById('appointment-form');
    if (form) {
      form.addEventListener('input', (event) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement) && !(target instanceof HTMLSelectElement)) {
          return;
        }

        state.formData[target.name] = target.value;
        if (target.name === 'doctorName') {
          renderShell();
        }
      });

      form.addEventListener('submit', handleSubmit);
    }
  }

  if (currentPage === 'signup') {
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
      signupForm.addEventListener('input', (event) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement)) {
          return;
        }

        state.signupForm[target.name] = target.value;
      });

      signupForm.addEventListener('submit', handleSignup);
    }
  }
}

function applyEnterTransition() {
  const shouldAnimate = sessionStorage.getItem('careaxis-transition') === 'enter';
  if (!shouldAnimate) {
    return;
  }

  document.body.classList.add('is-entering');
  window.setTimeout(() => {
    document.body.classList.remove('is-entering');
    sessionStorage.removeItem('careaxis-transition');
  }, 700);
}

async function loadAppointments() {
  try {
    state.isLoadingBookings = true;
    state.errorMessage = '';

    const response = await fetch('/api/appointments');
    if (!response.ok) {
      throw new Error('Unable to load saved appointments.');
    }

    state.bookings = await response.json();
  } catch (error) {
    state.errorMessage = error.message || 'Unable to connect to the backend server.';
  } finally {
    state.isLoadingBookings = false;
    renderShell();
  }
}

async function deleteAppointment(id) {
  if (!id || state.isDeleting) {
    return;
  }

  const shouldDelete = window.confirm('Delete this appointment from history?');
  if (!shouldDelete) {
    return;
  }

  try {
    state.isDeleting = true;
    state.deletingId = Number(id);
    state.errorMessage = '';
    state.confirmation = '';
    renderShell();

    const appointmentId = encodeURIComponent(String(id).trim());
    const response = await fetch(`/api/appointments/${appointmentId}`, {
      method: 'DELETE'
    });

    if (!response.ok) {
      const payload = await response.json();
      throw new Error(payload.error || 'Unable to delete appointment.');
    }

    state.bookings = state.bookings.filter((booking) => String(booking.id).trim() !== String(id).trim());
    state.confirmation = 'Appointment deleted from saved history.';
  } catch (error) {
    state.errorMessage = error.message || 'Unable to delete appointment.';
  } finally {
    state.isDeleting = false;
    state.deletingId = null;
    renderShell();
  }
}

async function clearAppointmentHistory() {
  if (state.isDeleting) {
    return;
  }

  try {
    state.isDeleting = true;
    state.deletingId = 'all';
    state.errorMessage = '';
    state.confirmation = '';
    renderShell();

    const response = await fetch('/api/appointments', {
      method: 'DELETE'
    });

    if (!response.ok) {
      const payload = await response.json();
      throw new Error(payload.error || 'Unable to clear appointment history.');
    }

    state.bookings = [];
    state.confirmation = 'All saved appointment history has been deleted.';
  } catch (error) {
    state.errorMessage = error.message || 'Unable to clear appointment history.';
  } finally {
    state.isDeleting = false;
    state.deletingId = null;
    renderShell();
  }
}

async function handleSubmit(event) {
  event.preventDefault();

  try {
    state.isSubmitting = true;
    state.errorMessage = '';
    state.confirmation = '';
    renderShell();

    const response = await fetch('/api/appointments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(state.formData)
    });

    const payload = await response.json();
    if (!response.ok) {
      throw new Error(payload.error || 'Unable to save appointment.');
    }

    state.bookings.unshift(payload);
    state.confirmation = `${payload.patientName} booked ${payload.doctorName} on ${payload.date} at ${payload.slot}. The appointment is now saved permanently.`;
  } catch (error) {
    state.errorMessage = error.message || 'Unable to save appointment.';
  } finally {
    state.isSubmitting = false;
    renderShell();
  }
}

function handleSignup(event) {
  event.preventDefault();
  state.signupError = '';
  state.signupMessage = '';

  const email = String(state.signupForm.email || '').trim();
  const password = String(state.signupForm.password || '').trim();

  if (!email || !email.includes('@')) {
    state.signupError = 'Please enter a valid email id.';
    renderShell();
    return;
  }

  if (password !== '1234') {
    state.signupError = 'Demo signup requires password 1234.';
    renderShell();
    return;
  }

  const user = {
    email,
    password: '1234',
    createdAt: new Date().toISOString()
  };

  saveSignupUser(user);
  state.signupMessage = `${email} is now registered for this local demo. Redirecting to dashboard...`;
  renderShell();
  window.setTimeout(() => {
    navigateWithTransition('index.html');
  }, 700);
}

state.signedUpUser = readSignupUser();

if (!state.signedUpUser && currentPage !== 'signup') {
  window.location.replace('signup.html');
} else {
  if (state.signedUpUser && !state.signupForm.email) {
    state.signupForm.email = state.signedUpUser.email;
  }

  renderShell();
  applyEnterTransition();
  loadAppointments();
}
