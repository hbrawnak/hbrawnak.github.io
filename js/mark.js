// Draggable dots in the :// mark. Each dot springs back when released.
(function () {
    var svg = document.querySelector('.site_mark svg');
    if (!svg) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var LIMIT = 260;

    Array.prototype.forEach.call(svg.querySelectorAll('.drag_dot'), function (dot) {
        var bx = +dot.getAttribute('cx'), by = +dot.getAttribute('cy');
        var x = 0, y = 0, vx = 0, vy = 0, sx = 0, sy = 0, dragging = false, raf = null;

        function toSvg(e) {
            var pt = svg.createSVGPoint();
            pt.x = e.clientX; pt.y = e.clientY;
            return pt.matrixTransform(svg.getScreenCTM().inverse());
        }
        function draw() {
            dot.setAttribute('cx', bx + x);
            dot.setAttribute('cy', by + y);
        }
        function spring() {
            vx = (vx - x * 0.14) * 0.78;
            vy = (vy - y * 0.14) * 0.78;
            x += vx; y += vy;
            if (Math.abs(x) < 0.3 && Math.abs(y) < 0.3 && Math.abs(vx) < 0.3 && Math.abs(vy) < 0.3) {
                x = y = vx = vy = 0; draw(); raf = null; return;
            }
            draw();
            raf = requestAnimationFrame(spring);
        }

        dot.addEventListener('pointerdown', function (e) {
            e.preventDefault();
            if (raf) { cancelAnimationFrame(raf); raf = null; }
            dragging = true;
            dot.setPointerCapture(e.pointerId);
            dot.classList.add('is_dragging');
            var p = toSvg(e);
            sx = p.x - x; sy = p.y - y;
        });
        dot.addEventListener('pointermove', function (e) {
            if (!dragging) return;
            var p = toSvg(e);
            x = p.x - sx; y = p.y - sy;
            var d = Math.sqrt(x * x + y * y);
            if (d > LIMIT) { x = x / d * LIMIT; y = y / d * LIMIT; }
            draw();
        });
        function release() {
            if (!dragging) return;
            dragging = false;
            dot.classList.remove('is_dragging');
            vx = vy = 0;
            if (reduce) { x = y = 0; draw(); return; }
            raf = requestAnimationFrame(spring);
        }
        dot.addEventListener('pointerup', release);
        dot.addEventListener('pointercancel', release);
    });
})();
