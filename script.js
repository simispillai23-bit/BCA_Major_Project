const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const unmetRequirements = document.getElementById("unmetRequirements");
const strengthText = document.getElementById("strengthText");
const progressBar = document.getElementById("progressBar");
const entropyText = document.getElementById("entropyText");
const crackTimeText = document.getElementById("crackTimeText");
const recommendationText = document.getElementById("recommendationText");
const generatedPasswordText = document.getElementById("generatedPassword");
const demoMessage = document.getElementById("demoMessage");

const commonPasswords = [
  "Password@123",
  "Password@1234",
  "Password@2024",
  "Password@2025",
  "Welcome@123",
  "Welcome@1234",
  "Welcome@2024",
  "Admin@1234",
  "Admin@2024",
  "Qwerty@123",
  "Qwerty@1234",
  "Qwerty@2024",
  "P@ssword123",
  "P@ssword1234",
  "Passw0rd@123",
  "LetMeIn@123",
  "Welcome1!",
  "Password1!",
  "Password@1",
  "ChangeMe@123",
  "Password1234!"
];

let oldPasswords = [
  "Student@2024!",
  "College@2024!",
  "Welcome@2024"
];

let storedUsername = "";
let storedPassword = "";

usernameInput.addEventListener("input", function () {
  evaluatePassword(true);
});

passwordInput.addEventListener("input", function () {
  evaluatePassword(true);
});

function togglePassword() {
  const eyeIcon = document.getElementById("eyeIcon");

  if (passwordInput.type === "password") {
    passwordInput.type = "text";
    eyeIcon.classList.remove("fa-eye");
    eyeIcon.classList.add("fa-eye-slash");
  } else {
    passwordInput.type = "password";
    eyeIcon.classList.remove("fa-eye-slash");
    eyeIcon.classList.add("fa-eye");
  }
}

function isBlacklisted(password) {
  return commonPasswords.some(item => item.toLowerCase() === password.toLowerCase());
}

function hasSequentialOrPattern(password) {
  const lower = password.toLowerCase();

  const sequences = [
    "abcdefghijklmnopqrstuvwxyz",
    "0123456789",
    "qwertyuiop",
    "asdfghjkl",
    "zxcvbnm"
  ];

  for (let sequence of sequences) {
    for (let i = 0; i <= sequence.length - 4; i++) {
      const part = sequence.substring(i, i + 4);
      if (lower.includes(part)) {
        return true;
      }
    }
  }

  return /(.)\1\1/.test(password);
}

function similarityScore(a, b) {
  a = a.toLowerCase();
  b = b.toLowerCase();

  const maxLength = Math.max(a.length, b.length);
  if (maxLength === 0) return 0;

  let matches = 0;
  const minLength = Math.min(a.length, b.length);

  for (let i = 0; i < minLength; i++) {
    if (a[i] === b[i]) {
      matches++;
    }
  }

  return matches / maxLength;
}

function isReusedPassword(password) {
  return oldPasswords.some(old => old.toLowerCase() === password.toLowerCase());
}

function isSimilarToOldPassword(password) {
  return oldPasswords.some(old => similarityScore(password, old) >= 0.65);
}

function calculateEntropy(password) {
  let characterSetSize = 0;

  if (/[a-z]/.test(password)) characterSetSize += 26;
  if (/[A-Z]/.test(password)) characterSetSize += 26;
  if (/[0-9]/.test(password)) characterSetSize += 10;
  if (/[^A-Za-z0-9]/.test(password)) characterSetSize += 32;

  if (password.length === 0 || characterSetSize === 0) return 0;

  return Math.round(password.length * Math.log2(characterSetSize));
}

function estimateCrackTime(entropy) {
  if (entropy === 0) return "N/A";

  const guessesPerSecond = 1000000000;
  const seconds = Math.pow(2, entropy) / guessesPerSecond;

  if (seconds < 60) return "Less than 1 minute";
  if (seconds < 3600) return Math.round(seconds / 60) + " minutes";
  if (seconds < 86400) return Math.round(seconds / 3600) + " hours";
  if (seconds < 31536000) return Math.round(seconds / 86400) + " days";
  if (seconds < 31536000 * 1000) return Math.round(seconds / 31536000) + " years";

  return "More than 1000 years";
}

function evaluatePassword(checkReuse = true) {
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const lowerPassword = password.toLowerCase();
  const lowerUsername = username.toLowerCase();

  const unmet = [];

  if (password.length < 12) {
    unmet.push("Password must be at least 12 characters long.");
  }

  if (!/[A-Z]/.test(password)) {
    unmet.push("Password must contain at least one uppercase letter.");
  }

  if (!/[a-z]/.test(password)) {
    unmet.push("Password must contain at least one lowercase letter.");
  }

  if (!/[0-9]/.test(password)) {
    unmet.push("Password must contain at least one number.");
  }

  if (!/[^A-Za-z0-9]/.test(password)) {
    unmet.push("Password must contain at least one special character.");
  }

  if (username !== "" && lowerPassword.includes(lowerUsername)) {
    unmet.push("Password should not contain the username.");
  }

  if (isBlacklisted(password)) {
    unmet.push("Password is commonly used and blacklisted.");
  }

  if (hasSequentialOrPattern(password)) {
    unmet.push("Password should not contain sequences or repeated patterns.");
  }

  if (checkReuse) {
    if (isReusedPassword(password)) {
      unmet.push("Password should not be reused from old passwords.");
    }

    if (password.length > 0 && isSimilarToOldPassword(password) && !isReusedPassword(password)) {
      unmet.push("Password is too similar to a previously used password.");
    }
  }

  showUnmetRequirements(unmet);
  updateSecurityAnalysis(password);
  updateStrength(password, unmet);
  updateRecommendation(password, unmet, checkReuse);

  return unmet.length === 0 && password.length > 0;
}

