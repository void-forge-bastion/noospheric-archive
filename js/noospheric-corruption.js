
(function () {
    "use strict";

    function init() {
        const viewer = document.getElementById(
            "wiki-codex-viewer"
        );

        if (!viewer) return false;

        if (document.getElementById(
            "vfb-security-interdiction"
        )) return true;

        const panel = document.createElement("section");

        panel.id = "vfb-security-interdiction";
        panel.hidden = true;

        panel.innerHTML = `
            <div class="nc-header">
                ++ NOOSPHERIC SECURITY INTERDICTION ++
            </div>

            <div class="nc-denied">
                ACCESS DENIED
            </div>

            <div class="nc-clearance">
                VERMILION-OMEGA // ARCH-MAGOS EYES ONLY
            </div>

            <div class="nc-log">
                ARCHIVE: MANIPLE IV<br>
                DISPLAY INTEGRITY:
                <span class="nc-integrity">CORRUPTED</span><br>
                CHECKSUM:
                <span class="nc-checksum">NaN</span><br>
                ASSET IDENTIFIERS:
                <span class="nc-redacted">████████</span><br>
                CLEARANCE: INSUFFICIENT
            </div>

            <div class="nc-error" role="status">
                ERR_0x00FF // RECORD SEALED
            </div>

            <button type="button" class="nc-reconstruct">
                [ RECONSTRUCT DISPLAY ]
            </button>

            <div class="nc-caption">
                Fictional archive security simulation.
            </div>
        `;

        viewer.before(panel);

        const error = panel.querySelector(".nc-error");
        const integrity = panel.querySelector(".nc-integrity");
        const checksum = panel.querySelector(".nc-checksum");
        const button = panel.querySelector(".nc-reconstruct");

        function reset() {
            panel.dataset.reconstructed = "false";
            integrity.textContent = "CORRUPTED";
            checksum.textContent = "NaN";
            error.textContent = "ERR_0x00FF // RECORD SEALED";
            button.textContent = "[ RECONSTRUCT DISPLAY ]";
            button.disabled = false;
        }

        function isClassified() {
            const heading = viewer.querySelector("h1,h2,h3");

            if (heading &&
                heading.textContent.trim() === "???") {
                return true;
            }

            const original = Array.from(
                viewer.querySelectorAll("a[href]")
            ).find(a =>
                /original fandom record/i.test(
                    a.textContent
                )
            );

            if (!original) return false;

            try {
                const url = new URL(
                    original.href,
                    document.baseURI
                );

                return decodeURIComponent(
                    url.pathname
                ).replace(/\/$/, "").endsWith("/wiki/???");

            } catch (_) {
                return false;
            }
        }

        let previous = null;

        function update() {
            const classified = isClassified();

            panel.hidden = !classified;

            if (classified !== previous) {
                reset();
                previous = classified;
            }
        }

        button.addEventListener("click", () => {
            panel.dataset.reconstructed = "true";
            integrity.textContent = "DISPLAY RESTORED";
            checksum.textContent = "[ SEALED ]";
            error.textContent =
                "RECONSTRUCTION COMPLETE // ACCESS STILL DENIED";
            button.textContent = "[ RECORD REMAINS SEALED ]";
            button.disabled = true;
        });

        new MutationObserver(update).observe(viewer, {
            childList: true,
            subtree: true,
            characterData: true
        });

        update();
        return true;
    }

    function start() {
        if (init()) return;

        const observer = new MutationObserver(() => {
            if (init()) observer.disconnect();
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        setTimeout(() => observer.disconnect(), 10000);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
