
/* Shared layout loader for GitHub Pages / static hosting. */
(async function loadLayout() {
    const page = document.body.dataset.page || location.pathname.split('/').pop();
    const title = document.body.dataset.title || document.title;

    async function inject(targetId, url) {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Tidak dapat memuatkan ${url} (${response.status})`);
        }

        document.getElementById(targetId).innerHTML = await response.text();
    }

    try {
        await Promise.all([
            inject('sidebar-container', 'components/sidebar.html'),
            inject('header-container', 'components/header.html')
        ]);

        // Tetapkan menu aktif
        document.querySelectorAll('.nav-item').forEach(link => {
            const active = link.getAttribute('href') === page;

            link.classList.toggle('active', active);

            if (active) {
                link.setAttribute('aria-current', 'page');
            } else {
                link.removeAttribute('aria-current');
            }
        });

        // Tetapkan tajuk halaman
        const heading = document.querySelector('[data-header-title]');

        if (heading) {
            heading.textContent = title;
        }

    } catch (error) {
        console.error('PPAI layout:', error);

        const host = document.getElementById('header-container');

        if (host) {
            host.innerHTML =
                '<div class="layout-error">Layout tidak dapat dimuatkan. Pastikan folder components dimuat naik bersama fail HTML.</div>';
        }
    }
})();


/* =========================================
   PPAI RESPONSIVE MENU
   Hamburger di header
   Button close di dalam sidebar
========================================= */

(function () {
    "use strict";

    let menuAnimating = false;
    const animationDelay = 300;

    function getElements() {
        return {
            sidebar: document.querySelector("#sidebar-container .sidebar"),
            overlay: document.getElementById("sidebarOverlay"),
            button: document.getElementById("menuToggle"),
            closeButton: document.getElementById("sidebarCloseBtn")
        };
    }

    // TUTUP SIDEBAR
    function closeSidebar() {
        const { sidebar, overlay, button } = getElements();

        if (sidebar) {
            sidebar.classList.remove("active");
        }

        if (overlay) {
            overlay.classList.remove("active");
        }

        if (button) {
            button.classList.remove("active", "hide-first");
            button.setAttribute("aria-expanded", "false");
        }

        document.body.style.overflow = "";

        menuAnimating = false;
    }

    // BUKA SIDEBAR
    function openSidebar() {
        const { sidebar, overlay, button } = getElements();

        if (!sidebar || !overlay || !button || menuAnimating) {
            return;
        }

        menuAnimating = true;

        // Sembunyikan hamburger
        button.classList.add("hide-first");

        setTimeout(function () {

            // Paparkan sidebar
            sidebar.classList.add("active");
            overlay.classList.add("active");

            // Kekalkan hamburger tersembunyi
            button.classList.remove("active");
            button.classList.add("hide-first");

            button.setAttribute("aria-expanded", "true");

            document.body.style.overflow = "hidden";

            menuAnimating = false;

        }, animationDelay);
    }

    // EVENT CLICK
    document.addEventListener("click", function (event) {

        // 1. BUTTON HAMBURGER - BUKA SIDEBAR
        const menuButton = event.target.closest("#menuToggle");

        if (menuButton) {
            if (menuAnimating) return;

            const { sidebar } = getElements();

            if (sidebar && sidebar.classList.contains("active")) {
                closeSidebar();
            } else {
                openSidebar();
            }

            return;
        }

        // 2. BUTTON CLOSE DALAM SIDEBAR
        const closeButton = event.target.closest("#sidebarCloseBtn");

        if (closeButton) {
            closeSidebar();
            return;
        }

        // 3. KLIK OVERLAY - TUTUP SIDEBAR
        if (event.target.closest("#sidebarOverlay")) {
            closeSidebar();
            return;
        }

        // 4. KLIK MENU - TUTUP SIDEBAR
        if (event.target.closest("#sidebar-container .nav-item")) {
            closeSidebar();
            return;
        }

    });

    // TUTUP DENGAN ESCAPE
    document.addEventListener("keydown", function (event) {

        if (event.key === "Escape") {
            closeSidebar();
        }

    });

    // TUTUP APABILA KEMBALI KE DESKTOP
    window.addEventListener("resize", function () {

        if (window.innerWidth > 1024) {
            closeSidebar();
        }

    });

})();
