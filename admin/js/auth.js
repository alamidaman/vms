
/*
 * PPAI Authentication
 * Fail: js/auth.js
 *
 * Elemen pilihan:
 *   #headerUserName - Nama pengguna pada header
 *   #welcome        - Ucapan selamat datang (lama)
 *   #details        - Maklumat username dan peranan
 *   #status         - Status login
 *
 * Butang logout:
 *   #logoutBtn      - ID logout baharu
 *   #logout         - ID logout lama
 */

(function (window, document) {
    "use strict";

    const CONFIG = {
        GAS_URL: "https://script.google.com/macros/s/AKfycbx9oBehFO9PApRCvdLTl7adSc4VRKfGvGOHJ5LsAVdnzQXEif0caZA_MJOZX3qKLFmLIA/exec",
        LOGIN_URL: "https://alamidaman.github.io/vms/admin/",
        TOKEN_KEY: "PPAI_SESSION_TOKEN",
        REQUEST_TIMEOUT: 10000
    };

    // true = aktifkan pemeriksaan login
    // false = matikan pemeriksaan login
    const AUTH_ENABLED = true;


    // ==========================================
    // JSONP REQUEST
    // ==========================================

    function jsonp(params) {
        return new Promise((resolve, reject) => {

            const callback = "ppaiAuthCb_" + Date.now() + "_" +
                Math.floor(Math.random() * 100000);

            const script = document.createElement("script");

            const query = new URLSearchParams({
                ...params,
                callback: callback
            });

            let finished = false;

            const timer = setTimeout(
                () => finish(new Error("Sambungan tamat masa.")),
                CONFIG.REQUEST_TIMEOUT
            );

            function finish(error, data) {
                if (finished) return;

                finished = true;

                clearTimeout(timer);
                delete window[callback];
                script.remove();

                if (error) {
                    reject(error);
                } else {
                    resolve(data);
                }
            }

            window[callback] = data => finish(null, data);

            script.onerror = () => {
                finish(new Error("Backend tidak dapat dihubungi."));
            };

            script.src = CONFIG.GAS_URL +
                "?action=api&" + query.toString();

            document.head.appendChild(script);
        });
    }


    // ==========================================
    // SESSION TOKEN
    // ==========================================

    function getToken() {

        const url = new URL(window.location.href);

        const incomingToken = url.searchParams.get("token");

        if (incomingToken) {

            sessionStorage.setItem(
                CONFIG.TOKEN_KEY,
                incomingToken
            );

            url.searchParams.delete("token");

            history.replaceState(
                {},
                document.title,
                url.pathname + url.search + url.hash
            );
        }

        return sessionStorage.getItem(CONFIG.TOKEN_KEY);
    }


    // ==========================================
    // REDIRECT LOGIN
    // ==========================================

    function redirectToLogin() {

        sessionStorage.removeItem(CONFIG.TOKEN_KEY);

        window.location.replace(CONFIG.LOGIN_URL);
    }


    // ==========================================
    // STATUS MESSAGE
    // ==========================================

    function showStatus(message, type) {

        const status = document.getElementById("status");

        if (!status) return;

        status.textContent = message;

        if (type === "success") {

            status.style.background = "#e2f5e9";
            status.style.color = "#187044";

        } else if (type === "warning") {

            status.style.background = "#fff8e6";
            status.style.color = "#765000";

        } else {

            status.style.background = "#fde8e8";
            status.style.color = "#9b1c1c";
        }
    }


    // ==========================================
    // DISPLAY USER INFORMATION
    // ==========================================

    function showUser(user) {

        const welcome = document.getElementById("welcome");

        const headerUserName =
            document.getElementById("headerUserName");

        const details = document.getElementById("details");

        const userName =
            user.name || user.username || "Pengguna";


        // Paparan nama pada header baharu
        if (headerUserName) {
            headerUserName.textContent = userName;
        }


        // Sokongan elemen lama
        if (welcome) {
            welcome.textContent = "Selamat datang, " + userName;
        }


        // Maklumat username dan peranan
        if (details) {

            details.textContent =
                "Username: " + (user.username || "-") +
                " | Peranan: " + (user.role || "-");
        }


        showStatus(
            "Login berjaya. Sesi tamat selepas 30 minit.",
            "success"
        );
    }


    // ==========================================
    // CHECK LOGIN
    // ==========================================

    async function checkLogin() {

        const token = getToken();

        if (!token) {

            redirectToLogin();

            return null;
        }

        try {

            const result = await jsonp({
                task: "me",
                token: token
            });


            if (!result || !result.success || !result.user) {

                redirectToLogin();

                return null;
            }


            showUser(result.user);

            return result.user;

        } catch (error) {

            showStatus(
                "Sesi tidak dapat disahkan kerana sambungan ke sistem login gagal. Sila muat semula halaman.",
                "warning"
            );

            const protectedContent =
                document.querySelector("[data-auth-protected]");

            if (protectedContent) {
                protectedContent.hidden = true;
            }

            console.error(
                "PPAI auth check failed:",
                error
            );

            return null;
        }
    }


    // ==========================================
    // LOGOUT
    // ==========================================

    async function logout() {

        const token =
            sessionStorage.getItem(CONFIG.TOKEN_KEY);

        // Padam token setempat
        sessionStorage.removeItem(CONFIG.TOKEN_KEY);


        // Logout daripada backend
        if (token) {

            try {

                await jsonp({
                    task: "logout",
                    token: token
                });

            } catch (error) {

                console.warn(
                    "Backend logout tidak dapat dihubungi:",
                    error
                );
            }
        }


        // Kembali ke halaman login
        window.location.replace(CONFIG.LOGIN_URL);
    }


    // ==========================================
    // BIND LOGOUT BUTTON
    // ==========================================

    function bindLogoutButton() {

        const logoutButton =
            document.getElementById("logoutBtn") ||
            document.getElementById("logout");

        if (!logoutButton) return;

        // Elakkan event listener berulang
        if (logoutButton.dataset.authLogoutBound === "true") {
            return;
        }

        logoutButton.dataset.authLogoutBound = "true";

        logoutButton.addEventListener("click", logout);
    }


    // ==========================================
    // INITIALIZE AUTHENTICATION
    // ==========================================

    async function init() {

        if (!AUTH_ENABLED) {

            console.log(
                "PPAI Authentication is currently disabled."
            );

            return null;
        }


        // Pasang fungsi logout
        bindLogoutButton();


        // Pantau header jika dimasukkan secara dinamik
        if (!window.__PPAIAuthHeaderObserver) {

            const observer = new MutationObserver(
                bindLogoutButton
            );

            observer.observe(document.body, {
                childList: true,
                subtree: true
            });

            window.__PPAIAuthHeaderObserver = observer;
        }


        // Semak sesi login
        return checkLogin();
    }


    // ==========================================
    // PUBLIC API
    // ==========================================

    window.PPAIAuth = {

        init: init,

        checkLogin: checkLogin,

        logout: logout,

        getToken: getToken
    };


    // ==========================================
    // AUTO INITIALIZE
    // ==========================================

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            init,
            { once: true }
        );

    } else {

        init();
    }

})(window, document);
