const loginForm = document.getElementById('login-form');
const contactForm = document.getElementById('contact-form');
const contactStatus = document.getElementById('contact-status');

if (!window.firebase?.auth) {
  contactStatus.textContent = 'Form sign-in is unavailable. Please email us directly.';
} else {
  firebase.initializeApp({
    apiKey: 'AIzaSyDyh1Bi_29TpEG-_N3QijtxB7rdjLdHy3M',
    authDomain: 'mecknownshop.firebaseapp.com',
    projectId: 'mecknownshop'
  });
  const auth = firebase.auth();
  let actionInProgress = false;
  auth.onAuthStateChanged(user => {
    loginForm.hidden = Boolean(user);
    contactForm.hidden = !user;
    document.getElementById('contact-user').textContent = user?.email ?? '';
  }, () => {
    contactStatus.textContent = 'Form sign-in is unavailable. Please email us directly.';
  });

  async function run(button, operation, failure) {
    if (actionInProgress) return;
    actionInProgress = true;
    button.disabled = true;
    contactStatus.textContent = '';
    try {
      await operation();
    } catch {
      contactStatus.textContent = failure;
    } finally {
      button.disabled = false;
      actionInProgress = false;
    }
  }

  loginForm.addEventListener('submit', event => {
    event.preventDefault();
    const email = loginForm.elements.email.value.trim();
    const password = loginForm.elements.password.value;
    const signUp = event.submitter.value === 'sign-up';
    run(event.submitter, async () => {
      if (signUp) await auth.createUserWithEmailAndPassword(email, password);
      else await auth.signInWithEmailAndPassword(email, password);
      loginForm.reset();
    }, signUp ? 'Account creation failed. Use a password of at least six characters or sign in if you have an account.' :
      'Sign-in failed. Check your credentials or choose Create account.');
  });

  document.getElementById('google-login').addEventListener('click', event => {
    run(event.currentTarget, () => auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()),
      'Google sign-in failed. Try again or email us directly.');
  });

  document.getElementById('sign-out').addEventListener('click', event => {
    run(event.currentTarget, () => auth.signOut(), 'Sign-out failed. Please try again.');
  });

  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    const email = auth.currentUser?.email;
    if (!email) return;
    run(event.submitter, async () => {
      contactStatus.textContent = 'Sending inquiry…';
      const body = new FormData(contactForm);
      body.set('email', email);
      body.set('sheet', 'Contact');
      const response = await fetch('https://script.google.com/macros/s/AKfycbz4NzPug47y38qVTu9LiDLwp2a9X6J7Iygmq5qQUktEUjyEKp5R7FG5L_0XhMfFApVI/exec', {
        method: 'POST', body
      });
      if (!response.ok) throw new Error('Inquiry request failed');
      const result = await response.text();
      if (/error|failure/i.test(result) && !/^\s*(success|ok)\s*$/i.test(result)) {
        contactStatus.textContent = 'Delivery could not be confirmed. Please email us directly.';
        return;
      }
      contactStatus.textContent = 'Inquiry submitted.';
      contactForm.reset();
    }, 'Delivery could not be confirmed. Please email us directly.');
  });
}