function showUnmetRequirements(unmet) {
  if (passwordInput.value.length === 0 || unmet.length === 0) {
    unmetRequirements.innerHTML = "";
    return;
  }

  unmetRequirements.innerHTML = unmet.map(item => `<p>✖ ${item}</p>`).join("");
}

function updateSecurityAnalysis(password) {
  const entropy = calculateEntropy(password);

  entropyText.textContent = entropy + " bits";
  crackTimeText.textContent = estimateCrackTime(entropy);
}

function updateStrength(password, unmet) {
  let strength = "";
  let width = "0%";
  let color = "transparent";
  let textClass = "";

  if (password.length === 0) {
    strength = "";
  } else if (unmet.length >= 5) {
    strength = "Weak";
    width = "25%";
    color = "#d93025";
    textClass = "weak";
  } else if (unmet.length >= 1) {
    strength = "Medium";
    width = "60%";
    color = "#f9a825";
    textClass = "medium";
  } else if (password.length < 16) {
    strength = "Strong";
    width = "85%";
    color = "#188038";
    textClass = "strong";
  } else {
    strength = "Very Strong";
    width = "100%";
    color = "#0b8043";
    textClass = "very-strong";
  }

  strengthText.textContent = "Strength: " + strength;
  strengthText.className = "strength-text " + textClass;
  progressBar.style.width = width;
  progressBar.style.background = color;
}

function updateRecommendation(password, unmet, checkReuse = true) {
  if (password.length === 0) {
    recommendationText.textContent = "Enter a password to receive guidance.";
    return;
  }

  if (unmet.length === 0 && password.length >= 16) {
    recommendationText.textContent = "Excellent password. It satisfies all rules, has high complexity, and is not common or reused.";
    return;
  }

  if (unmet.length === 0) {
    recommendationText.textContent = "Good password. To make it even stronger, use 16 or more characters.";
    return;
  }

  if (isBlacklisted(password)) {
    recommendationText.textContent = "This password looks complex, but it is predictable and blacklisted. Choose a more unique password.";
    return;
  }

  if (hasSequentialOrPattern(password)) {
    recommendationText.textContent = "Avoid sequences like 1234, abcd, qwerty, or repeated characters.";
    return;
  }

  if (checkReuse && (isReusedPassword(password) || isSimilarToOldPassword(password))) {
    recommendationText.textContent = "Avoid reused or similar passwords when creating a new account or changing a password.";
    return;
  }

  recommendationText.textContent = "Improve the password by fixing the red requirements shown below the password field.";
}

function generatePassword() {
  const difficulty = document.getElementById("difficulty").value;

  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const lower = "abcdefghijklmnopqrstuvwxyz";
  const numbers = "0123456789";
  const special = "!@#$%^&*()_+-=[]{}|;:,.<>?";

  let length = 12;

  if (difficulty === "medium") {
    length = 16;
  }

  if (difficulty === "strong") {
    length = 20;
  }

  let password =
    upper[Math.floor(Math.random() * upper.length)] +
    lower[Math.floor(Math.random() * lower.length)] +
    numbers[Math.floor(Math.random() * numbers.length)] +
    special[Math.floor(Math.random() * special.length)];

  const allCharacters = upper + lower + numbers + special;

  while (password.length < length) {
    password += allCharacters[Math.floor(Math.random() * allCharacters.length)];
  }

  password = password.split("").sort(() => Math.random() - 0.5).join("");

  passwordInput.value = password;
  generatedPasswordText.textContent = "Generated Password: " + password;
  evaluatePassword(true);
}

function signupDemo() {
  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (username === "" || password === "") {
    demoMessage.textContent = "Please enter both username and password.";
    demoMessage.className = "demo-message invalid-message";
    return;
  }

  if (!evaluatePassword(true)) {
    demoMessage.textContent = "Signup failed. Password must satisfy all rules and must not be blacklisted, reused, or too similar to old passwords.";
    demoMessage.className = "demo-message invalid-message";
    return;
  }

  storedUsername = username;
  storedPassword = password;

  demoMessage.textContent = "Signup successful. Demo account created locally.";
  demoMessage.className = "demo-message valid-message";
}

function loginDemo() {
  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if (storedUsername === "" || storedPassword === "") {
    demoMessage.textContent = "No demo account found. Please use Signup Demo first.";
    demoMessage.className = "demo-message invalid-message";
    return;
  }

  if (username === storedUsername && password === storedPassword) {
    demoMessage.textContent = "Login successful.";
    demoMessage.className = "demo-message valid-message";
    evaluatePassword(false);
  } else {
    demoMessage.textContent = "Login failed. Invalid demo username or password.";
    demoMessage.className = "demo-message invalid-message";
  }
}
