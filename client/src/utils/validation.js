export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const USERNAME_REGEX = /^[a-z0-9_]{3,20}$/;

export const getPasswordChecks = (password, maxLength) => ({
  length:
    password.length >= 8 &&
    (maxLength === undefined || password.length <= maxLength),
  uppercase: /[A-Z]/.test(password),
  lowercase: /[a-z]/.test(password),
  number: /[0-9]/.test(password),
  special: /[^A-Za-z0-9]/.test(password),
});
