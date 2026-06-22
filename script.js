/* =====================================================
   CineMax — Movie Ticket Booking — script.js
   ===================================================== */

'use strict';

/* ─── MOVIE DATA ─── */
const MOVIES = [
  { title: 'Interstellar',    genre: 'Sci-Fi',     rating: 4.9, emoji: '🌌', price: 220 },
  { title: 'Avatar 3',        genre: 'Action',     rating: 4.5, emoji: '🌊', price: 280 },
  { title: 'Dune: Part Three',genre: 'Adventure',  rating: 4.7, emoji: '🏜️', price: 260 },
  { title: 'The Batman 2',    genre: 'Thriller',   rating: 4.6, emoji: '🦇', price: 240 },
  { title: 'Oppenheimer II',  genre: 'Drama',      rating: 4.8, emoji: '☢️', price: 230 },
  { title: 'Spider-Man 5',    genre: 'Superhero',  rating: 4.4, emoji: '🕷️', price: 250 },
];

/* ─── STATE ─── */
let selectedSeats = [];
const TOTAL_ROWS   = 6;
const SEATS_PER_ROW = 10;

/* ─── PARTICLES ─── */
function spawnParticles() {
  const container = document.getElementById('particles');
  const colors = ['#f5a623', '#d9213b', '#00c9e4', '#ffffff'];
  const count   = 60;
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'particle';
    const size = Math.random() * 4 + 1;
    el.style.cssText = `
      left:     ${Math.random() * 100}%;
      width:    ${size}px;
      height:   ${size}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration:    ${8 + Math.random() * 12}s;
      animation-delay:       ${Math.random() * 10}s;
      opacity: 0;
    `;
    container.appendChild(el);
  }
}

