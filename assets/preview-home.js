/* Preview only: horizontal carousel for the product cards.
   It moves on its own, slowly, and only while nobody is reading or touching it:
   - pauses while the pointer is over the row or something inside it has focus
   - pauses after a touch or a manual swipe, and stays paused until the row
     leaves the screen
   - stops for good once the arrows are used
   - does not move at all under prefers-reduced-motion */
(function () {
    var root = document.querySelector("[data-carousel]");
    if (!root) return;
    var track = root.querySelector("[data-track]");
    if (!track) return;
    var prev = root.querySelector('[data-dir="prev"]');
    var next = root.querySelector('[data-dir="next"]');
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    var DELAY = 5500;
    var timer = null;
    var hovering = false;
    var focused = false;
    var held = false;
    var stopped = false;
    var inView = false;

    function gapSize() {
        var cs = getComputedStyle(track);
        var g = cs.columnGap || cs.gap || "12";
        return parseFloat(g) || 12;
    }
    function stepSize() {
        var card = track.querySelector(".ph-card");
        if (!card) return Math.round(track.clientWidth * 0.8);
        return Math.round(card.getBoundingClientRect().width + gapSize());
    }
    function rtl() {
        return getComputedStyle(track).direction === "rtl";
    }
    function maxScroll() {
        return track.scrollWidth - track.clientWidth;
    }
    function pos() {
        return Math.abs(track.scrollLeft);
    }
    function ease() {
        return reduce.matches ? "auto" : "smooth";
    }
    function sync() {
        var max = maxScroll();
        var p = pos();
        if (prev) prev.disabled = p < 2;
        if (next) next.disabled = p > max - 2 || max < 2;
    }

    function clearTimer() {
        if (timer) {
            window.clearTimeout(timer);
            timer = null;
        }
    }
    function canPlay() {
        return !stopped && !held && !hovering && !focused && inView &&
            !reduce.matches && !document.hidden && maxScroll() > 2;
    }
    function schedule() {
        clearTimer();
        if (canPlay()) timer = window.setTimeout(advance, DELAY);
    }
    function advance() {
        timer = null;
        if (!canPlay()) return;
        if (pos() >= maxScroll() - 2) {
            // back to the first card without a long scroll through the whole row
            track.scrollTo({ left: 0, behavior: "auto" });
        } else {
            track.scrollBy({
                left: stepSize() * (rtl() ? -1 : 1),
                behavior: ease()
            });
        }
        window.setTimeout(sync, reduce.matches ? 60 : 500);
        schedule();
    }

    function move(dir) {
        // the reader has taken over: no more autoplay on this page
        stopped = true;
        clearTimer();
        var delta = stepSize() * (dir === "next" ? 1 : -1);
        if (rtl()) delta = -delta;
        track.scrollBy({ left: delta, behavior: ease() });
        // scroll events can be throttled while a smooth scroll settles;
        // re-check the ends shortly after so the buttons never stay wrong.
        window.setTimeout(sync, reduce.matches ? 60 : 500);
    }

    if (prev) prev.addEventListener("click", function () { move("prev"); });
    if (next) next.addEventListener("click", function () { move("next"); });

    root.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "mouse") { hovering = true; clearTimer(); }
    });
    root.addEventListener("pointerleave", function (e) {
        if (e.pointerType === "mouse") { hovering = false; held = false; schedule(); }
    });
    root.addEventListener("focusin", function () { focused = true; clearTimer(); });
    root.addEventListener("focusout", function () { focused = false; schedule(); });
    root.addEventListener("touchstart", function () { held = true; clearTimer(); }, { passive: true });
    track.addEventListener("pointerdown", function () { held = true; clearTimer(); }, { passive: true });

    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);

    if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
            var e = entries[0];
            inView = e.isIntersecting && e.intersectionRatio >= 0.5;
            // the reader has moved on: a row left behind by a touch may move again
            if (!inView) held = false;
            schedule();
        }, { threshold: [0, 0.5] }).observe(root);
    } else {
        inView = true;
    }

    document.addEventListener("visibilitychange", schedule);
    if (reduce.addEventListener) {
        reduce.addEventListener("change", function () { sync(); schedule(); });
    }

    sync();
    schedule();
})();
