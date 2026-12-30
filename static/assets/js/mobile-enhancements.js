/* Mobile-only enhancements: scroll progress bar and auto-scrolling carousels. */
(function () {
  var mobileQuery = window.matchMedia("(max-width: 767px)");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll progress bar ---------- */
  if (!reduceMotion) {
    var bar = document.createElement("div");
    bar.className = "m-scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    var ticking = false;
    var updateBar = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = "scaleX(" + Math.min(1, Math.max(0, p)) + ")";
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateBar);
      }
    }, { passive: true });
    updateBar();
  }

  /* ---------- Carousels ([data-m-carousel]) ---------- */
  var GLIDE_MS = 1400; // slow, smooth glide between cards

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function initCarousel(track) {
    var slides = Array.prototype.slice.call(track.children);
    if (slides.length < 2) return;

    var interval = parseInt(track.getAttribute("data-interval"), 10) || 3600;
    var current = -1;
    var timer = null;
    var resumeTimer = null;
    var glideFrame = null;
    var gliding = false;
    var inView = false;

    // Dot indicators (hidden on desktop via CSS)
    var dots = document.createElement("div");
    dots.className = "m-dots";
    slides.forEach(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Show card " + (i + 1));
      b.addEventListener("click", function () {
        goTo(i);
        pauseThenResume();
      });
      dots.appendChild(b);
    });
    track.insertAdjacentElement("afterend", dots);

    function setActive(i) {
      if (i === current) return;
      current = i;
      slides.forEach(function (s, k) {
        s.classList.toggle("is-active", k === i);
      });
      Array.prototype.forEach.call(dots.children, function (d, k) {
        d.classList.toggle("is-active", k === i);
      });
    }

    function targetLeft(i) {
      var s = slides[i];
      var max = track.scrollWidth - track.clientWidth;
      var left = s.offsetLeft - (track.clientWidth - s.offsetWidth) / 2;
      return Math.max(0, Math.min(max, left));
    }

    function cancelGlide() {
      if (glideFrame) {
        window.cancelAnimationFrame(glideFrame);
        glideFrame = null;
      }
      gliding = false;
      track.classList.remove("is-gliding");
    }

    // Glide only the carousel horizontally (never the page), slowly and smoothly.
    function goTo(i) {
      setActive(i);
      var to = targetLeft(i);
      var from = track.scrollLeft;
      cancelGlide();
      if (reduceMotion || Math.abs(to - from) < 1) {
        track.scrollLeft = to;
        return;
      }
      gliding = true;
      track.classList.add("is-gliding");
      var start = null;
      function step(ts) {
        if (start === null) start = ts;
        var t = Math.min(1, (ts - start) / GLIDE_MS);
        track.scrollLeft = from + (to - from) * easeInOutCubic(t);
        if (t < 1) {
          glideFrame = window.requestAnimationFrame(step);
        } else {
          glideFrame = null;
          gliding = false;
          track.classList.remove("is-gliding");
        }
      }
      glideFrame = window.requestAnimationFrame(step);
    }

    // Work out which card is closest to the centre while the user swipes.
    function detectActive() {
      var center = track.scrollLeft + track.clientWidth / 2;
      var best = 0;
      var bestDist = Infinity;
      slides.forEach(function (s, k) {
        var d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - center);
        if (d < bestDist) {
          bestDist = d;
          best = k;
        }
      });
      setActive(best);
    }

    var scrollTick = false;
    track.addEventListener("scroll", function () {
      if (!mobileQuery.matches || gliding || scrollTick) return;
      scrollTick = true;
      window.requestAnimationFrame(function () {
        detectActive();
        scrollTick = false;
      });
    }, { passive: true });

    function start() {
      stop();
      if (reduceMotion || !mobileQuery.matches || !inView) return;
      timer = setInterval(function () {
        goTo((current + 1) % slides.length);
      }, interval);
    }
    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }
    function pauseThenResume() {
      stop();
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(start, 5000);
    }

    // Hand control to the user while they touch/swipe.
    function onUserStart() {
      stop();
      cancelGlide();
    }
    track.addEventListener("touchstart", onUserStart, { passive: true });
    track.addEventListener("touchend", pauseThenResume, { passive: true });
    track.addEventListener("pointerdown", onUserStart);
    track.addEventListener("pointerup", pauseThenResume);

    // Only auto-scroll while the carousel is on screen.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) start(); else stop();
      }, { threshold: 0.4 }).observe(track);
    } else {
      inView = true;
    }

    function onModeChange() {
      if (mobileQuery.matches) {
        detectActive();
        start();
      } else {
        stop();
        cancelGlide();
      }
    }
    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener("change", onModeChange);
    } else if (mobileQuery.addListener) {
      mobileQuery.addListener(onModeChange);
    }

    setActive(0);
    onModeChange();
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-m-carousel]"), initCarousel);
})();
