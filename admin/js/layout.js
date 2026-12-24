/* Shared layout loader for GitHub Pages / static hosting. */
(async function loadLayout(){
  const page = document.body.dataset.page || location.pathname.split('/').pop();
  const title = document.body.dataset.title || document.title;
  async function inject(targetId, url){
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Tidak dapat memuatkan ${url} (${response.status})`);
    document.getElementById(targetId).innerHTML = await response.text();
  }
  try {
    await Promise.all([
      inject('sidebar-container', 'components/sidebar.html'),
      inject('header-container', 'components/header.html')
    ]);
    document.querySelectorAll('.nav-item').forEach(link => {
      const active = link.getAttribute('href') === page;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    const heading = document.querySelector('[data-header-title]');
    if (heading) heading.textContent = title;
  } catch (error) {
    console.error('PPAI layout:', error);
    const host = document.getElementById('header-container');
    if (host) host.innerHTML = '<div class="layout-error">Layout tidak dapat dimuatkan. Pastikan folder components dimuat naik bersama fail HTML.</div>';
  }
})();



/* =========================================
   PPAI RESPONSIVE MENU
========================================= */

(function () {
    "use strict";

    let menuAnimating = false;
    const animationDelay = 300;

    function getElements() {
        return {
            sidebar: document.querySelector("#sidebar-container .sidebar"),
            overlay: document.getElementById("sidebarOverlay"),
            button: document.getElementById("menuToggle")
        };
    }

    function closeSidebar() {
        const { sidebar, overlay, button } = getElements();

        if (sidebar) sidebar.classList.remove("active");
        if (overlay) overlay.classList.remove("active");

        if (button) {
            button.classList.remove("active", "hide-first");
            button.setAttribute("aria-expanded", "false");
        }

        document.body.style.overflow = "";
        menuAnimating = false;
    }

    function openSidebar() {
        const { sidebar, overlay, button } = getElements();

        if (!sidebar || !overlay || !button || menuAnimating) return;

        menuAnimating = true;

        // 1. Sembunyikan hamburger dahulu
        button.classList.add("hide-first");

        // 2. Selepas hamburger hilang, buka sidebar
        setTimeout(function () {

            sidebar.classList.add("active");
            overlay.classList.add("active");

            button.setAttribute("aria-expanded", "true");

            document.body.style.overflow = "hidden";

            // 3. Tukar ke active dan munculkan perlahan
            button.classList.add("active");

            requestAnimationFrame(function () {
                button.classList.remove("hide-first");
            });

            setTimeout(function () {
                menuAnimating = false;
            }, 400);

        }, animationDelay);
    }

    // Klik hamburger, overlay atau menu
    document.addEventListener("click", function (event) {

        const button = event.target.closest("#menuToggle");

        if (button) {
            if (menuAnimating) return;

            const { sidebar } = getElements();

            if (sidebar && sidebar.classList.contains("active")) {
                closeSidebar();
            } else {
                openSidebar();
            }

            return;
        }

        if (event.target.closest("#sidebarOverlay")) {
            closeSidebar();
            return;
        }

        if (event.target.closest("#sidebar-container .nav-item")) {
            closeSidebar();
        }
    });

    // Tutup dengan butang Escape
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeSidebar();
        }
    });

    // Tutup apabila kembali ke desktop
    window.addEventListener("resize", function () {
        if (window.innerWidth > 1024) {
            closeSidebar();
        }
    });

})();
