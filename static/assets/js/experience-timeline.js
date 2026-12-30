/* Experience timeline: scroll reveal, progress line, and card spotlight. */
(function () {
  var timeline = document.querySelector("[data-exp-timeline]");
  if (!timeline) return;

  var items = timeline.querySelectorAll("[data-exp-reveal]");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Index tech tags so CSS can stagger their entrance.
  timeline.querySelectorAll(".exp-card__tags").forEach(function (list) {
    Array.prototype.forEach.call(list.children, function (li, i) {
      li.style.setProperty("--i", i);
    });
  });

  // Reveal cards as they enter the viewport.
  if (!reduceMotion && "IntersectionObserver" in window) {
    timeline.classList.add("exp-js");
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    items.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    items.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // Fill the vertical line as the user scrolls through the timeline.
  function updateProgress() {
    if (reduceMotion) {
      timeline.style.setProperty("--exp-progress", 1);
      return;
    }
    var rect = timeline.getBoundingClientRect();
    var p = (window.innerHeight * 0.6 - rect.top) / rect.height;
    timeline.style.setProperty("--exp-progress", Math.max(0, Math.min(1, p)));
  }
  var ticking = false;
  window.addEventListener(
    "scroll",
    function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        updateProgress();
        ticking = false;
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", updateProgress);
  updateProgress();

  // Spotlight glow that follows the pointer on each card.
  timeline.querySelectorAll(".exp-card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });
})();
