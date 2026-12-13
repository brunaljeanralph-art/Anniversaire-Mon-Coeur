(() => {
  'use strict';

  const byId = (id) => document.getElementById(id);
  const screens = Array.from(document.querySelectorAll('.screen'));
  const sparkleLayer = byId('sparkleLayer');

  function sparkle(count = 8) {
    if (!sparkleLayer) return;
    const symbols = ['♡', '✧', '✿', '♥'];
    for (let i = 0; i < count; i += 1) {
      const item = document.createElement('span');
      item.className = 'sparkle';
      item.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      item.style.left = `${Math.random() * 100}%`;
      item.style.animationDelay = `${Math.random() * 0.7}s`;
      item.style.fontSize = `${12 + Math.random() * 17}px`;
      sparkleLayer.appendChild(item);
      window.setTimeout(() => item.remove(), 5200);
    }
  }

  function showScreen(id) {
    const target = byId(id);
    if (!target || !target.classList.contains('screen')) return;

    screens.forEach((screen) => {
      screen.classList.toggle('active', screen === target);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    sparkle(7);

    if (id === 'screen-secret') {
      window.requestAnimationFrame(setupScratch);
    }
  }

  // Opening the gift leads to the little question.
  const giftButton = byId('openGift');
  const beginButton = byId('beginButton');
  const openGift = () => giftButton?.classList.add('open');

  giftButton?.addEventListener('click', openGift);
  beginButton?.addEventListener('click', () => {
    openGift();
    window.setTimeout(() => showScreen('screen-question'), 450);
  });

  byId('yesButton')?.addEventListener('click', () => showScreen('screen-calendar'));
  byId('noButton')?.addEventListener('click', () => {
    const feedback = byId('noFeedback');
    if (feedback) feedback.textContent = 'Tu peux revenir sur ton choix quand tu veux. La surprise t’attend ici ♡';
  });

  // A real, navigable calendar. The birthday is highlighted on 19 December 2026.
  const calendarGrid = byId('calendarGrid');
  const monthLabel = byId('calendarMonthLabel');
  const calendarNote = byId('calendarNote');
  let displayedMonth = new Date(2026, 11, 1);
  const weekdayNames = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

  function renderCalendar() {
    if (!calendarGrid || !monthLabel) return;

    const year = displayedMonth.getFullYear();
    const month = displayedMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    monthLabel.textContent = new Intl.DateTimeFormat('fr-FR', {
      month: 'long',
      year: 'numeric'
    }).format(displayedMonth);

    calendarGrid.replaceChildren();

    weekdayNames.forEach((day) => {
      const cell = document.createElement('div');
      cell.className = 'calendar-cell weekday';
      cell.textContent = day;
      cell.setAttribute('aria-hidden', 'true');
      calendarGrid.appendChild(cell);
    });

    for (let i = 0; i < firstDay; i += 1) {
      const empty = document.createElement('div');
      empty.className = 'calendar-cell empty';
      empty.setAttribute('aria-hidden', 'true');
      calendarGrid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const cell = document.createElement('div');
      const isBirthday = year === 2026 && month === 11 && day === 19;
      cell.className = `calendar-cell${isBirthday ? ' birthday' : ''}`;
      cell.textContent = String(day);
      if (isBirthday) {
        cell.setAttribute('aria-label', '19 décembre 2026, ton jour spécial');
        cell.title = 'Ton jour spécial ♡';
      }
      calendarGrid.appendChild(cell);
    }

    if (calendarNote) {
      calendarNote.textContent = year === 2026 && month === 11
        ? 'Le 19 décembre est entouré pour une raison spéciale. ♡'
        : 'Je garde le 19 décembre 2026 dans mon cœur. ♡';
    }
  }

  byId('prevMonth')?.addEventListener('click', () => {
    displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() - 1, 1);
    renderCalendar();
  });
  byId('nextMonth')?.addEventListener('click', () => {
    displayedMonth = new Date(displayedMonth.getFullYear(), displayedMonth.getMonth() + 1, 1);
    renderCalendar();
  });
  byId('calendarContinue')?.addEventListener('click', () => showScreen('screen-song'));
  renderCalendar();

  // Replace absent photos with graceful illustrated placeholders.
  function makePlaceholder(label) {
    const safeLabel = String(label).replace(/[&<>"']/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fae8ee"/><stop offset="1" stop-color="#e9b5c7"/></linearGradient></defs><rect width="480" height="360" fill="url(#g)"/><text x="240" y="165" text-anchor="middle" font-size="82" fill="#bd6e8b">♡</text><text x="240" y="225" text-anchor="middle" font-family="Georgia,serif" font-size="24" fill="#956078">${safeLabel}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  const mainPhoto = document.querySelector('#mainPhotoFrame .photo-image');
  const mainPhotoFrame = byId('mainPhotoFrame');
  if (mainPhoto && mainPhotoFrame) {
    const markMainPhoto = () => {
      mainPhotoFrame.classList.toggle('has-photo', mainPhoto.naturalWidth > 0);
      mainPhotoFrame.classList.toggle('no-photo', mainPhoto.naturalWidth === 0);
    };
    mainPhoto.addEventListener('load', markMainPhoto);
    mainPhoto.addEventListener('error', markMainPhoto);
    if (mainPhoto.complete) markMainPhoto();
  }

  document.querySelectorAll('.memory-photo img').forEach((img, index) => {
    img.addEventListener('error', () => {
      img.src = makePlaceholder(`Photo ${index + 1}`);
      img.alt = `Emplacement décoratif pour la photo ${index + 1}`;
    }, { once: true });
  });

  document.querySelectorAll('.reveal-photos img').forEach((img, index) => {
    img.addEventListener('error', () => {
      img.src = makePlaceholder(`Souvenir ${index + 1}`);
      img.alt = `Emplacement décoratif pour le souvenir ${index + 1}`;
    }, { once: true });
  });

  // Audio is started only by the visitor, never automatically.
  const song = byId('birthdaySong');
  const audioHint = byId('audioHint');
  song?.addEventListener('error', () => {
    if (audioHint) audioHint.textContent = 'Ajoute ton fichier musical : assets/song.mp3';
  });
  song?.addEventListener('canplay', () => {
    if (audioHint) audioHint.textContent = 'Ta chanson est prête. Appuie sur lecture. ♡';
  });

  document.querySelectorAll('[data-next]').forEach((button) => {
    button.addEventListener('click', () => showScreen(button.dataset.next));
  });

  // Scratch card: progress is measured only inside the heart, not in the transparent corners.
  const canvas = byId('scratchCanvas');
  const scratchContinue = byId('secretContinue');
  const scratchInstruction = byId('scratchInstruction');
  const context = canvas?.getContext('2d', { willReadFrequently: true });
  let drawing = false;
  let revealed = false;
  let heartMask = null;

  function heartPath(ctx, width, height) {
    const x = width / 2;
    ctx.beginPath();
    ctx.moveTo(x, height * 0.91);
    ctx.bezierCurveTo(width * 0.37, height * 0.73, width * 0.07, height * 0.51, width * 0.07, height * 0.31);
    ctx.bezierCurveTo(width * 0.07, height * 0.08, width * 0.38, height * 0.02, x, height * 0.27);
    ctx.bezierCurveTo(width * 0.62, height * 0.02, width * 0.93, height * 0.08, width * 0.93, height * 0.31);
    ctx.bezierCurveTo(width * 0.93, height * 0.51, width * 0.63, height * 0.73, x, height * 0.91);
    ctx.closePath();
  }

  function setupScratch() {
    if (!canvas || !context) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);

    heartPath(context, rect.width, rect.height);
    const gradient = context.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, '#eaa4ba');
    gradient.addColorStop(0.5, '#c96f91');
    gradient.addColorStop(1, '#a94f74');
    context.fillStyle = gradient;
    context.fill();

    context.save();
    heartPath(context, rect.width, rect.height);
    context.clip();
    context.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 42; i += 1) {
      context.beginPath();
      context.arc((i * 47) % rect.width, (i * 31) % rect.height, 1.5, 0, Math.PI * 2);
      context.fill();
    }
    context.restore();

    context.fillStyle = '#fff8fa';
    context.font = '700 15px DM Sans, sans-serif';
    context.textAlign = 'center';
    context.fillText('GRATTE ICI ♡', rect.width / 2, rect.height * 0.52);

    const maskCanvas = document.createElement('canvas');
    maskCanvas.width = canvas.width;
    maskCanvas.height = canvas.height;
    const maskContext = maskCanvas.getContext('2d');
    if (maskContext) {
      maskContext.setTransform(dpr, 0, 0, dpr, 0, 0);
      heartPath(maskContext, rect.width, rect.height);
      maskContext.fillStyle = '#fff';
      maskContext.fill();
      heartMask = maskContext.getImageData(0, 0, maskCanvas.width, maskCanvas.height).data;
    }

    drawing = false;
    revealed = false;
    if (scratchContinue) scratchContinue.disabled = true;
    if (scratchInstruction) scratchInstruction.textContent = 'Glisse ton doigt ou ta souris sur le cœur pour révéler le secret.';
  }

  function eraseAt(event) {
    if (!canvas || !context || revealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    context.save();
    context.globalCompositeOperation = 'destination-out';
    context.beginPath();
    context.arc(x, y, 22, 0, Math.PI * 2);
    context.fill();
    context.restore();
    checkScratchProgress();
  }

  function checkScratchProgress() {
    if (!canvas || !context || !heartMask || revealed) return;
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    let total = 0;
    const step = 4 * 10;

    for (let i = 3; i < pixels.length; i += step) {
      if (heartMask[i] > 0) {
        total += 1;
        if (pixels[i] < 40) cleared += 1;
      }
    }

    if (total > 0 && cleared / total > 0.42) {
      revealed = true;
      context.clearRect(0, 0, canvas.width, canvas.height);
      if (scratchInstruction) scratchInstruction.textContent = 'Surprise dévoilée ! Une dernière petite chose t’attend. ♡';
      if (scratchContinue) scratchContinue.disabled = false;
      sparkle(18);
    }
  }

  canvas?.addEventListener('pointerdown', (event) => {
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    eraseAt(event);
  });
  canvas?.addEventListener('pointermove', (event) => {
    if (drawing) eraseAt(event);
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((eventName) => {
    canvas?.addEventListener(eventName, () => { drawing = false; });
  });
  scratchContinue?.addEventListener('click', () => showScreen('screen-letter'));

  // Opening the envelope reveals the final letter.
  const envelope = byId('openLetter');
  const finalLetter = byId('finalLetter');
  const restartButton = byId('restartButton');
  const envelopePrompt = byId('envelopePrompt');

  envelope?.addEventListener('click', () => {
    envelope.classList.add('open');
    if (envelopePrompt) envelopePrompt.textContent = 'Une lettre écrite spécialement pour toi…';
    window.setTimeout(() => {
      finalLetter?.classList.add('visible');
      finalLetter?.setAttribute('aria-hidden', 'false');
      restartButton?.classList.add('visible');
      sparkle(18);
    }, 850);
  });

  restartButton?.addEventListener('click', () => {
    envelope?.classList.remove('open');
    finalLetter?.classList.remove('visible');
    finalLetter?.setAttribute('aria-hidden', 'true');
    restartButton.classList.remove('visible');
    if (envelopePrompt) envelopePrompt.textContent = 'Une dernière chose… touche l’enveloppe pour ouvrir ta lettre.';
    showScreen('screen-welcome');
  });
})();