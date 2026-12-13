/* Preview only: horizontal carousel for the product cards.
   No autoplay, ever: the row moves only when the reader asks it to. */
(function () {
    var root = document.querySelector("[data-carousel]");
    if (!root) return;
    var track = root.querySelector("[data-track]");
    if (!track) return;
    var prev = root.querySelector('[data-dir="prev"]');
    var next = root.querySelector('[data-dir="next"]');
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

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
    function move(dir) {
        var delta = stepSize() * (dir === "next" ? 1 : -1);
        if (rtl()) delta = -delta;
        track.scrollBy({
            left: delta,
            behavior: reduce.matches ? "auto" : "smooth"
        });
        // scroll events can be throttled while a smooth scroll settles;
        // re-check the ends shortly after so the buttons never stay wrong.
        window.setTimeout(sync, reduce.matches ? 60 : 500);
    }
    function sync() {
        var max = track.scrollWidth - track.clientWidth;
        var pos = Math.abs(track.scrollLeft);
        if (prev) prev.disabled = pos < 2;
        if (next) next.disabled = pos > max - 2 || max < 2;
    }
    if (prev) prev.addEventListener("click", function () { move("prev"); });
    if (next) next.addEventListener("click", function () { move("next"); });
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    if (reduce.addEventListener) reduce.addEventListener("change", sync);
    sync();
})();
