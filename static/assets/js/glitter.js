/* Fix for the theme's ".tmponhover" glow (e.g. Education cards).
   The theme uses e.pageX/Y - element.offsetLeft/Top, which is only correct when the card's
   offset parent is the page. Sections are now position:relative (for the glitter layer), so
   measure against the card's on-screen box instead. Listening on the document means this
   runs after the theme's own handler and always wins. */
(function () {
  document.addEventListener("mousemove", function (e) {
    var card = e.target.closest && e.target.closest(".tmponhover");
    if (!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty("--x", e.clientX - r.left + "px");
    card.style.setProperty("--y", e.clientY - r.top + "px");
  }, { passive: true });
})();

/* Desktop-only glitter: twinkling sparkles behind the content of each section. */
(function () {
  var desktop = window.matchMedia("(min-width: 992px)");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  // The hero banner is left out on purpose: its big background text uses a negative
  // z-index, and isolating that section would change how it is layered.
  var SECTION_SELECTOR = [
    ".service-area",
    ".counter-area",
    ".tmp-skill-area",
    ".education-experience",
    ".our-supported-company-area",
    ".get-in-touch-area",
    ".fl-section",
    ".footer-area"
  ].join(",");

  var COLORS = ["#ffffff", "#ff014f", "#ffd166", "#ff7ab6", "#b388ff"];
  var built = false;

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function build() {
    if (built) return;
    built = true;

    var sections = document.querySelectorAll(SECTION_SELECTOR);
    var observer = "IntersectionObserver" in window
      ? new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            entry.target.classList.toggle("glitter-paused", !entry.isIntersecting);
          });
        }, { rootMargin: "100px 0px" })
      : null;

    sections.forEach(function (section) {
      if (section.querySelector(":scope > .glitter-layer")) return;
      if (getComputedStyle(section).position === "static") {
        section.style.position = "relative";
      }
      section.classList.add("has-glitter");

      var layer = document.createElement("div");
      layer.className = "glitter-layer";
      layer.setAttribute("aria-hidden", "true");

      // Roughly one sparkle per 90,000px² of section, between 10 and 22.
      var area = section.offsetWidth * section.offsetHeight;
      var count = Math.max(10, Math.min(22, Math.round(area / 90000)));

      for (var i = 0; i < count; i++) {
        var s = document.createElement("span");
        var isStar = Math.random() < 0.45;
        s.className = "glitter " + (isStar ? "glitter--star" : "glitter--dot");
        var size = isStar ? rand(8, 16) : rand(2, 5);
        s.style.left = rand(2, 98).toFixed(2) + "%";
        s.style.top = rand(4, 96).toFixed(2) + "%";
        s.style.width = size.toFixed(1) + "px";
        s.style.height = size.toFixed(1) + "px";
        s.style.setProperty("--g-color", COLORS[Math.floor(Math.random() * COLORS.length)]);
        s.style.setProperty("--g-dur", rand(2.4, 5.2).toFixed(2) + "s");
        s.style.setProperty("--g-delay", (-rand(0, 5)).toFixed(2) + "s");
        s.style.setProperty("--g-drift", rand(-14, 14).toFixed(1) + "px");
        layer.appendChild(s);
      }

      section.insertBefore(layer, section.firstChild);
      if (observer) observer.observe(section);
    });
  }

  if (desktop.matches) build();
  var onChange = function (e) {
    if (e.matches) build();
  };
  if (desktop.addEventListener) desktop.addEventListener("change", onChange);
  else if (desktop.addListener) desktop.addListener(onChange);
})();
