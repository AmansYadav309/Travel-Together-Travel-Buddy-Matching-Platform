// Travel Buddy Homepage JavaScript

// DOM Elements
const scoreBar = document.getElementById('scoreBar');
const scoreText = document.getElementById('scoreText');
const searchBtn = document.getElementById('searchBtn');
const cityInput = document.getElementById('city');
const destInput = document.getElementById('dest');
const whenSelect = document.getElementById('when');
const prefSelect = document.getElementById('pref');

// Compatibility Score Calculator
function calculateCompatibilityScore() {
  const city = cityInput.value.trim();
  const dest = destInput.value.trim();
  const when = whenSelect.value;
  const pref = prefSelect.value;

  // Count filled fields
  const filled = [city, dest, when, pref].filter(Boolean).length;
  
  // Base score based on completion (0-80%)
  const base = (filled / 4) * 80;
  
  // Bonus points for matching first letters (up to 12%)
  const bonus = city && dest && city[0].toLowerCase() === dest[0].toLowerCase() ? 12 : 0;
  
  // Additional bonus for specific combinations
  let extraBonus = 0;
  if (pref === 'Solo traveler' && when === 'Flexible') extraBonus = 8;
  if (pref === 'Group trip' && when === 'This month') extraBonus = 5;
  
  // Calculate final score (max 100%)
  const score = Math.min(100, Math.round(base + bonus + extraBonus));
  
  return score;
}

// Update progress bar with animation
function updateProgressBar(score) {
  scoreText.textContent = score + '%';
  
  // Animate the progress bar
  setTimeout(() => {
    scoreBar.style.width = score + '%';
  }, 100);
}

// Search button click handler
searchBtn.addEventListener('click', () => {
  const score = calculateCompatibilityScore();
  updateProgressBar(score);
  
  // Add visual feedback
  searchBtn.style.transform = 'scale(0.95)';
  setTimeout(() => {
    searchBtn.style.transform = 'scale(1)';
  }, 150);
});

// Real-time score updates as user types
function handleInputChange() {
  const score = calculateCompatibilityScore();
  if (score > 0) {
    updateProgressBar(score);
  }
}

// Add event listeners for real-time updates
cityInput.addEventListener('input', handleInputChange);
destInput.addEventListener('input', handleInputChange);
whenSelect.addEventListener('change', handleInputChange);
prefSelect.addEventListener('change', handleInputChange);

// Form validation
function validateForm() {
  const city = cityInput.value.trim();
  const dest = destInput.value.trim();
  
  if (city && dest && city.toLowerCase() === dest.toLowerCase()) {
    alert('Origin and destination cannot be the same!');
    return false;
  }
  
  return true;
}

// Enhanced search functionality
searchBtn.addEventListener('click', () => {
  if (!validateForm()) return;
  
  const score = calculateCompatibilityScore();
  updateProgressBar(score);
  
  // Simulate search loading state
  const originalText = searchBtn.textContent;
  searchBtn.textContent = 'Searching...';
  searchBtn.disabled = true;
  
  setTimeout(() => {
    searchBtn.textContent = originalText;
    searchBtn.disabled = false;
    
    // Show success message for high scores
    if (score >= 80) {
      console.log('Great match! High compatibility score detected.');
    }
  }, 1500);
});

// Smooth scrolling for navigation
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Feature card hover effects
document.querySelectorAll('.feature-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    card.style.transform = 'translateY(-8px) scale(1.02)';
  });
  
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'translateY(0) scale(1)';
  });
});

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  console.log('Travel Buddy Homepage loaded successfully!');
  
  // Set initial focus
  cityInput.focus();
  
  // Initialize progress bar
  scoreBar.style.width = '0%';
});
