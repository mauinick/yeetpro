// app.js — minimal UI helpers
document.addEventListener('DOMContentLoaded', () => {
  // Dropdown auto-close
  document.querySelectorAll('.dropdown').forEach(d => {
    d.addEventListener('click', e => {
      if (!d.contains(e.target)) d.hidden = true;
    });
  });
  // External click close
  document.addEventListener('click', () => {
    document.querySelectorAll('.dropdown').forEach(d => { if (!d.open) d.hidden = true; });
  });
});