/* ─── RENDER MOVIES ─── */
function renderMovies() {
  const grid = document.getElementById('moviesGrid');
  MOVIES.forEach((m, i) => {
    const card = document.createElement('div');
    card.className = 'movie-card reveal';
    card.style.animationDelay = `${i * 0.1}s`;
    const stars = '★'.repeat(Math.floor(m.rating)) + '☆'.repeat(5 - Math.floor(m.rating));
    card.innerHTML = `
      <div class="movie-poster">${m.emoji}</div>
      <div class="movie-info">
        <div class="movie-title">${m.title}</div>
        <div class="movie-meta">
          <span class="movie-genre">${m.genre}</span>
          <span>₹${m.price}</span>
        </div>
        <div class="movie-rating">${stars} ${m.rating}</div>
        <button class="movie-btn" onclick="selectMovieFromCard('${m.title}')">Book Now</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function selectMovieFromCard(title) {
  const select = document.getElementById('movieSelect');
  for (let i = 0; i < select.options.length; i++) {
    if (select.options[i].value === title) {
      select.selectedIndex = i;
      break;
    }
  }
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => goToStep(1), 600);
}

/* ─── SEAT GRID ─── */
const BOOKED_INDICES = [3, 7, 12, 15, 21, 33, 44, 52, 58];

function renderSeats() {
  const grid = document.getElementById('seatGrid');
  grid.innerHTML = '';
  const total = TOTAL_ROWS * SEATS_PER_ROW;
  for (let i = 0; i < total; i++) {
    const seat = document.createElement('div');
    const row  = String.fromCharCode(65 + Math.floor(i / SEATS_PER_ROW));
    const num  = (i % SEATS_PER_ROW) + 1;
    const id   = `${row}${num}`;
    if (BOOKED_INDICES.includes(i)) {
      seat.className = 'seat booked';
    } else if (selectedSeats.includes(id)) {
      seat.className = 'seat selected';
    } else {
      seat.className = 'seat available';
    }
    seat.title = id;
    seat.dataset.id = id;
    seat.addEventListener('click', () => toggleSeat(id, seat));
    grid.appendChild(seat);
  }
}

function toggleSeat(id, el) {
  if (el.classList.contains('booked')) return;
  const idx = selectedSeats.indexOf(id);
  if (idx > -1) {
    selectedSeats.splice(idx, 1);
    el.className = 'seat available';
  } else {
    selectedSeats.push(id);
    el.className = 'seat selected';
  }
  updateSelectedInfo();
}

function updateSelectedInfo() {
  const info = document.getElementById('selectedInfo');
  if (selectedSeats.length === 0) {
    info.textContent = 'No seats selected';
  } else {
    info.textContent = `Selected: ${selectedSeats.join(', ')} (${selectedSeats.length} seat${selectedSeats.length > 1 ? 's' : ''})`;
  }
}

/* ─── STEP NAVIGATION ─── */
function goToStep(step) {
  // Validate current step before advancing
  if (step > 1 && step > currentStep()) {
    if (!validateStep(currentStep())) return;
  }

  document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.step').forEach((s, i) => {
    s.classList.remove('active', 'done');
    if (i + 1 < step) s.classList.add('done');
    if (i + 1 === step) s.classList.add('active');
  });

  document.getElementById(`step${step}`).classList.add('active');

  if (step === 2) renderSeats();
  if (step === 4) buildSummary();

  // Scroll booking into view
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
}

function currentStep() {
  const active = document.querySelector('.form-step.active');
  if (!active) return 1;
  return parseInt(active.id.replace('step', ''));
}

function validateStep(step) {
  if (step === 1) {
    const movie = document.getElementById('movieSelect').value;
    const date  = document.getElementById('showDate').value;
    const time  = document.getElementById('showTime').value;
    const screen= document.getElementById('screenType').value;
    if (!movie || !date || !time || !screen) {
      showToast('Please fill all fields in Step 1.');
      return false;
    }
  }
  if (step === 2) {
    if (selectedSeats.length === 0) {
      showToast('Please select at least one seat.');
      return false;
    }
  }
  if (step === 3) {
    const name  = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const phone = document.getElementById('userPhone').value.trim();
    if (!name || !email || !phone) {
      showToast('Please fill all your details.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Please enter a valid email address.');
      return false;
    }
  }
  return true;
}

/* ─── SUMMARY ─── */
function buildSummary() {
  const movie   = document.getElementById('movieSelect').value;
  const date    = document.getElementById('showDate').value;
  const time    = document.getElementById('showTime').value;
  const screen  = document.getElementById('screenType').value;
  const name    = document.getElementById('userName').value;
  const email   = document.getElementById('userEmail').value;
  const phone   = document.getElementById('userPhone').value;
  const tickets = parseInt(document.getElementById('ticketCount').value);
  const payment = document.querySelector('input[name="payment"]:checked')?.value || 'UPI';

  const movieData = MOVIES.find(m => m.title === movie) || { price: 200 };
  const screenFee = { Standard: 0, IMAX: 150, '4DX': 250, 'Dolby': 100 }[screen] || 0;
  const basePrice = movieData.price;
  const subtotal  = (basePrice + screenFee) * tickets;
  const gst       = Math.round(subtotal * 0.18);
  const convinience = 30 * tickets;
  const total     = subtotal + gst + convinience;

  document.getElementById('summaryCard').innerHTML = `
    <div class="summary-row"><span class="summary-label">Movie</span><span class="summary-value">${movie}</span></div>
    <div class="summary-row"><span class="summary-label">Date</span><span class="summary-value">${formatDate(date)}</span></div>
    <div class="summary-row"><span class="summary-label">Time</span><span class="summary-value">${time}</span></div>
    <div class="summary-row"><span class="summary-label">Screen</span><span class="summary-value">${screen}</span></div>
    <div class="summary-row"><span class="summary-label">Seats</span><span class="summary-value">${selectedSeats.join(', ') || 'None'}</span></div>
    <div class="summary-row"><span class="summary-label">Tickets</span><span class="summary-value">${tickets}</span></div>
    <div class="summary-row"><span class="summary-label">Name</span><span class="summary-value">${name}</span></div>
    <div class="summary-row"><span class="summary-label">Payment</span><span class="summary-value">${payment}</span></div>
  `;

  document.getElementById('priceBreakdown').innerHTML = `
    <div class="price-row"><span>Ticket × ${tickets} (₹${basePrice + screenFee} each)</span><span>₹${subtotal}</span></div>
    <div class="price-row"><span>Convenience Fee × ${tickets}</span><span>₹${convinience}</span></div>
    <div class="price-row"><span>GST (18%)</span><span>₹${gst}</span></div>
    <div class="price-row"><span>Total Amount</span><span>₹${total}</span></div>
  `;
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
}

/* ─── CONFIRM BOOKING ─── */
function confirmBooking() {
  // Fake payment loading animation
  const btn = document.querySelector('.btn-confirm');
  btn.textContent = '⏳ Processing…';
  btn.disabled = true;

  setTimeout(() => {
    btn.textContent = '🎟️ Confirm & Pay';
    btn.disabled = false;
    const id = 'CMX' + Date.now().toString().slice(-8).toUpperCase();
    document.getElementById('bookingId').textContent = id;
    document.getElementById('successModal').classList.add('show');
    launchConfetti();
  }, 1800);
}

function closeModal() {
  document.getElementById('successModal').classList.remove('show');
  selectedSeats = [];
  goToStep(1);
  // Reset form
  document.getElementById('movieSelect').selectedIndex = 0;
  document.getElementById('showDate').value   = '';
  document.getElementById('showTime').selectedIndex  = 0;
  document.getElementById('screenType').selectedIndex = 0;
  document.getElementById('userName').value  = '';
  document.getElementById('userEmail').value = '';
  document.getElementById('userPhone').value = '';
}

/* ─── CONFETTI ─── */
function launchConfetti() {
  const container = document.getElementById('confettiContainer');
  container.innerHTML = '';
  const colors = ['#f5a623', '#d9213b', '#00c9e4', '#ffffff', '#a855f7'];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left: ${Math.random() * 100}%;
      top:  -10px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      border-radius: ${Math.random() > .5 ? '50%' : '0'};
      width:  ${Math.random() * 10 + 6}px;
      height: ${Math.random() * 10 + 6}px;
      animation-delay:    ${Math.random() * .8}s;
      animation-duration: ${1.5 + Math.random()}s;
    `;
    container.appendChild(piece);
  }
}

/* ─── TOAST ─── */
function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  toast.style.cssText = `
    position: fixed; bottom: 32px; left: 50%; transform: translateX(-50%);
    background: #d9213b; color: #fff;
    padding: 12px 28px; border-radius: 50px;
    font-weight: 600; font-size: 14px;
    z-index: 300; box-shadow: 0 8px 32px rgba(0,0,0,.4);
    animation: fadeUp .4s both;
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

/* ─── SCROLL REVEAL ─── */
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ─── SET MIN DATE ─── */
function setMinDate() {
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('showDate').min = today;
  document.getElementById('showDate').value = today;
}

/* ─── INIT ─── */
document.addEventListener('DOMContentLoaded', () => {
  spawnParticles();
  renderMovies();
  setMinDate();

  // Re-run reveal on dynamically added cards
  setTimeout(initScrollReveal, 100);
});