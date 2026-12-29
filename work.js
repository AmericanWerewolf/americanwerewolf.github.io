(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var carousels = document.querySelectorAll("[data-carousel]");

  function pauseVideo(video) {
    if (video && !video.paused) video.pause();
  }

  function pauseAllVideos(except) {
    document.querySelectorAll("video").forEach(function (video) {
      if (video !== except) pauseVideo(video);
    });
  }

  document.querySelectorAll("video").forEach(function (video) {
    video.addEventListener("play", function () {
      pauseAllVideos(video);
    });
  });

  if (!carousels.length) return;

  carousels.forEach(function (carousel) {
    var viewport = carousel.querySelector(".carousel-viewport");
    var track = carousel.querySelector(".carousel-track");
    var slides = Array.prototype.slice.call(carousel.querySelectorAll(".carousel-slide"));
    var prevBtn = carousel.querySelector(".carousel-prev");
    var nextBtn = carousel.querySelector(".carousel-next");
    var dotsWrap = carousel.querySelector(".carousel-dots");
    if (!viewport || !track || !slides.length) return;

    var index = 0;
    var scrollTimer = 0;

    slides.forEach(function (slide, i) {
      slide.setAttribute("aria-hidden", i === 0 ? "false" : "true");
      var dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", "Go to video " + (i + 1) + " of " + slides.length);
      if (i === 0) dot.setAttribute("aria-current", "true");
      dot.addEventListener("click", function () {
        goTo(i);
      });
      dotsWrap.appendChild(dot);
    });

    function slideWidth() {
      return viewport.clientWidth || 1;
    }

    function currentIndexFromScroll() {
      return Math.max(0, Math.min(slides.length - 1, Math.round(viewport.scrollLeft / slideWidth())));
    }

    function pauseOffscreen() {
      var view = viewport.getBoundingClientRect();
      slides.forEach(function (slide) {
        var rect = slide.getBoundingClientRect();
        var visible = Math.min(rect.right, view.right) - Math.max(rect.left, view.left);
        if (visible < rect.width * 0.55) {
          slide.querySelectorAll("video").forEach(pauseVideo);
        }
      });
    }

    function updateUi(nextIndex) {
      index = nextIndex;
      slides.forEach(function (slide, i) {
        slide.setAttribute("aria-hidden", i === index ? "false" : "true");
      });
      Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
        if (i === index) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      if (prevBtn) prevBtn.disabled = index === 0;
      if (nextBtn) nextBtn.disabled = index === slides.length - 1;
    }

    function goTo(nextIndex) {
      var clamped = Math.max(0, Math.min(slides.length - 1, nextIndex));
      viewport.scrollTo({
        left: clamped * slideWidth(),
        behavior: reduceMotion ? "auto" : "smooth"
      });
      pauseOffscreen();
      updateUi(clamped);
    }

    function onScroll() {
      pauseOffscreen();
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(function () {
        updateUi(currentIndexFromScroll());
        pauseOffscreen();
      }, 80);
    }

    viewport.addEventListener("scroll", onScroll, { passive: true });
    viewport.addEventListener("scrollend", function () {
      updateUi(currentIndexFromScroll());
      pauseOffscreen();
    });

    viewport.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(index - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(index + 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        goTo(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goTo(slides.length - 1);
      }
    });

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goTo(index - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goTo(index + 1);
      });
    }

    window.addEventListener("resize", function () {
      viewport.scrollTo({ left: index * slideWidth(), behavior: "auto" });
    });

    updateUi(0);
  });
})();
