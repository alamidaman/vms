<?php
declare(strict_types=1);

// Konfigurasi endpoint Google Apps Script berdasarkan fail asal.
const GAS_LOGIN_API = 'https://script.google.com/macros/s/AKfycbx9oBehFO9PApRCvdLTl7adSc4VRKfGvGOHJ5LsAVdnzQXEif0caZA_MJOZX3qKLFmLIA/exec';
const GAS_VMS_API = 'https://script.google.com/macros/s/AKfycbx9oBehFO9PApRCvdLTl7adSc4VRKfGvGOHJ5LsAVdnzQXEif0caZA_MJOZX3qKLFmLIA/exec';
const GAS_DATA_API = 'https://script.google.com/macros/s/AKfycby9wbRoLvhfbOOS386zFsYE36vLdoyrGQ3eUq2V4hlZh0t2zKDUxkQK5bJQK319gzWScQ/exec';
const APP_NAME = 'PPAI Alam Idaman VMS';
const SESSION_NAME = 'PPAI_VMS_SESSION';
const SESSION_LIFETIME = 7200; // 2 jam tidak aktif
