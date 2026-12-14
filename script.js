(() => {
  'use strict';

  /* =========================================
     1. ELEMENTS & CONFIGURATION
  ========================================= */

  const byId = (id) => document.getElementById(id);

  const screens = Array.from(document.querySelectorAll('.screen'));

  const sparkleLayer = byId('sparkleLayer');

  const prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const BIRTHDAY = {
    day: 19,
    month: 11,
    year: 2026
  };

  let currentScreen = 'screen-welcome';


  /* =========================================
     2. ROMANTIC SPARKLES
  ========================================= */

  function sparkle(count = 8) {
    if (!sparkleLayer || prefersReducedMotion) return;

    const symbols = ['♡', '✧', '✿', '♥', '✦'];

    for (let i = 0; i < count; i += 1) {
      const item = document.createElement('span');

      item.className = 'sparkle';

      item.textContent =
        symbols[Math.floor(Math.random() * symbols.length)];

      item.style.left = `${Math.random() * 100}%`;

      item.style.animationDelay =
        `${Math.random() * 0.7}s`;

      item.style.fontSize =
        `${12 + Math.random() * 17}px`;

      item.style.animationDuration =
        `${3.5 + Math.random() * 2}s`;

      sparkleLayer.appendChild(item);

      window.setTimeout(() => {
        item.remove();
      }, 6000);
    }
  }


  /* =========================================
     3. SCREEN NAVIGATION
  ========================================= */

  function showScreen(id) {
    const target = byId(id);

    if (!target || !target.classList.contains('screen')) {
      return;
    }

    currentScreen = id;

    screens.forEach((screen) => {
      const isActive = screen === target;

      screen.classList.toggle('active', isActive);

      screen.setAttribute(
        'aria-hidden',
        String(!isActive)
      );
    });

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });

    sparkle(7);

    if (id === 'screen-secret') {
      window.requestAnimationFrame(() => {
        setupScratch();
      });
    }

    if (id === 'screen-memories') {
      animateMemoryPhotos();
    }
  }


  // Initial accessibility state.

  screens.forEach((screen) => {
    screen.setAttribute(
      'aria-hidden',
      String(!screen.classList.contains('active'))
    );
  });


  /* =========================================
     4. WELCOME & GIFT
  ========================================= */

  const giftButton = byId('openGift');
  const beginButton = byId('beginButton');

  let giftOpened = false;
  let questionTimer = null;

  function openGift() {
    if (!giftButton) return;

    if (!giftOpened) {
      giftButton.classList.add('open');

      giftOpened = true;

      sparkle(10);
    }
  }

  giftButton?.addEventListener('click', openGift);

  beginButton?.addEventListener('click', () => {
    openGift();

    if (questionTimer) {
      window.clearTimeout(questionTimer);
    }

    questionTimer = window.setTimeout(() => {
      showScreen('screen-question');
    }, 450);
  });


  /* =========================================
     5. QUESTION
  ========================================= */

  byId('yesButton')?.addEventListener('click', () => {
    sparkle(12);

    showScreen('screen-calendar');
  });

  byId('noButton')?.addEventListener('click', () => {
    const feedback = byId('noFeedback');

    if (feedback) {
      feedback.textContent =
        'Tu peux revenir sur ton choix quand tu veux. La surprise t’attend ici ♡';

      sparkle(5);
    }
  });


  /* =========================================
     6. INTERACTIVE CALENDAR
  ========================================= */

  const calendarGrid = byId('calendarGrid');

  const monthLabel = byId('calendarMonthLabel');

  const calendarNote = byId('calendarNote');

  let displayedMonth = new Date(2026, 11, 1);

  const weekdayNames = [
    'D', 'L', 'M', 'M', 'J', 'V', 'S'
  ];

  const frenchDate = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  function renderCalendar() {
    if (!calendarGrid || !monthLabel) return;

    const year = displayedMonth.getFullYear();

    const month = displayedMonth.getMonth();

    const firstDay = new Date(
      year,
      month,
      1
    ).getDay();

    const daysInMonth = new Date(
      year,
      month + 1,
      0
    ).getDate();

    monthLabel.textContent =
      new Intl.DateTimeFormat('fr-FR', {
        month: 'long',
        year: 'numeric'
      }).format(displayedMonth);

    calendarGrid.replaceChildren();

    // Weekdays.

    weekdayNames.forEach((day) => {
      const cell = document.createElement('div');

      cell.className = 'calendar-cell weekday';

      cell.textContent = day;

      cell.setAttribute('aria-hidden', 'true');

      calendarGrid.appendChild(cell);
    });

    // Empty days.

    for (let i = 0; i < firstDay; i += 1) {
      const empty = document.createElement('div');

      empty.className = 'calendar-cell empty';

      empty.setAttribute('aria-hidden', 'true');

      calendarGrid.appendChild(empty);
    }

    // Actual dates.

    for (let day = 1; day <= daysInMonth; day += 1) {
      const cell = document.createElement('div');

      const isBirthday =
        year === BIRTHDAY.year &&
        month === BIRTHDAY.month &&
        day === BIRTHDAY.day;

      cell.className = 'calendar-cell';

      if (isBirthday) {
        cell.classList.add('birthday');
      }

      cell.textContent = String(day);

      cell.setAttribute(
        'aria-label',
        frenchDate.format(new Date(year, month, day))
      );

      if (isBirthday) {
        cell.setAttribute(
          'aria-label',
          '19 décembre 2026, ton jour spécial'
        );

        cell.title = 'Ton jour spécial ♡';
      }

      calendarGrid.appendChild(cell);
    }

    // Birthday message.

    if (calendarNote) {
      calendarNote.textContent =
        year === 2026 && month === 11
          ? 'Le 19 décembre est entouré pour une raison spéciale. ♡'
          : 'Je garde le 19 décembre 2026 dans mon cœur. ♡';
    }
  }


  byId('prevMonth')?.addEventListener('click', () => {
    displayedMonth = new Date(
      displayedMonth.getFullYear(),
      displayedMonth.getMonth() - 1,
      1
    );

    renderCalendar();

    sparkle(3);
  });


  byId('nextMonth')?.addEventListener('click', () => {
    displayedMonth = new Date(
      displayedMonth.getFullYear(),
      displayedMonth.getMonth() + 1,
      1
    );

    renderCalendar();

    sparkle(3);
  });


  byId('calendarContinue')?.addEventListener('click', () => {
    sparkle(12);

    showScreen('screen-song');
  });

  renderCalendar();


  /* =========================================
     7. PHOTO PLACEHOLDERS
  ========================================= */

  function makePlaceholder(label) {
    const safeLabel = String(label)
      .replace(/[&<>"']/g, '');

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg"
           width="480"
           height="360"
           viewBox="0 0 480 360">

        <defs>
          <linearGradient id="g"
                          x1="0"
                          y1="0"
                          x2="1"
                          y2="1">

            <stop stop-color="#fae8ee"/>

            <stop offset="1"
                  stop-color="#e9b5c7"/>

          </linearGradient>
        </defs>

        <rect width="480"
              height="360"
              fill="url(#g)"/>

        <text x="240"
              y="165"
              text-anchor="middle"
              font-size="82"
              fill="#bd6e8b">♡</text>

        <text x="240"
              y="225"
              text-anchor="middle"
              font-family="Georgia,serif"
              font-size="24"
              fill="#956078">${safeLabel}</text>

      </svg>
    `;

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }


  /* =========================================
     8. MAIN PHOTO
  ========================================= */

  const mainPhoto = document.querySelector(
    '#mainPhotoFrame .photo-image'
  );

  const mainPhotoFrame = byId('mainPhotoFrame');

  if (mainPhoto && mainPhotoFrame) {
    const markMainPhoto = () => {
      const loaded = mainPhoto.naturalWidth > 0;

      mainPhotoFrame.classList.toggle(
        'has-photo',
        loaded
      );

      mainPhotoFrame.classList.toggle(
        'no-photo',
        !loaded
      );
    };

    mainPhoto.addEventListener('load', markMainPhoto);

    mainPhoto.addEventListener('error', markMainPhoto);

    if (mainPhoto.complete) {
      markMainPhoto();
    }
  }


  /* =========================================
     9. MEMORY PHOTOS
  ========================================= */

  const memoryImages = Array.from(
    document.querySelectorAll('.memory-photo img')
  );

  memoryImages.forEach((img, index) => {
    img.loading = 'lazy';

    img.decoding = 'async';

    img.addEventListener('error', () => {
      img.src = makePlaceholder(`Photo ${index + 1}`);

      img.alt =
        `Emplacement décoratif pour la photo ${index + 1}`;
    }, { once: true });

    if (img.complete && img.naturalWidth === 0) {
      img.dispatchEvent(new Event('error'));
    }
  });


  function animateMemoryPhotos() {
    const photos = document.querySelectorAll('.memory-photo');

    photos.forEach((photo, index) => {
      if (!prefersReducedMotion) {
        photo.style.animationDelay = `${index * 0.09}s`;
      }
    });
  }


  /* =========================================
     10. SECRET REVEAL PHOTOS
  ========================================= */

  document.querySelectorAll('.reveal-photos img').forEach(
    (img, index) => {
      img.loading = 'lazy';

      img.decoding = 'async';

      img.addEventListener('error', () => {
        img.src = makePlaceholder(`Souvenir ${index + 1}`);

        img.alt =
          `Emplacement décoratif pour le souvenir ${index + 1}`;
      }, { once: true });

      if (img.complete && img.naturalWidth === 0) {
        img.dispatchEvent(new Event('error'));
      }
    }
  );


  /* =========================================
     11. PHOTO GALLERY - LIGHTBOX
  ========================================= */

  const lightboxStyle = document.createElement('style');

  lightboxStyle.textContent = `

    .memory-lightbox {
      position: fixed;
      inset: 0;
      z-index: 99999;

      display: none;
      align-items: center;
      justify-content: center;

      padding: 22px;

      background: rgba(48, 20, 34, .88);

      backdrop-filter: blur(13px);
      -webkit-backdrop-filter: blur(13px);
    }

    .memory-lightbox.is-open {
      display: flex;
      animation: lightboxFade .3s ease both;
    }

    @keyframes lightboxFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .ml-dialog {
      position: relative;

      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;

      width: min(100%, 1050px);
      max-height: 90vh;
    }

    .ml-stage {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;

      min-width: 0;
      max-width: 850px;
      max-height: 88vh;

      padding: 13px;

      border: 1px solid rgba(255,255,255,.7);
      border-radius: 12px;

      background: #fffaf8;

      box-shadow: 0 20px 70px rgba(0,0,0,.3);
    }

    .ml-image {
      display: block;

      max-width: min(75vw, 820px);
      max-height: 72vh;

      width: auto;
      height: auto;

      object-fit: contain;

      border-radius: 5px;
      background: #fff;
    }

    .ml-caption {
      margin: 12px 0 3px;

      color: #90536c;

      font-family: 'Playfair Display', serif;
      font-size: 15px;

      text-align: center;
    }

    .ml-count {
      margin-top: 5px;

      color: #b17b8e;

      font-size: 10px;
      letter-spacing: 2px;
    }

    .ml-close,
    .ml-arrow {
      display: grid;
      place-items: center;

      flex-shrink: 0;

      border: 1px solid rgba(255,255,255,.5);
      border-radius: 50%;

      color: #fff;
      background: rgba(255,255,255,.13);

      cursor: pointer;

      transition:
        background .25s ease,
        transform .25s ease;
    }

    .ml-close:hover,
    .ml-arrow:hover {
      background: rgba(255,255,255,.3);
      transform: scale(1.08);
    }

    .ml-close {
      position: absolute;

      top: -15px;
      right: -15px;

      z-index: 3;

      width: 39px;
      height: 39px;

      font-size: 25px;
    }

    .ml-arrow {
      width: 43px;
      height: 43px;

      font-size: 27px;
    }

    .memory-photo img,
    .photo-frame .photo-image,
    .reveal-photos img {
      cursor: zoom-in;
    }

    @media (max-width: 600px) {

      .memory-lightbox {
        padding: 12px;
      }

      .ml-dialog {
        gap: 6px;
      }

      .ml-stage {
        padding: 7px;
        max-width: calc(100% - 80px);
      }

      .ml-image {
        max-width: 100%;
        max-height: 76vh;
      }

      .ml-arrow {
        width: 34px;
        height: 34px;
        font-size: 22px;
      }

      .ml-close {
        top: -14px;
        right: -8px;
      }

      .ml-caption {
        font-size: 12px;
      }

    }

    @media (prefers-reduced-motion: reduce) {

      .memory-lightbox,
      .memory-lightbox * {
        animation: none !important;
        transition: none !important;
      }

    }

  `;

  document.head.appendChild(lightboxStyle);


  const lightbox = document.createElement('div');

  lightbox.className = 'memory-lightbox';

  lightbox.setAttribute('role', 'dialog');

  lightbox.setAttribute('aria-modal', 'true');

  lightbox.setAttribute('aria-label', 'Galerie de souvenirs');

  lightbox.setAttribute('aria-hidden', 'true');

  lightbox.innerHTML = `

    <div class="ml-dialog">

      <button class="ml-close"
              type="button"
              aria-label="Fermer la galerie">
        ×
      </button>

      <button class="ml-arrow ml-prev"
              type="button"
              aria-label="Photo précédente">
        ‹
      </button>

      <div class="ml-stage">

        <img class="ml-image"
             src=""
             alt="">

        <div class="ml-caption"></div>

        <div class="ml-count"></div>

      </div>

      <button class="ml-arrow ml-next"
              type="button"
              aria-label="Photo suivante">
        ›
      </button>

    </div>

  `;

  document.body.appendChild(lightbox);


  const lightboxImage = lightbox.querySelector('.ml-image');

  const lightboxCaption = lightbox.querySelector('.ml-caption');

  const lightboxCounter = lightbox.querySelector('.ml-count');

  const lightboxClose = lightbox.querySelector('.ml-close');

  const lightboxPrev = lightbox.querySelector('.ml-prev');

  const lightboxNext = lightbox.querySelector('.ml-next');

  const lightboxStage = lightbox.querySelector('.ml-stage');


  let lightboxItems = [];

  let lightboxIndex = 0;

  let previousFocus = null;

  let previousOverflow = '';

  let touchStartX = null;


  function renderLightbox() {
    if (!lightboxItems.length) return;

    const item = lightboxItems[lightboxIndex];

    lightboxImage.src = item.src;

    lightboxImage.alt = item.alt;

    lightboxCaption.textContent = item.caption;

    lightboxCounter.textContent =
      `${String(lightboxIndex + 1).padStart(2, '0')} / ${String(lightboxItems.length).padStart(2, '0')}`;

    const hasMultiple = lightboxItems.length > 1;

    lightboxPrev.style.visibility =
      hasMultiple ? 'visible' : 'hidden';

    lightboxNext.style.visibility =
      hasMultiple ? 'visible' : 'hidden';
  }


  function openLightbox(items, index = 0) {
    if (!items.length) return;

    lightboxItems = items;

    lightboxIndex = index;

    previousFocus = document.activeElement;

    previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    renderLightbox();

    lightbox.classList.add('is-open');

    lightbox.setAttribute('aria-hidden', 'false');

    lightboxClose.focus();

    sparkle(7);
  }


  function closeLightbox() {
    if (!lightbox.classList.contains('is-open')) return;

    lightbox.classList.remove('is-open');

    lightbox.setAttribute('aria-hidden', 'true');

    document.body.style.overflow = previousOverflow;

    lightboxImage.src = '';

    lightboxItems = [];

    if (previousFocus && typeof previousFocus.focus === 'function') {
      previousFocus.focus();
    }
  }


  function changeLightboxPhoto(direction) {
    if (lightboxItems.length < 2) return;

    lightboxIndex =
      (lightboxIndex + direction + lightboxItems.length) %
      lightboxItems.length;

    renderLightbox();
  }


  lightboxClose.addEventListener('click', closeLightbox);

  lightboxPrev.addEventListener('click', () => {
    changeLightboxPhoto(-1);
  });

  lightboxNext.addEventListener('click', () => {
    changeLightboxPhoto(1);
  });


  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });


  document.addEventListener('keydown', (event) => {
    if (!lightbox.classList.contains('is-open')) return;

    if (event.key === 'Escape') {
      closeLightbox();
    }

    if (event.key === 'ArrowLeft') {
      changeLightboxPhoto(-1);
    }

    if (event.key === 'ArrowRight') {
      changeLightboxPhoto(1);
    }

    if (event.key === 'Tab') {
      const focusable = [
        lightboxClose,
        lightboxPrev,
        lightboxNext
      ].filter((element) => {
        return element.style.visibility !== 'hidden';
      });

      if (event.shiftKey && document.activeElement === focusable[0]) {
        event.preventDefault();

        focusable[focusable.length - 1].focus();

      } else if (
        !event.shiftKey &&
        document.activeElement === focusable[focusable.length - 1]
      ) {
        event.preventDefault();

        focusable[0].focus();
      }
    }
  });


  lightboxStage.addEventListener('pointerdown', (event) => {
    touchStartX = event.clientX;
  });


  lightboxStage.addEventListener('pointerup', (event) => {
    if (touchStartX === null) return;

    const difference = event.clientX - touchStartX;

    if (Math.abs(difference) > 55) {
      changeLightboxPhoto(
        difference < 0 ? 1 : -1
      );
    }

    touchStartX = null;
  });


  function collectGalleryItems(images) {
    return images.map((img) => {
      const figure = img.closest('figure');

      const caption = figure?.querySelector('figcaption');

      return {
        src: img.currentSrc || img.src,
        alt: img.alt || 'Un souvenir',
        caption: caption?.textContent.trim() || 'Un joli souvenir ♡'
      };
    });
  }


  // Main gallery: 9 memories.

  const galleryFigures = Array.from(
    document.querySelectorAll('.memory-board .memory-photo')
  );

  const galleryItems = collectGalleryItems(
    galleryFigures.map((figure) => {
      return figure.querySelector('img');
    }).filter(Boolean)
  );


  galleryFigures.forEach((figure, index) => {
    const img = figure.querySelector('img');

    if (!img) return;

    img.addEventListener('click', () => {
      openLightbox(galleryItems, index);
    });
  });


  // Main song photo.

  if (mainPhoto) {
    mainPhoto.addEventListener('click', () => {
      openLightbox(
        collectGalleryItems([mainPhoto]),
        0
      );
    });
  }


  // Secret reveal photos.

  const revealImages = Array.from(
    document.querySelectorAll('.reveal-photos img')
  );

  const revealItems = collectGalleryItems(revealImages);

  revealImages.forEach((img, index) => {
    img.addEventListener('click', () => {
      openLightbox(revealItems, index);
    });
  });


  /* =========================================
     12. MUSIC PLAYER
  ========================================= */

  const song = byId('birthdaySong');

  const audioHint = byId('audioHint');

  song?.addEventListener('error', () => {
    if (audioHint) {
      audioHint.textContent =
        'Ajoute ton fichier musical : assets/song.mp3';
    }
  });

  song?.addEventListener('canplay', () => {
    if (audioHint) {
      audioHint.textContent =
        'Ta chanson est prête. Appuie sur lecture. ♡';
    }
  });

  song?.addEventListener('play', () => {
    if (audioHint) {
      audioHint.textContent =
        'Une petite mélodie rien que pour toi. ♡';
    }
  });


  /* =========================================
     13. CONTINUE BUTTONS
  ========================================= */

  document.querySelectorAll('[data-next]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextScreen = button.dataset.next;

      if (nextScreen) {
        showScreen(nextScreen);
      }
    });
  });


  /* =========================================
     14. SCRATCH CARD
  ========================================= */

  const canvas = byId('scratchCanvas');

  const scratchContinue = byId('secretContinue');

  const scratchInstruction = byId('scratchInstruction');

  const context = canvas?.getContext('2d', {
    willReadFrequently: true
  });

  let drawing = false;

  let revealed = false;

  let heartMask = null;

  let lastPoint = null;

  let scratchCheckPending = false;


  function heartPath(ctx, width, height) {
    const x = width / 2;

    ctx.beginPath();

    ctx.moveTo(x, height * 0.91);

    ctx.bezierCurveTo(
      width * 0.37,
      height * 0.73,
      width * 0.07,
      height * 0.51,
      width * 0.07,
      height * 0.31
    );

    ctx.bezierCurveTo(
      width * 0.07,
      height * 0.08,
      width * 0.38,
      height * 0.02,
      x,
      height * 0.27
    );

    ctx.bezierCurveTo(
      width * 0.62,
      height * 0.02,
      width * 0.93,
      height * 0.08,
      width * 0.93,
      height * 0.31
    );

    ctx.bezierCurveTo(
      width * 0.93,
      height * 0.51,
      width * 0.63,
      height * 0.73,
      x,
      height * 0.91
    );

    ctx.closePath();
  }


  function setupScratch() {
    if (!canvas || !context) return;

    const rect = canvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const dpr = Math.min(
      2,
      Math.max(1, window.devicePixelRatio || 1)
    );

    canvas.width = Math.round(rect.width * dpr);

    canvas.height = Math.round(rect.height * dpr);

    context.setTransform(dpr, 0, 0, dpr, 0, 0);

    context.clearRect(
      0,
      0,
      rect.width,
      rect.height
    );

    // Heart shape.

    heartPath(context, rect.width, rect.height);

    // Romantic gradient.

    const gradient = context.createLinearGradient(
      0,
      0,
      rect.width,
      rect.height
    );

    gradient.addColorStop(0, '#eaa4ba');

    gradient.addColorStop(0.5, '#c96f91');

    gradient.addColorStop(1, '#a94f74');

    context.fillStyle = gradient;

    context.fill();

    // Small decorative sparkles.

    context.save();

    heartPath(context, rect.width, rect.height);

    context.clip();

    for (let i = 0; i < 55; i += 1) {
      context.beginPath();

      context.arc(
        (i * 47) % rect.width,
        (i * 31) % rect.height,
        1.5,
        0,
        Math.PI * 2
      );

      context.fillStyle = 'rgba(255,255,255,0.25)';

      context.fill();
    }

    context.restore();

    // Message on heart.

    context.fillStyle = '#fff8fa';

    context.font = '700 15px DM Sans, sans-serif';

    context.textAlign = 'center';

    context.textBaseline = 'middle';

    context.fillText(
      'GRATTE ICI ♡',
      rect.width / 2,
      rect.height * 0.52
    );

    // Invisible heart mask for accurate progress.

    const maskCanvas = document.createElement('canvas');

    maskCanvas.width = canvas.width;

    maskCanvas.height = canvas.height;

    const maskContext = maskCanvas.getContext('2d');

    if (maskContext) {
      maskContext.setTransform(dpr, 0, 0, dpr, 0, 0);

      heartPath(
        maskContext,
        rect.width,
        rect.height
      );

      maskContext.fillStyle = '#fff';

      maskContext.fill();

      heartMask = maskContext.getImageData(
        0,
        0,
        maskCanvas.width,
        maskCanvas.height
      ).data;
    }

    drawing = false;

    revealed = false;

    lastPoint = null;

    scratchCheckPending = false;

    if (scratchContinue) {
      scratchContinue.disabled = true;
    }

    if (scratchInstruction) {
      scratchInstruction.textContent =
        'Glisse ton doigt ou ta souris sur le cœur pour révéler le secret.';
    }
  }


  // Check the percentage of scratched pixels.

  function checkScratchProgress() {
    if (
      !canvas ||
      !context ||
      !heartMask ||
      revealed
    ) {
      return;
    }

    const pixels = context.getImageData(
      0,
      0,
      canvas.width,
      canvas.height
    ).data;

    let cleared = 0;

    let total = 0;

    // Sampling keeps the calculation lightweight.

    const step = 4 * 8;

    for (let i = 3; i < pixels.length; i += step) {
      if (heartMask[i] > 0) {
        total += 1;

        if (pixels[i] < 50) {
          cleared += 1;
        }
      }
    }

    if (total > 0 && cleared / total >= 0.40) {
      revealSecret();
    }
  }


  function requestScratchCheck() {
    if (scratchCheckPending || revealed) return;

    scratchCheckPending = true;

    window.requestAnimationFrame(() => {
      scratchCheckPending = false;

      checkScratchProgress();
    });
  }


  // Reveal the hidden message.

  function revealSecret() {
    if (revealed || !canvas || !context) return;

    revealed = true;

    drawing = false;

    lastPoint = null;

    context.clearRect(
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.style.pointerEvents = 'none';

    if (scratchInstruction) {
      scratchInstruction.textContent =
        'Surprise dévoilée ! Une dernière petite chose t’attend. ♡';
    }

    if (scratchContinue) {
      scratchContinue.disabled = false;
    }

    sparkle(22);
  }


  // Smooth drawing with continuous strokes.

  function eraseAt(event) {
    if (
      !canvas ||
      !context ||
      revealed ||
      !drawing
    ) {
      return;
    }

    const rect = canvas.getBoundingClientRect();

    const point = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

    context.save();

    context.globalCompositeOperation = 'destination-out';

    context.lineWidth = 45;

    context.lineCap = 'round';

    context.lineJoin = 'round';

    context.beginPath();

    if (lastPoint) {
      context.moveTo(lastPoint.x, lastPoint.y);

      context.lineTo(point.x, point.y);

      context.stroke();

    } else {
      context.arc(
        point.x,
        point.y,
        22.5,
        0,
        Math.PI * 2
      );

      context.fill();
    }

    context.restore();

    lastPoint = point;

    requestScratchCheck();
  }


  if (canvas) {
    canvas.addEventListener('pointerdown', (event) => {
      if (revealed) return;

      if (
        event.pointerType !== 'touch' &&
        event.button !== 0
      ) {
        return;
      }

      drawing = true;

      lastPoint = null;

      try {
        canvas.setPointerCapture(event.pointerId);
      } catch (_) {
        // Pointer capture may not be available in every browser.
      }

      eraseAt(event);
    });


    canvas.addEventListener('pointermove', (event) => {
      if (drawing) {
        eraseAt(event);
      }
    });


    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(
      (eventName) => {
        canvas.addEventListener(eventName, () => {
          drawing = false;

          lastPoint = null;

          requestScratchCheck();
        });
      }
    );
  }


  scratchContinue?.addEventListener('click', () => {
    if (!revealed) return;

    sparkle(12);

    showScreen('screen-letter');
  });


  /* =========================================
     15. FINAL LETTER & ENVELOPE
  ========================================= */

  const envelope = byId('openLetter');

  const finalLetter = byId('finalLetter');

  const restartButton = byId('restartButton');

  const envelopePrompt = byId('envelopePrompt');

  let letterOpened = false;

  let letterTimer = null;


  envelope?.addEventListener('click', () => {
    if (letterOpened) return;

    letterOpened = true;

    envelope.classList.add('open');

    sparkle(12);

    if (envelopePrompt) {
      envelopePrompt.textContent =
        'Une lettre écrite spécialement pour toi…';
    }

    if (letterTimer) {
      window.clearTimeout(letterTimer);
    }

    letterTimer = window.setTimeout(() => {
      finalLetter?.classList.add('visible');

      finalLetter?.setAttribute(
        'aria-hidden',
        'false'
      );

      restartButton?.classList.add('visible');

      sparkle(22);

    }, 850);
  });


  /* =========================================
     16. RESTART THE EXPERIENCE
  ========================================= */

  restartButton?.addEventListener('click', () => {
    if (letterTimer) {
      window.clearTimeout(letterTimer);

      letterTimer = null;
    }

    // Reset envelope.

    envelope?.classList.remove('open');

    letterOpened = false;

    // Hide letter.

    finalLetter?.classList.remove('visible');

    finalLetter?.setAttribute(
      'aria-hidden',
      'true'
    );

    // Hide restart button.

    restartButton.classList.remove('visible');

    // Reset envelope message.

    if (envelopePrompt) {
      envelopePrompt.textContent =
        'Une dernière chose… touche l’enveloppe pour ouvrir ta lettre.';
    }

    // Reset gift.

    giftButton?.classList.remove('open');

    giftOpened = false;

    // Reset audio position without autoplay.

    if (song) {
      song.pause();

      try {
        song.currentTime = 0;
      } catch (_) {
        // Metadata may not be available yet.
      }
    }

    // Reset scratch card.

    if (canvas) {
      canvas.style.pointerEvents = 'auto';
    }

    drawing = false;

    revealed = false;

    heartMask = null;

    lastPoint = null;

    sparkle(16);

    showScreen('screen-welcome');
  });


  /* =========================================
     17. KEYBOARD ACCESSIBILITY
  ========================================= */

  document.addEventListener('keydown', (event) => {
    if (lightbox.classList.contains('is-open')) {
      return;
    }

    if (event.key === 'Escape') {
      if (currentScreen === 'screen-memories') {
        // Leave the gallery screen unchanged.
      }
    }
  });


  /* =========================================
     18. INITIALIZATION
  ========================================= */

  // Prepare the photo gallery.

  animateMemoryPhotos();

  // Ensure the welcome screen is the initial screen.

  const initialScreen = screens.find((screen) => {
    return screen.classList.contains('active');
  });

  if (initialScreen) {
    currentScreen = initialScreen.id;
  }

})();