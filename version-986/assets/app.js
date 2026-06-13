(function () {
  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function normalized(value) {
    return String(value || '').trim().toLowerCase();
  }

  function setupMobileNav() {
    var toggle = qs('[data-mobile-toggle]');
    var nav = qs('[data-mobile-nav]');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
  }

  function setupHero() {
    var hero = qs('[data-hero]');
    if (!hero) return;
    var panels = qsa('.hero-panel', hero);
    var dots = qsa('[data-hero-dot]', hero);
    var current = 0;
    function activate(index) {
      current = index % panels.length;
      panels.forEach(function (panel, i) {
        panel.classList.toggle('active', i === current);
      });
      dots.forEach(function (dot, i) {
        dot.classList.toggle('active', i === current);
      });
    }
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () {
        activate(i);
      });
    });
    if (panels.length) {
      activate(0);
      setInterval(function () {
        activate(current + 1);
      }, 5200);
    }
  }

  function setupFilters() {
    var input = qs('[data-filter-input]');
    var year = qs('[data-filter-year]');
    var sort = qs('[data-sort-select]');
    var grid = qs('[data-filter-count]');
    if (!grid) return;
    var cards = qsa('[data-filter-card]', grid);
    var empty = qs('[data-empty-state]');
    var params = new URLSearchParams(window.location.search);
    var query = params.get('q');
    if (query && input) input.value = query;

    function applySort() {
      if (!sort) return;
      var value = sort.value;
      var sorted = cards.slice();
      if (value === 'year-desc') {
        sorted.sort(function (a, b) {
          return normalized(b.dataset.year).localeCompare(normalized(a.dataset.year), 'zh-Hans-CN');
        });
      }
      if (value === 'title-asc') {
        sorted.sort(function (a, b) {
          return normalized(a.dataset.title).localeCompare(normalized(b.dataset.title), 'zh-Hans-CN');
        });
      }
      sorted.forEach(function (card) {
        grid.appendChild(card);
      });
    }

    function applyFilter() {
      var keyword = normalized(input ? input.value : '');
      var yearValue = normalized(year ? year.value : '');
      var visible = 0;
      cards.forEach(function (card) {
        var blob = normalized([
          card.dataset.title,
          card.dataset.region,
          card.dataset.genre,
          card.dataset.type,
          card.dataset.year
        ].join(' '));
        var matched = (!keyword || blob.indexOf(keyword) !== -1) && (!yearValue || normalized(card.dataset.year) === yearValue);
        card.style.display = matched ? '' : 'none';
        if (matched) visible += 1;
      });
      if (empty) empty.classList.toggle('show', visible === 0);
    }

    if (input) input.addEventListener('input', applyFilter);
    if (year) year.addEventListener('change', applyFilter);
    if (sort) sort.addEventListener('change', function () {
      applySort();
      applyFilter();
    });
    applySort();
    applyFilter();
  }

  function setupSidePlay() {
    var button = qs('[data-side-play]');
    if (!button) return;
    button.addEventListener('click', function () {
      var overlay = qs('[data-player-overlay]');
      if (overlay) overlay.click();
    });
  }

  window.startMoviePlayer = function (streamUrl) {
    var video = qs('[data-player-video]');
    var overlay = qs('[data-player-overlay]');
    if (!video || !streamUrl) return;
    var prepared = false;
    function prepareAndPlay() {
      if (overlay) overlay.classList.add('is-hidden');
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        if (!video.getAttribute('src')) video.setAttribute('src', streamUrl);
        video.play().catch(function () {});
        return;
      }
      if (window.Hls && window.Hls.isSupported()) {
        if (!prepared) {
          var hls = new window.Hls();
          hls.loadSource(streamUrl);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
            video.play().catch(function () {});
          });
          prepared = true;
        } else {
          video.play().catch(function () {});
        }
        return;
      }
      if (!video.getAttribute('src')) video.setAttribute('src', streamUrl);
      video.play().catch(function () {});
    }
    if (overlay) overlay.addEventListener('click', prepareAndPlay);
    video.addEventListener('click', function () {
      if (video.paused) prepareAndPlay();
    });
    video.addEventListener('play', function () {
      if (overlay) overlay.classList.add('is-hidden');
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    setupMobileNav();
    setupHero();
    setupFilters();
    setupSidePlay();
  });
})();
