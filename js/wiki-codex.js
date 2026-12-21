
(function () {
    "use strict";

    const data = window.ARCHIVE_WIKI?.articles || [];
    const rendered = window.ARCHIVE_WIKI_RENDERED || {};
    const BASE = "https://voidforge-bastion.fandom.com";

    const gallery = document.getElementById("bastion-gallery");
    const galleryBtn = document.querySelector(
        '[data-subtab="bastion-gallery"]'
    );

    if (!gallery || !galleryBtn || !data.length) {
        console.warn("CP010: Wiki initialization failed");
        return;
    }

    if (document.getElementById("bastion-wiki")) return;

    const nav = galleryBtn.parentElement;

    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = galleryBtn.className;
    tab.classList.remove("active", "selected");
    tab.dataset.subtab = "bastion-wiki";
    tab.textContent = "[ WIKI CODEX ]";
    galleryBtn.after(tab);

    const panel = document.createElement("div");
    panel.id = "bastion-wiki";
    panel.className = "subtab-panel";
    panel.style.display = "none";

    panel.innerHTML = `
      <section class="panel wc-panel">
        <h2>WIKI CODEX</h2>
        <p>NOOSPHERIC KNOWLEDGE REGISTRY</p>

        <input id="wc-search"
               class="boot-input"
               placeholder="Search archive records..."
               aria-label="Search Wiki Codex">

        <p id="wc-count"></p>
        <div id="wc-list" class="wc-list"></div>

        <article id="wc-view"
                 class="prose-container wc-view">
        </article>
      </section>
    `;

    gallery.after(panel);

    const list = panel.querySelector("#wc-list");
    const view = panel.querySelector("#wc-view");
    const search = panel.querySelector("#wc-search");
    const count = panel.querySelector("#wc-count");

    const normalize = s => String(s)
        .replaceAll("_", " ").trim().toLowerCase();

    function openArticle(item) {
        view.replaceChildren();
        view.classList.toggle(
            "wc-classified", item.title === "???"
        );

        const heading = document.createElement("h2");
        heading.textContent = item.title;
        view.append(heading);

        const source = document.createElement("a");
        source.href = BASE + "/wiki/" +
            encodeURIComponent(item.title.replaceAll(" ", "_"));
        source.target = "_blank";
        source.rel = "noopener noreferrer";
        source.textContent = "[ OPEN ORIGINAL FANDOM RECORD ]";
        view.append(source);

        const body = document.createElement("div");
        const record = rendered[item.title];

        if (record && record.revid === item.revid) {
            body.innerHTML = record.html;
        } else {
            const raw = document.createElement("pre");
            raw.textContent = item.wikitext || "";
            body.append(raw);
        }

        view.append(body);

        for (const link of body.querySelectorAll("a[href]")) {
            try {
                const url = new URL(link.href);

                if (url.origin === BASE &&
                    url.pathname.startsWith("/wiki/")) {

                    const name = normalize(
                        decodeURIComponent(url.pathname.slice(6))
                    );

                    const target = data.find(
                        x => normalize(x.title) === name
                    );

                    if (target) {
                        link.addEventListener("click", e => {
                            e.preventDefault();
                            openArticle(target);
                        });
                    }
                }

                link.target = "_blank";
                link.rel = "noopener noreferrer";
            } catch (_) {
                link.removeAttribute("href");
            }
        }

        view.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    function paint(query = "") {
        const kw = normalize(query);
        const rows = data.filter(x =>
            normalize(x.title).includes(kw) ||
            normalize(x.wikitext || "").includes(kw)
        );

        list.replaceChildren();
        count.textContent = rows.length + " / " +
                            data.length + " RECORDS";

        for (const item of rows) {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "nav-btn";
            button.textContent = item.title === "???"
                ? "??? // CLASSIFIED"
                : item.title;

            button.addEventListener("click", () =>
                openArticle(item)
            );

            list.append(button);
        }
    }

    search.addEventListener("input", () => paint(search.value));

    const nativeButtons = [...nav.querySelectorAll(
        "[data-subtab]"
    )].filter(b => b !== tab);

    let activeBefore = [];

    function closeWiki() {
        panel.style.display = "none";
        tab.classList.remove("active");

        document.querySelectorAll(
            "[data-wc-hidden]"
        ).forEach(el => el.removeAttribute("data-wc-hidden"));

        for (const b of activeBefore) {
            b.classList.add("active");
        }

        activeBefore = [];
    }

    nav.addEventListener("click", e => {
        const selected = e.target.closest("[data-subtab]");
        if (!selected) return;

        if (selected === tab) {
            e.preventDefault();
            e.stopImmediatePropagation();

            if (panel.style.display !== "none") return;

            activeBefore = nativeButtons.filter(
                b => b.classList.contains("active")
            );

            for (const b of nativeButtons) {
                b.classList.remove("active");

                const p = document.getElementById(
                    b.dataset.subtab
                );

                if (p) p.setAttribute("data-wc-hidden", "");
            }

            panel.style.display = "block";
            tab.classList.add("active");
            paint(search.value);

        } else {
            closeWiki();
        }

    }, true);

    paint();

    console.log("CP010-A: Wiki Codex ready,", data.length, "records");
})();


/* CP010-A.2 TABLE ADAPTER */
(function () {
    function adapt() {
        const root = document.getElementById("bastion-wiki");
        if (!root) return;

        function updateTables() {
            root.querySelectorAll("table").forEach(table => {
                if (table.dataset.vfbAdapted) return;

                const rows = Array.from(table.rows);
                if (!rows.length) return;

                const head = rows[0];
                const cells = Array.from(head.cells);

                const validHeader =
                    cells.length >= 2 &&
                    cells.every(c =>
                        c.tagName === "TH" &&
                        c.colSpan === 1 &&
                        c.rowSpan === 1
                    );

                if (validHeader) {
                    const labels = cells.map(c =>
                        c.textContent.trim()
                    );

                    const bodyRows = rows.slice(1);

                    const regular = bodyRows.length > 0 &&
                        bodyRows.every(row =>
                            row.cells.length === labels.length &&
                            Array.from(row.cells).every(c =>
                                c.tagName === "TD" &&
                                c.colSpan === 1 &&
                                c.rowSpan === 1
                            )
                        );

                    if (regular) {
                        head.dataset.vfbHeading = "true";

                        bodyRows.forEach(row => {
                            Array.from(row.cells).forEach((c,i) => {
                                c.dataset.vfbLabel = labels[i];
                            });
                        });
                    }
                }

                table.dataset.vfbAdapted = "true";
            });
        }

        updateTables();

        new MutationObserver(updateTables).observe(root, {
            childList: true,
            subtree: true
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", adapt);
    } else {
        adapt();
    }
})();
