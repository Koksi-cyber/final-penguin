// Handle scroll reveal animations and generate floating triangles
document.addEventListener('DOMContentLoaded', () => {
  // Intersection Observer for revealing sections on scroll
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('show');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1
  });

  document.querySelectorAll('.hidden').forEach(section => {
    revealObserver.observe(section);
  });

  // Generate floating triangles in hero section
  const hero = document.querySelector('.hero');
  const colours = ['#3AA655', '#FB8C00', '#00796B', '#FFCC80', '#A5D6A7'];
  const numTriangles = 18;
  for (let i = 0; i < numTriangles; i++) {
    const tri = document.createElement('div');
    tri.classList.add('triangle');
    tri.style.left = Math.random() * 100 + '%';
    tri.style.animationDuration = (12 + Math.random() * 6) + 's';
    tri.style.animationDelay = (Math.random() * 6) + 's';
    tri.style.opacity = (0.4 + Math.random() * 0.5).toFixed(2);
    tri.style.borderBottomColor = colours[Math.floor(Math.random() * colours.length)];
    hero.appendChild(tri);
  }

  // Hamburger menu toggle
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('navMenu');
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navMenu.classList.toggle('open');
    });
  }

  /* ------------------------------------------------------------------
   * New preloader inspired by mr.html
   *
   * The overlay defined in index.html contains a card with floating ice
   * fragments, a percentage counter and a penguin that walks across the
   * loader twice. Once the progress reaches 100% the overlay fades away.
   */
  {
    const overlay = document.getElementById('preloader');
    const iceContainer = document.getElementById('preloader-ice');
    const percentEl = document.getElementById('loader-percent');
    const penguin = document.getElementById('loader-penguin');
    // Only proceed if all elements exist
    if (overlay && iceContainer && percentEl && penguin) {
      // Generate small falling ice shards in the loader overlay
      // Instead of static twinkles, each piece falls from above to below like snow.
      const iceSourcesSmall = [
        'assets/ice1.png',
        'assets/ice2.png',
        'assets/ice3.png',
        'assets/ice4.png'
      ];
      const iceCount = 40;
      for (let i = 0; i < iceCount; i++) {
        const img = document.createElement('img');
        img.src = iceSourcesSmall[Math.floor(Math.random() * iceSourcesSmall.length)];
        // Each ice shard starts slightly above the viewport and falls downward.
        img.style.left = Math.random() * 100 + '%';
        // start somewhere above the visible area to allow a smooth fall
        img.style.top = (-10 - Math.random() * 15) + '%';
        // Randomize size for variety
        const size = 8 + Math.random() * 16;
        img.style.width = size + 'px';
        img.style.height = size + 'px';
        // Apply falling animation; durations and delays are randomized so shards don't fall in sync.
        img.style.animationName = 'iceFall';
        img.style.animationTimingFunction = 'linear';
        img.style.animationIterationCount = 'infinite';
        img.style.animationDuration = (6 + Math.random() * 4) + 's';
        // Negative delay to spread out starting positions
        img.style.animationDelay = (-Math.random() * 6) + 's';
        img.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2);
        iceContainer.appendChild(img);
      }

      // Duration (ms) for the entire loader; penguin will move across twice
      const totalDuration = 12000; // 12 seconds
      // Compute progress increment per interval
      const interval = 80; // ms between updates
      const steps = totalDuration / interval;
      const progressIncrement = 100 / steps;
      let progress = 0;
      // Set CSS custom property on penguin for animation duration.
      // We want the penguin to cross the card twice before the loader completes,
      // so each iteration of the animation should last half of the total duration.
      const penguinCycle = totalDuration / 2; // ms per left-to-right traversal
      penguin.style.setProperty('--penguin-duration', (penguinCycle / 1000) + 's');

      // Set up circular progress ring. The ring consists of an SVG circle with
      // a stroke-dasharray equal to its circumference. By reducing the
      // dashoffset relative to progress we animate the arc. We compute the
      // circumference here so we can update the offset quickly in the timer.
      const progressArcEl = document.getElementById('progressArc');
      let ringCircumference = 0;
      if (progressArcEl) {
        const r = parseFloat(progressArcEl.getAttribute('r'));
        ringCircumference = 2 * Math.PI * r;
        // initialize dasharray and offset to full circle
        progressArcEl.style.strokeDasharray = ringCircumference;
        progressArcEl.style.strokeDashoffset = ringCircumference;
      }
      // Kick off progress updates
      const timer = setInterval(() => {
        progress += progressIncrement;
        if (progress >= 100) {
          progress = 100;
          clearInterval(timer);
          // Fade out overlay after a short delay to allow the final frame of the animation
          setTimeout(() => {
            overlay.classList.add('hide');
            overlay.setAttribute('aria-busy', 'false');
          }, 200);
        }
        // Update numeric percent text
        percentEl.textContent = Math.round(progress) + '%';
        // Update the circular progress arc if present
        if (progressArcEl && ringCircumference) {
          const offset = ringCircumference * (1 - progress / 100);
          progressArcEl.style.strokeDashoffset = offset;
        }
      }, interval);
    }
  }

  /* Falling ice effect on .hero hover or scroll */
  const heroEl = document.querySelector('.hero');
  let iceStarted = false;
  if (heroEl) {
    const iceSources = [
      'assets/ice1.png',
      'assets/ice2.png',
      'assets/ice3.png',
      'assets/ice4.png'
    ];

    // Load mp3 files from the sound folder. When a falling ice chunk is clicked
    // one of these will play. We precreate Audio objects so they can be
    // triggered without user gesture restrictions on mobile.
    const soundSources = [
      'sound/ElevenLabs_2025-08-24T11_27_28_Charlie_pre_sp100_s50_sb75_se0_b_m2.mp3',
      'sound/ElevenLabs_2025-08-24T11_28_15_Charlie_pre_sp100_s50_sb75_se0_b_m2.mp3',
      'sound/ElevenLabs_2025-08-24T11_29_58_Charlie_pre_sp100_s50_sb75_se0_b_m2.mp3',
      'sound/ElevenLabs_2025-08-24T11_30_30_Charlie_pre_sp100_s50_sb75_se0_b_m2.mp3',
      'sound/ElevenLabs_2025-08-24T11_31_20_Callum_pre_sp100_s50_sb75_se21_b_m2.mp3',
      'sound/ElevenLabs_2025-08-24T11_31_56_Callum_pre_sp100_s50_sb75_se21_b_m2.mp3',
      'sound/ElevenLabs_2025-08-24T11_33_05_Brian_pre_sp100_s50_sb75_se0_b_m2.mp3',
      'sound/ElevenLabs_2025-08-24T11_33_32_Brian_pre_sp100_s50_sb75_se0_b_m2.mp3'
    ];
    const soundObjects = soundSources.map(src => {
      const audio = new Audio(src);
      audio.preload = 'auto';
      return audio;
    });
    function playRandomSound() {
      const audio = soundObjects[Math.floor(Math.random() * soundObjects.length)];
      try {
        audio.currentTime = 0;
        audio.play();
      } catch (err) {
        // ignore playback errors silently
      }
    }

    function createFallingIce() {
      const img = document.createElement('img');
      img.src = iceSources[Math.floor(Math.random() * iceSources.length)];
      img.classList.add('falling-ice');
      img.style.left = Math.random() * 100 + 'vw';
      // Extend the duration to slow down the falling speed by roughly 50%.
      // The original durations ranged from 10–16 seconds; multiplying by 2
      // reduces the speed by half (longer animation duration).
      const dur = (10 + Math.random() * 6) * 2;
      img.style.animationDuration = dur + 's';
      const size = 20 + Math.random() * 16;
      img.style.width = size + 'px';
      img.style.height = size + 'px';
      // Enable pointer events and show cursor so the ice is clickable
      img.style.pointerEvents = 'auto';
      img.style.cursor = 'pointer';
      // Play a random sound when this ice chunk is clicked
      img.addEventListener('click', () => {
        if (playRandomSound) {
          playRandomSound();
        }
      });
      document.body.appendChild(img);
      // Remove the element after it falls off screen; the removal delay
      // matches the longer duration so slower animations have time to complete.
      setTimeout(() => img.remove(), dur * 1000 + 1000);
    }

    function startIceRain() {
      if (iceStarted) return;
      iceStarted = true;
      for (let i = 0; i < 8; i++) createFallingIce();
      setInterval(createFallingIce, 2000);
    }

    heroEl.addEventListener('mouseenter', startIceRain);
    window.addEventListener('scroll', () => {
      const rect = heroEl.getBoundingClientRect();
      if (rect.top < window.innerHeight && !iceStarted) {
        startIceRain();
      }
    });
  }

  /* Copy CA button functionality */
  const copyBtn = document.getElementById('copyBtn');
  const contractAddressEl = document.getElementById('contract-address');
  const copyFeedback = document.getElementById('copy-feedback');
  if (copyBtn && contractAddressEl && copyFeedback) {
    copyBtn.addEventListener('click', () => {
      const text = contractAddressEl.textContent.trim();
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
          copyFeedback.classList.add('show');
          setTimeout(() => copyFeedback.classList.remove('show'), 2000);
        });
      }
    });
  }

  // Copy functionality for the hero copy button
  const copyBtnHero = document.getElementById('copyBtnHero');
  const contractAddressHero = document.getElementById('contract-address-hero');
  const copyFeedbackHero = document.getElementById('copy-feedback-hero');
  if (copyBtnHero && contractAddressHero && copyFeedbackHero) {
    copyBtnHero.addEventListener('click', () => {
      const text = contractAddressHero.textContent.trim();
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
          copyFeedbackHero.classList.add('show');
          setTimeout(() => copyFeedbackHero.classList.remove('show'), 2000);
        });
      }
    });
  }
});
