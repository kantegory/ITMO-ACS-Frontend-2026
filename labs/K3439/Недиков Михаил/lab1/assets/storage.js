// Учебное хранилище ЛР1. Аккаунты и бронирования доступны в этом браузере.
const bookingStorage = (() => {
  const accountPrefix = 'za-stolom:account:';
  const bookingPrefix = 'za-stolom:booking:';
  const sessionKey = 'za-stolom:session';

  function getAccount(email) {
    return JSON.parse(localStorage.getItem(accountPrefix + email));
  }

  async function passwordDigest(password, salt) {
    const key = await crypto.subtle.importKey(
      'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'],
    );
    const digest = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', iterations: 120000, salt: new Uint8Array(salt) },
      key, 256,
    );
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  async function register({ name, email, password }) {
    const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
    const digest = await passwordDigest(password, salt);
    if (getAccount(email)) return false;

    localStorage.setItem(accountPrefix + email, JSON.stringify({ name, email, salt, digest }));
    sessionStorage.setItem(sessionKey, email);
    return true;
  }

  async function login({ email, password }) {
    const account = getAccount(email);
    if (!account || await passwordDigest(password, account.salt) !== account.digest) return false;

    sessionStorage.setItem(sessionKey, email);
    return true;
  }

  function currentUser() {
    const email = sessionStorage.getItem(sessionKey);
    const account = email && getAccount(email);
    return account ? { email, name: account.name } : null;
  }

  function logout() {
    sessionStorage.removeItem(sessionKey);
  }

  function userBookingPrefix(email) {
    return bookingPrefix + encodeURIComponent(email) + ':';
  }

  function addBooking(email, booking) {
    const key = userBookingPrefix(email) + [booking.restaurantId, booking.date, booking.time].join(':');
    if (localStorage.getItem(key)) return false;

    localStorage.setItem(key, JSON.stringify(booking));
    return true;
  }

  function listBookings(email) {
    const prefix = userBookingPrefix(email);
    return Object.keys(localStorage)
      .filter(key => key.startsWith(prefix))
      .map(key => JSON.parse(localStorage.getItem(key)))
      .filter(Boolean);
  }

  return { register, login, currentUser, logout, addBooking, listBookings };
})();
