document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('web-form');
  const usernameInput = document.getElementById('Username');
  const passwordInput = document.getElementById('password');
  const usernameError = document.getElementById('usernameError');
  const passwordError = document.getElementById('passwordError');
  const togglePassword = document.getElementById('togglePassword');

  togglePassword.addEventListener('click', function() {
    const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    passwordInput.setAttribute('type', type);
    this.classList.toggle('show');
  });

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    let isValid = true;
    
    if (!usernameInput.value) {
      usernameError.style.visibility = 'visible';
      isValid = false;
    } else {
      usernameError.style.visibility = 'hidden';
    }
    
    if (!passwordInput.value) {
      passwordError.style.visibility = 'visible';
      isValid = false;
    } else {
      passwordError.style.visibility = 'hidden';
    }
    
    if (isValid) {
      this.submit();
    }
  });
});