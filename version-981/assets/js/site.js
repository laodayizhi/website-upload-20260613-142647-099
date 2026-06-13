(function () {
  function selectAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  var menuButton = document.querySelector("[data-menu-toggle]");
  var mobileNav = document.querySelector("[data-mobile-nav]");

  if (menuButton && mobileNav) {
    menuButton.addEventListener("click", function () {
      mobileNav.classList.toggle("is-open");
    });
  }

  var slides = selectAll("[data-hero-slide]");
  var dots = selectAll("[data-hero-dot]");
  var current = 0;
  var timer = null;

  function showSlide(index) {
    if (!slides.length) {
      return;
    }

    current = (index + slides.length) % slides.length;

    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle("is-active", slideIndex === current);
    });

    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle("is-active", dotIndex === current);
    });
  }

  function startHeroTimer() {
    if (slides.length < 2) {
      return;
    }

    window.clearInterval(timer);
    timer = window.setInterval(function () {
      showSlide(current + 1);
    }, 5600);
  }

  selectAll("[data-hero-prev]").forEach(function (button) {
    button.addEventListener("click", function () {
      showSlide(current - 1);
      startHeroTimer();
    });
  });

  selectAll("[data-hero-next]").forEach(function (button) {
    button.addEventListener("click", function () {
      showSlide(current + 1);
      startHeroTimer();
    });
  });

  dots.forEach(function (dot, index) {
    dot.addEventListener("click", function () {
      showSlide(index);
      startHeroTimer();
    });
  });

  showSlide(0);
  startHeroTimer();

  function normalize(value) {
    return String(value || "").trim().toLowerCase();
  }

  function applyFilters(scope) {
    var queryInput = scope.querySelector("[data-local-search]");
    var regionInput = scope.querySelector("[data-region-filter]");
    var yearInput = scope.querySelector("[data-year-filter]");
    var typeInput = scope.querySelector("[data-type-filter]");
    var query = normalize(queryInput && queryInput.value);
    var region = normalize(regionInput && regionInput.value);
    var year = normalize(yearInput && yearInput.value);
    var type = normalize(typeInput && typeInput.value);

    selectAll("[data-card]", scope.parentNode).forEach(function (card) {
      var text = normalize([
        card.getAttribute("data-title"),
        card.getAttribute("data-region"),
        card.getAttribute("data-year"),
        card.getAttribute("data-genre"),
        card.getAttribute("data-type")
      ].join(" "));
      var matchesQuery = !query || text.indexOf(query) !== -1;
      var matchesRegion = !region || normalize(card.getAttribute("data-region")) === region;
      var matchesYear = !year || normalize(card.getAttribute("data-year")) === year;
      var matchesType = !type || normalize(card.getAttribute("data-type")) === type;

      card.classList.toggle("is-hidden", !(matchesQuery && matchesRegion && matchesYear && matchesType));
    });
  }

  selectAll("[data-filter-scope]").forEach(function (scope) {
    var inputs = selectAll("input, select", scope);

    inputs.forEach(function (input) {
      input.addEventListener("input", function () {
        applyFilters(scope);
      });
      input.addEventListener("change", function () {
        applyFilters(scope);
      });
    });

    var params = new URLSearchParams(window.location.search);
    var q = params.get("q");
    var queryInput = scope.querySelector("[data-local-search]");

    if (q && queryInput) {
      queryInput.value = q;
      applyFilters(scope);
    }
  });
})();
