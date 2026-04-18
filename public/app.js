const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const processingSection = document.getElementById('processing-section');
const processingLabel = document.getElementById('processing-label');
const progressFill = document.getElementById('progress-fill');
const resultsSection = document.getElementById('results-section');
const uploadSection = document.querySelector('.upload-section');

// Open file picker when dropzone is clicked
dropzone.addEventListener('click', () => fileInput.click());

// Handle drag and drop
dropzone.addEventListener('dragover', e => { e.preventDefault(); dropzone.classList.add('dragging'); });
dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragging'));
dropzone.addEventListener('drop', e => {
  e.preventDefault();
  dropzone.classList.remove('dragging');
  const file = e.dataTransfer.files[0];
  if (file) handleFile(file);
});

// Handle file picker selection
fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) handleFile(fileInput.files[0]);
});

// Reset button
document.getElementById('btn-new').addEventListener('click', () => {
  resultsSection.style.display = 'none';
  uploadSection.style.display = 'block';
  fileInput.value = '';
});

async function handleFile(file) {
  // Show processing state
  uploadSection.style.display = 'none';
  processingSection.style.display = 'block';
  resultsSection.style.display = 'none';

  // Animate progress bar through stages
  setProgress(10, 'Uploading image...');

  // Show the original image immediately as "before"
  const originalURL = URL.createObjectURL(file);
  document.getElementById('img-before').src = originalURL;

  // Build the form data to send to the server
  const formData = new FormData();
  formData.append('image', file);

  try {
    setProgress(30, 'Sending to Claude for analysis...');

    const response = await fetch('/enhance', {
      method: 'POST',
      body: formData
    });

    setProgress(70, 'Applying enhancements...');

    const data = await response.json();

    if (!data.success) throw new Error(data.error);

    setProgress(100, 'Done!');

    // Small delay so user sees 100% before results appear
    setTimeout(() => showResults(data), 400);

  } catch (err) {
    processingLabel.textContent = 'Something went wrong: ' + err.message;
    progressFill.style.background = '#ff6b6b';
  }
}

function setProgress(pct, label) {
  progressFill.style.width = pct + '%';
  processingLabel.textContent = label;
}

function showResults(data) {
  processingSection.style.display = 'none';
  resultsSection.style.display = 'block';

  // Fill in Claude's analysis
  document.getElementById('analysis-content').textContent = data.analysis;
  document.getElementById('enhancement-badge').textContent = '✦ ' + data.enhancements;

  // Set the enhanced image
  document.getElementById('img-after').src = data.outputImage;

  // Set download link
  document.getElementById('btn-download').href = data.outputImage;

  // Setup the before/after slider
  setupCompare();
}

function setupCompare() {
  const wrap = document.getElementById('compare-wrap');
  const afterImg = document.getElementById('img-after');
  const divider = document.getElementById('divider');
  let dragging = false;

  // Wait for the enhanced image to fully load before setting up slider
  afterImg.onload = () => {
    afterImg.style.clipPath = 'inset(0 50% 0 0)';
    divider.style.left = '50%';
  };

  // If image already loaded, apply immediately
  if (afterImg.complete) {
    afterImg.style.clipPath = 'inset(0 50% 0 0)';
    divider.style.left = '50%';
  }

  function move(clientX) {
    const rect = wrap.getBoundingClientRect();
    const pct = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100));
    afterImg.style.clipPath = `inset(0 ${(100 - pct).toFixed(1)}% 0 0)`;
    divider.style.left = pct.toFixed(1) + '%';
  }

  wrap.addEventListener('mousedown', e => { dragging = true; move(e.clientX); });
  wrap.addEventListener('touchstart', e => { dragging = true; move(e.touches[0].clientX); });
  window.addEventListener('mousemove', e => { if (dragging) move(e.clientX); });
  window.addEventListener('touchmove', e => { if (dragging) move(e.touches[0].clientX); });
  window.addEventListener('mouseup', () => dragging = false);
  window.addEventListener('touchend', () => dragging = false);
}
