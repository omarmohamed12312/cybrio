// Local registration and login.
const loginForm = document.querySelector('#login-form'); // Find the login form.
const signupForm = document.querySelector('#signup-form'); // Find the registration form.
const loginTab = document.querySelector('#login-tab'); // Find the Login tab.
const signupTab = document.querySelector('#signup-tab'); // Find the Sign up tab.
const statusBox = document.querySelector('#auth-status'); // Find the feedback message area.

function showForm(signup) { // Switch between login and registration forms.
  loginForm.hidden = signup; // Hide Login when Sign up is selected.
  signupForm.hidden = !signup; // Show Sign up when selected.
  loginTab.toggleAttribute('data-current', !signup); // Highlight the active Login tab.
  signupTab.toggleAttribute('data-current', signup); // Highlight the active Sign up tab.
  statusBox.textContent = ''; // Clear earlier feedback.
}

loginTab.addEventListener('click', () => showForm(false)); // Open the Login form on click.
signupTab.addEventListener('click', () => showForm(true)); // Open the Sign up form on click.

// Use a random salt and a password hash instead of saving the password.
async function hashPassword(password, salt) { // Derive a password hash using a unique salt.
  const encoder = new TextEncoder(); // Create a UTF-8 encoder.
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']); // Convert the password into a Web Crypto key.
  const hash = await crypto.subtle.deriveBits({ // Derive hash bytes from the key.
    name: 'PBKDF2', salt: encoder.encode(salt), iterations: 150000, hash: 'SHA-256' // Use PBKDF2 with 150,000 rounds and SHA-256.
  }, key, 256); // Request a 256-bit hash.
  return Array.from(new Uint8Array(hash)).join(','); // Convert hash bytes into a storage-friendly string.
}

function accountKey(email) { // Build a browser storage key for an account.
  return 'cybrio-account:' + email; // Return the account key using its email.
}

function openAccount(email) { // Open the verified student's account.
  localStorage.setItem('cybrio-active-account', email); // Save the active account email.
  location.replace('home.html'); // Navigate to the Dashboard.
}

signupForm.addEventListener('submit', async function (event) { // Handle the registration form submission.
  event.preventDefault(); // Keep the page from reloading.
  const firstName = document.querySelector('#signup-first').value.trim(); // Read and trim the first name.
  const lastName = document.querySelector('#signup-last').value.trim(); // Read and trim the last name.
  const email = document.querySelector('#signup-email').value.trim().toLowerCase(); // Read the email and convert it to lowercase.
  const password = document.querySelector('#signup-password').value; // Read the password.
  if (!firstName || !lastName) { // Check that both names are present.
    statusBox.textContent = 'Enter both names.'; // Ask the student to supply both names.
    return; // Stop registration when a name is missing.
  }
  const button = signupForm.querySelector('button[type="submit"]'); // Find the registration submit button.
  button.disabled = true; // Disable it while creating the account.
  try { // Try to create and store the account.
    if (localStorage.getItem(accountKey(email))) { // Check for an existing email.
      statusBox.textContent = 'An account with this email already exists.'; // Tell the student the email is already registered.
      return; // Stop duplicate registration.
    }
    const salt = crypto.randomUUID(); // Generate a unique random salt.
    const hash = await hashPassword(password, salt); // Calculate the password hash.
    const account = { firstName, lastName, salt, hash }; // Build the account record.
    if (localStorage.getItem(accountKey(email))) { // Check for a duplicate after hashing.
      statusBox.textContent = 'An account with this email already exists.'; // Show the duplicate-email message.
      return; // Stop before overwriting an existing account.
    }
    localStorage.setItem(accountKey(email), JSON.stringify(account)); // Save the account record without the original password.
    openAccount(email); // Sign in the new student.
  } catch { // Handle hashing or storage errors.
    statusBox.textContent = 'Could not create the account in this browser.'; // Show the registration failure message.
  } finally { // Run cleanup after success or failure.
    button.disabled = false; // Enable the registration button again.
  }
});

loginForm.addEventListener('submit', async function (event) { // Handle the login form submission.
  event.preventDefault(); // Prevent automatic page reloading.
  const email = document.querySelector('#login-email').value.trim().toLowerCase(); // Read and normalize the login email.
  const password = document.querySelector('#login-password').value; // Read the entered password.
  const button = loginForm.querySelector('button[type="submit"]'); // Find the login submit button.
  button.disabled = true; // Disable it while verifying credentials.
  try { // Try to load and verify the account.
    const account = JSON.parse(localStorage.getItem(accountKey(email)) || 'null'); // Load the matching account record or null.
    if (!account || await hashPassword(password, account.salt) !== account.hash) { // Check that the account exists and the hashes match.
      statusBox.textContent = 'Incorrect email or password.'; // Show an incorrect-credential message.
      return; // Stop login when verification fails.
    }
    openAccount(email); // Open the verified student's account.
  } catch { // Handle hashing or storage errors.
    statusBox.textContent = 'Could not log in. Check browser storage.'; // Show the login failure message.
  } finally { // Run cleanup after either outcome.
    button.disabled = false; // Enable the login button again.
  }
});

// Match the light or dark theme selected on the website.
const themeButton = document.querySelector('#theme-toggle'); // Find the theme switch button.
let theme = localStorage.getItem('cybrio-theme') === 'light' ? 'light' : 'dark'; // Read the selected theme and default to dark mode.
document.documentElement.dataset.theme = theme; // Apply the theme to the HTML root.
themeButton.addEventListener('click', function () { // Handle clicks on the theme button.
  theme = theme === 'light' ? 'dark' : 'light'; // Choose the opposite theme.
  document.documentElement.dataset.theme = theme; // Apply the selected theme.
  localStorage.setItem('cybrio-theme', theme); // Save the theme for later visits.
});
