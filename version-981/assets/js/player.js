(function () {
  function loadHls(done) {
    if (window.Hls) {
      done();
      return;
    }

    var existing = document.querySelector('script[data-hls-loader="true"]');

    if (existing) {
      existing.addEventListener("load", done, { once: true });
      existing.addEventListener("error", done, { once: true });
      return;
    }

    var script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/hls.js@1.5.18/dist/hls.min.js";
    script.async = true;
    script.setAttribute("data-hls-loader", "true");
    script.addEventListener("load", done, { once: true });
    script.addEventListener("error", done, { once: true });
    document.head.appendChild(script);
  }

  window.initializeMoviePlayer = function (videoId, triggerId, streamUrl) {
    var video = document.getElementById(videoId);
    var trigger = document.getElementById(triggerId);
    var attached = false;

    if (!video || !trigger || !streamUrl) {
      return;
    }

    function playVideo() {
      var playPromise = video.play();

      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () {});
      }
    }

    function attachStream() {
      if (attached) {
        playVideo();
        return;
      }

      attached = true;
      trigger.classList.add("is-hidden");

      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = streamUrl;
        playVideo();
        return;
      }

      loadHls(function () {
        if (window.Hls && window.Hls.isSupported()) {
          var hls = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true
          });

          hls.loadSource(streamUrl);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
            playVideo();
          });
          return;
        }

        video.src = streamUrl;
        playVideo();
      });
    }

    trigger.addEventListener("click", attachStream);

    video.addEventListener("click", function () {
      if (video.paused) {
        attachStream();
      }
    });
  };
})();
