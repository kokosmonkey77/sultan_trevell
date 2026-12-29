(() => {
  'use strict';
  // Код для входа в интерфейс. На статическом сайте он доступен в исходном коде.
  const ACCESS_CODE = '2011';
  const form = document.getElementById('lock-form');
  const input = document.getElementById('lock-code');
  const error = document.getElementById('lock-error');
  const lock = document.getElementById('editor-lock');
  const editor = document.getElementById('editor-main');

  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9]/g, '').slice(0, 4);
    error.textContent = '';
    input.removeAttribute('aria-invalid');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (input.value !== ACCESS_CODE) {
      error.textContent = 'Неверный код. Попробуйте ещё раз.';
      input.setAttribute('aria-invalid', 'true');
      input.value = '';
      input.focus();
      return;
    }
    input.value = '';
    lock.hidden = true;
    editor.hidden = false;
    const heading = editor.querySelector('h1');
    heading.setAttribute('tabindex', '-1');
    heading.focus();
  });
})();
