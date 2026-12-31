
/* =====================================================
   PPAI NOTIFICATION SYSTEM
   Sumber: Rekod Perubahan - Status Pending
===================================================== */

(function () {
  'use strict';

  const API_URL =
    'https://script.google.com/macros/s/AKfycbx9oBehFO9PApRCvdLTl7adSc4VRKfGvGOHJ5LsAVdnzQXEif0caZA_MJOZX3qKLFmLIA/exec';

  let notificationTimer = null;

  // Panggil Apps Script menggunakan JSONP
  function getNotificationData() {
    return new Promise((resolve, reject) => {
      const callbackName =
        'ppaiNotification_' + Date.now() + '_' +
        Math.floor(Math.random() * 100000);

      const script = document.createElement('script');

      const timeout = setTimeout(() => {
        cleanup();
        reject(new Error('Notification API timeout.'));
      }, 15000);

      function cleanup() {
        clearTimeout(timeout);
        delete window[callbackName];

        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
      }

      window[callbackName] = function (data) {
        cleanup();
        resolve(data);
      };

      script.onerror = function () {
        cleanup();
        reject(new Error('Gagal menghubungi Notification API.'));
      };

      script.src =
        API_URL +
        '?action=notifications&callback=' +
        encodeURIComponent(callbackName);

      document.body.appendChild(script);
    });
  }

  // Paparkan badge notifikasi
  function updateNotificationBadge(count) {
    const badge = document.getElementById('notificationBadge');

    if (!badge) return;

    badge.textContent = count > 99 ? '99+' : count;

    badge.style.display = count > 0
      ? 'inline-flex'
      : 'none';

    badge.setAttribute('data-count', count);
  }

	// Paparkan kandungan dropdown notifikasi
	function updateNotificationDropdown(count) {
	  const list = document.getElementById('notificationList');

	  if (!list) return;

	  if (count === 0) {
		list.innerHTML = `
		  <div class="notification-empty">
			Tiada rekod menunggu kelulusan.
		  </div>
		`;
		return;
	  }

	  list.innerHTML = `
		<a href="rekod-perubahan.html"
		   class="notification-item unread"
		   style="text-decoration:none; color:inherit; display:flex;">

		  <div class="notification-item-icon">
			🔔
		  </div>

		  <div class="notification-item-content">
			<strong>Rekod Perubahan</strong>

			<p>
			  Terdapat <strong>${count}</strong>
			  rekod menunggu kelulusan.
			</p>

			<small>Sila semak rekod perubahan.</small>
		  </div>

		</a>
	  `;
	}

  // Ambil data daripada Apps Script
  async function loadNotifications() {
    try {
      const result = await getNotificationData();

      if (!result || !result.success) {
        console.error(
          'Notification API:',
          result ? result.message : 'Respons tidak sah.'
        );
        return;
      }

      const count = Math.max(
        0,
        Number(result.pendingCount) || 0
      );

      updateNotificationBadge(count);
      updateNotificationDropdown(count);

    } catch (error) {
      console.error('PPAI Notifications:', error);
    }
  }

  // Buka dan tutup dropdown
  function initNotificationEvents() {

    // Elakkan event listener didaftarkan berulang kali
    if (window.ppaiNotificationEventsReady) return;
    window.ppaiNotificationEventsReady = true;

    document.addEventListener('click', function (event) {

      const button = event.target.closest('#notificationBtn');
      const wrapper = document.querySelector('.notification-wrapper');
      const dropdown = document.getElementById('notificationDropdown');

      if (!wrapper || !dropdown) return;

      // Klik ikon loceng
      if (button) {
        event.preventDefault();
        event.stopPropagation();

        const isOpen = dropdown.classList.toggle('active');

        button.setAttribute(
          'aria-expanded',
          String(isOpen)
        );

        return;
      }

      // Klik di luar dropdown
      if (!event.target.closest('.notification-wrapper')) {

        dropdown.classList.remove('active');

        const notificationButton =
          document.getElementById('notificationBtn');

        if (notificationButton) {
          notificationButton.setAttribute(
            'aria-expanded',
            'false'
          );
        }
      }
    });

    // Tutup menggunakan kekunci Escape
    document.addEventListener('keydown', function (event) {

      if (event.key !== 'Escape') return;

      const dropdown =
        document.getElementById('notificationDropdown');

      const button =
        document.getElementById('notificationBtn');

      if (dropdown) {
        dropdown.classList.remove('active');
      }

      if (button) {
        button.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Mulakan sistem notifikasi
  function initNotifications() {

    initNotificationEvents();

    loadNotifications();

    if (notificationTimer) {
      clearInterval(notificationTimer);
    }

    notificationTimer = setInterval(
      loadNotifications,
      30000
    );
  }

  // Tunggu sehingga header selesai dimuatkan
  function waitForHeader() {

    const button =
      document.getElementById('notificationBtn');

    const dropdown =
      document.getElementById('notificationDropdown');

    if (button && dropdown) {
      initNotifications();
    } else {
      setTimeout(waitForHeader, 300);
    }
  }

  waitForHeader();

})();
