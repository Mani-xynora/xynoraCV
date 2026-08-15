// ============================================
// AUTH SYSTEM
// ============================================
let authMode = 'login';
let resetRequest = null;
let authErrors = {
    login: null,
    signup: null,
    forgot: null,
    reset: null
};

// Enhanced error handling
function showAuthError(field, message, type = 'error') {
    const errorEl = document.getElementById(field);
    if (!errorEl) return;

    errorEl.textContent = message;
    errorEl.className = `auth-error show ${type}`;
    errorEl.setAttribute('aria-live', 'polite');

    // Add shake animation
    errorEl.animate([
        { transform: 'translateX(0)' },
        { transform: 'translateX(-8px)' },
        { transform: 'translateX(8px)' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(0)' }
    ], {
        duration: 300,
        iterations: 1
    });

    // Clear error after 5 seconds
    setTimeout(() => {
        clearAuthError(field);
    }, 5000);
}

function clearAuthError(field) {
    const errorEl = document.getElementById(field);
    if (errorEl) {
        errorEl.textContent = '';
        errorEl.className = 'auth-error';
        errorEl.removeAttribute('aria-live');
    }
}

// Simple confetti animation for success messages
function createConfetti() {
    const colors = ['#6366f1', '#ec4899', '#14b8a6', '#f59e0b', '#ef4444', '#8b5cf6'];
    const container = document.body;

    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: ${Math.random() * 8 + 4}px;
            height: ${Math.random() * 8 + 4}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}vw;
            top: -10px;
            border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
            pointer-events: none;
            z-index: 99999;
            opacity: 0;
            animation: confettiFall ${Math.random() * 2 + 2}s ease-out forwards;
        `;

        container.appendChild(confetti);

        // Remove after animation
        setTimeout(() => {
            confetti.remove();
        }, 4000);
    }

    // Add keyframe animation dynamically if not exists
    if (!document.getElementById('confettiStyle')) {
        const style = document.createElement('style');
        style.id = 'confettiStyle';
        style.textContent = `
            @keyframes confettiFall {
                0% {
                    opacity: 1;
                    transform: translateY(0) rotate(0deg);
                }
                100% {
                    opacity: 0;
                    transform: translateY(100vh) rotate(${Math.random() * 360}deg);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// Enhanced field validation visual feedback
// Improved success feedback
function showAuthSuccess(message) {
    const errorEl = document.getElementById('authError');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.className = 'auth-error success show';
        errorEl.setAttribute('aria-live', 'polite');

        // Confetti animation
        createConfetti();
    }

    // Show notification for 2 seconds
    const words = message.split(' ');
    const firstName = words.length > 0 ? words[0] : 'User';
    notify(message, 'success', 2000);

    setTimeout(() => {
        clearAuthError('authError');
    }, 5000);
}

function getUsers() {
    return JSON.parse(localStorage.getItem('cvStudioUsers') || '[]');
}

function saveUsers(users) {
    try {
        localStorage.setItem('cvStudioUsers', JSON.stringify(users));
        console.log('Users saved to localStorage:', users.length);
    } catch (error) {
        console.error('Error saving users:', error);
    }
}

function getCurrentUser() {
    try {
        const local = localStorage.getItem('cvStudioCurrentUser');
        console.log('localStorage user:', local ? 'found' : 'not found');
        if (local) {
            try {
                const userData = JSON.parse(local);
                return userData;
            } catch (parseError) {
                console.error('Error parsing localStorage user:', parseError);
                localStorage.removeItem('cvStudioCurrentUser');
            }
        }
        const session = sessionStorage.getItem('cvStudioCurrentUser');
        console.log('sessionStorage user:', session ? 'found' : 'not found');
        if (session) {
            try {
                const userData = JSON.parse(session);
                return userData;
            } catch (parseError) {
                console.error('Error parsing sessionStorage user:', parseError);
                sessionStorage.removeItem('cvStudioCurrentUser');
            }
        }
    } catch (e) { 
        console.error('Error getting user:', e);
        localStorage.removeItem('cvStudioCurrentUser');
        sessionStorage.removeItem('cvStudioCurrentUser');
    }
    return null;
}

function setCurrentUser(user, remember) {
    try {
        const userData = { ...user, remember };
        const data = JSON.stringify(userData);
        if (remember === false) {
            sessionStorage.setItem('cvStudioCurrentUser', data);
            localStorage.removeItem('cvStudioCurrentUser');
        } else {
            localStorage.setItem('cvStudioCurrentUser', data);
            sessionStorage.removeItem('cvStudioCurrentUser');
        }
    } catch (error) {
        console.error('Error saving user:', error);
    }
}

function clearCurrentUser() {
    localStorage.removeItem('cvStudioCurrentUser');
    sessionStorage.removeItem('cvStudioCurrentUser');
}

function logoutUser() {
    try {
        stopAutoSave();
        clearCurrentUser();
        document.documentElement.removeAttribute('data-session');
        document.getElementById('appWrapper').style.display = 'none';
        document.getElementById('appWrapper').style.opacity = '0';
        document.getElementById('authPage').style.display = 'flex';
        showLogin();
        notify('Logged out successfully', 'info', 2000);
    } catch (error) {
        console.error('Error during logout:', error);
    }
}

// ---- Auth Views ----
function showAuthView(view) {
    ['Login', 'Signup', 'Forgot'].forEach(v => {
        const el = document.getElementById('authView' + v);
        if (el) el.classList.toggle('active', v.toLowerCase() === view);
    });
    const tabs = document.getElementById('authTabs');
    if (tabs) tabs.classList.toggle('hidden', view === 'forgot');
    if (view === 'login') setTimeout(() => document.getElementById('authEmail')?.focus(), 120);
}

function showLogin(e) {
    if (e) e.preventDefault();
    authMode = 'login';
    showAuthView('login');
    document.getElementById('tabLogin').classList.add('active');
    document.getElementById('tabSignup').classList.remove('active');
    clearAuthMessage('authError');

    // Clear any warning message from app
    const appWrapper = document.getElementById('appWrapper');
    if (appWrapper) {
        appWrapper.innerHTML = '';
        appWrapper.style.pointerEvents = 'auto';
        appWrapper.style.filter = 'none';
    }
}

function showSignup(e) {
    if (e) e.preventDefault();
    authMode = 'signup';
    showAuthView('signup');
    document.getElementById('tabSignup').classList.add('active');
    document.getElementById('tabLogin').classList.remove('active');
    clearAuthMessage('authSignupError');

    // Clear any warning message from app
    const appWrapper = document.getElementById('appWrapper');
    if (appWrapper) {
        appWrapper.innerHTML = '';
        appWrapper.style.pointerEvents = 'auto';
        appWrapper.style.filter = 'none';
    }
}

function showForgotPassword(e) {
    if (e) e.preventDefault();
    showAuthView('forgot');
    resetRequest = null;
    sessionStorage.removeItem('cvResetRequest');
    const form = document.getElementById('forgotForm');
    const resetForm = document.getElementById('forgotResetForm');
    if (form) form.style.display = '';
    if (resetForm) resetForm.style.display = 'none';
    clearAuthMessage('forgotEmailError');
    clearAuthMessage('resetError');
    const emailInput = document.getElementById('forgotEmail');
    if (emailInput) {
        emailInput.value = '';
        emailInput.focus();
    }
}

function toggleAuthPass(inputId, btn) {
    const input = document.getElementById(inputId);
    const icon = btn.querySelector('i');
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.replace('fa-eye', 'fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.replace('fa-eye-slash', 'fa-eye');
    }
}

// ---- Auth Helpers ----
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getPasswordStrength(pw) {
    if (!pw) return 0;
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
}

function updatePasswordStrength(pw) {
    const bar = document.getElementById('strengthBar');
    const label = document.getElementById('strengthLabel');
    if (!bar || !label) return;
    const score = getPasswordStrength(pw);
    const level = score >= 4 ? { cls: 'strong', label: 'Strong' }
        : score >= 2 ? { cls: 'fair', label: 'Fair' }
        : { cls: 'weak', label: pw ? 'Weak' : '' };
    bar.className = 'auth-strength-bar ' + level.cls;
    label.className = 'auth-strength-label ' + level.cls;
    label.textContent = level.label;
}

function clearAuthMessage(id) {
    const el = document.getElementById(id);
    if (el) {
        el.textContent = '';
        el.classList.remove('show', 'success');
    }
}

function setButtonLoading(btn, isLoading, busyLabel) {
    if (!btn) return;
    const label = btn.querySelector('.auth-btn-label');
    if (isLoading) {
        if (label && !btn.dataset.originalLabel) btn.dataset.originalLabel = label.textContent;
        btn.disabled = true;
        btn.classList.add('loading');
        if (label) label.textContent = busyLabel || 'Please wait...';
    } else {
        btn.disabled = false;
        btn.classList.remove('loading');
        if (label && btn.dataset.originalLabel) label.textContent = btn.dataset.originalLabel;
    }
}

// ---- Google (simulated OAuth — no real provider is used) ----
function handleGoogleAuth(btn) {
    setButtonLoading(btn, true, 'Connecting...');
    setTimeout(() => {
        const name = 'Google User';
        const email = 'user@google.com';
        const users = getUsers();
        let user = users.find(u => u.email === email);
        if (!user) {
            user = { id: Date.now().toString(36), name, email, password: '', createdAt: new Date().toISOString() };
            users.push(user);
            saveUsers(users);
        }
        setCurrentUser({ id: user.id, name: user.name, email: user.email }, true);
        setButtonLoading(btn, false);
        enterApp(user);
    }, 600);
}

function enterApp(user) {
    try {
        document.documentElement.setAttribute('data-session', 'true');
        
        // If the app shell was removed while on the login page, reload so the boot
        // flow restores the editor markup from static HTML and initializes cleanly.
        const shell = document.getElementById('appWrapper');
        if (shell && !shell.querySelector('.cv-container')) {
            setTimeout(() => { location.reload(); }, 150);
            return;
        }
        
        // Hide auth page immediately
        const authPage = document.getElementById('authPage');
        if (authPage) {
            authPage.style.display = 'none';
            authPage.style.opacity = '0';
        }

        // Show app wrapper immediately
        const appWrapper = document.getElementById('appWrapper');
        if (appWrapper) {
            appWrapper.style.display = 'block';
            appWrapper.style.opacity = '1';
            appWrapper.style.transition = 'opacity 0.3s ease';

            // Remove the warning message if it exists
            if (appWrapper.querySelector('.fa-lock')) {
                appWrapper.innerHTML = '';
            }

            // Enable all interactions
            appWrapper.style.pointerEvents = 'auto';
            appWrapper.style.filter = 'none';
        }

        // Update user display
        const nameEl = document.getElementById('userDisplayName');
        if (nameEl) nameEl.textContent = user.name;

        // Initialize app with timeout to ensure DOM is ready
        setTimeout(() => {
            try {
                initApp();
                // Show welcome message
                notify(`Welcome, ${user.name.split(' ')[0]}!`, 'success', 2000);
            } catch (initError) {
                console.error('Error initializing app:', initError);
                notify('Error loading app. Please try again.', 'error');
            }
        }, 100);
    } catch (error) {
        console.error('Error entering app:', error);
        notify('Error loading app. Please try again.', 'error');
    }
}

// ---- Login ----
function handleLogin(e) {
    if (e) e.preventDefault();
    const emailInput = document.getElementById('authEmail');
    const passInput = document.getElementById('authPassword');
    const email = emailInput.value.trim().toLowerCase();
    const password = passInput.value;

    clearAuthError('authError');

    // Clear previous errors
    authErrors.login = null;

    if (!email) {
        showAuthError('authError', 'Please enter your email address.', 'error');
        emailInput.focus();
        return;
    }
    if (!isValidEmail(email)) {
        showAuthError('authError', 'Please enter a valid email address.', 'error');
        emailInput.select();
        return;
    }

    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === btoa(password));

    if (!user) {
        showAuthError('authError', 'Invalid email or password. Please check your credentials.', 'error');
        passInput.value = '';
        passInput.focus();
        passInput.animate([
            { transform: 'translateX(0)' },
            { transform: 'translateX(-4px)' },
            { transform: 'translateX(4px)' },
            { transform: 'translateX(0)' }
        ], { duration: 200 });
        authErrors.login = 'Invalid credentials';
        return;
    }

    const btn = document.getElementById('authSubmitBtn');
    setButtonLoading(btn, true, 'Logging in...');
    setTimeout(() => {
        const remember = document.getElementById('rememberMe').checked;
        setCurrentUser({ id: user.id, name: user.name, email: user.email, remember }, remember);
        setButtonLoading(btn, false);
        enterApp(user);
    }, 600);
}

// ---- Signup ----
function handleSignup(e) {
    if (e) e.preventDefault();
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const password = document.getElementById('signupPassword').value;
    const confirm = document.getElementById('signupConfirm').value;
    const terms = document.getElementById('authTerms').checked;

    clearAuthError('authSignupError');
    authErrors.signup = null;

    // Validate all fields
    if (!name) {
        showAuthError('authSignupError', 'Please enter your full name.', 'error');
        document.getElementById('signupName').focus();
        return;
    }
    if (name.length < 2) {
        showAuthError('authSignupError', 'Your name is too short. Please enter at least 2 characters.', 'error');
        document.getElementById('signupName').select();
        return;
    }

    if (!email) {
        showAuthError('authSignupError', 'Please enter your email address.', 'error');
        document.getElementById('signupEmail').focus();
        return;
    }
    if (!isValidEmail(email)) {
        showAuthError('authSignupError', 'Please enter a valid email address.', 'error');
        document.getElementById('signupEmail').select();
        return;
    }

    if (!password) {
        showAuthError('authSignupError', 'Please enter a password.', 'error');
        document.getElementById('signupPassword').focus();
        return;
    }
    if (getPasswordStrength(password) < 2) {
        showAuthError('authSignupError', 'Password must be at least 8 characters with letters and numbers.', 'error');
        document.getElementById('signupPassword').select();
        return;
    }

    if (!confirm) {
        showAuthError('authSignupError', 'Please confirm your password.', 'error');
        document.getElementById('signupConfirm').focus();
        return;
    }
    if (password !== confirm) {
        showAuthError('authSignupError', 'Passwords do not match. Please try again.', 'error');
        document.getElementById('signupConfirm').value = '';
        document.getElementById('signupConfirm').focus();
        return;
    }

    if (!terms) {
        showAuthError('authSignupError', 'Please accept the Terms of Service to continue.', 'error');
        document.getElementById('authTerms').focus();
        return;
    }

    const users = getUsers();
    if (users.find(u => u.email === email)) {
        showAuthError('authSignupError', 'An account with this email already exists. Please log in.', 'error');
        authErrors.signup = 'Email exists';
        return;
    }

    const btn = document.getElementById('authSignupBtn');
    setButtonLoading(btn, true, 'Creating account...');
    setTimeout(() => {
        const user = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
            name, email,
            password: btoa(password),
            createdAt: new Date().toISOString()
        };
        users.push(user);
        saveUsers(users);
        setButtonLoading(btn, false);
        showLogin();
        document.getElementById('authEmail').value = email;
        document.getElementById('authPassword').value = '';
        showAuthSuccess('Account created! Please log in with your credentials.');
    }, 600);
}

// ---- Forgot Password (client-side demo — no email is sent) ----
function submitForgotPassword(e) {
    if (e) e.preventDefault();
    const emailInput = document.getElementById('forgotEmail');
    const email = emailInput.value.trim().toLowerCase();

    clearAuthError('forgotEmailError');
    authErrors.forgot = null;

    if (!email) {
        showAuthError('forgotEmailError', 'Please enter your email address.', 'error');
        emailInput.focus();
        return;
    }
    if (!isValidEmail(email)) {
        showAuthError('forgotEmailError', 'Please enter a valid email address.', 'error');
        emailInput.select();
        return;
    }

    const btn = document.getElementById('forgotSubmitBtn');
    setButtonLoading(btn, true, 'Checking...');
    setTimeout(() => {
        setButtonLoading(btn, false);

        const users = getUsers();
        const user = users.find(u => u.email === email);
        if (!user) {
            showAuthError('forgotEmailError', 'No account found with this email address.', 'error');
            authErrors.forgot = 'Email not found';
            emailInput.select();
            return;
        }

        const code = String(Math.floor(100000 + Math.random() * 900000));
        resetRequest = { email, code, expires: Date.now() + 15 * 60 * 1000 };
        sessionStorage.setItem('cvResetRequest', JSON.stringify(resetRequest));

        document.getElementById('forgotForm').style.display = 'none';
        document.getElementById('forgotResetForm').style.display = '';
        document.getElementById('resetCodeDisplay').textContent = code;
        document.getElementById('resetCode').value = '';
        document.getElementById('resetPassword').value = '';
        document.getElementById('resetConfirm').value = '';
        clearAuthError('resetError');
        document.getElementById('resetCode').focus();
    }, 600);
}

function completePasswordReset(e) {
    if (e) e.preventDefault();
    const resetKey = 'cvResetRequest';
    if (!resetRequest) {
        try { resetRequest = JSON.parse(sessionStorage.getItem(resetKey)); } catch (err) { resetRequest = null; }
    }
    if (!resetRequest || Date.now() > resetRequest.expires) {
        showAuthError('resetError', 'This reset session has expired. Please start over.', 'error');
        return;
    }

    const codeInput = document.getElementById('resetCode').value.trim();
    const newPass = document.getElementById('resetPassword').value;
    const confirmPass = document.getElementById('resetConfirm').value;

    clearAuthError('resetError');
    authErrors.reset = null;

    if (!codeInput) {
        showAuthError('resetError', 'Please enter the reset code.', 'error');
        document.getElementById('resetCode').focus();
        return;
    }
    if (codeInput !== String(resetRequest.code)) {
        showAuthError('resetError', 'Incorrect reset code. Please check the code and try again.', 'error');
        document.getElementById('resetCode').value = '';
        document.getElementById('resetCode').focus();
        return;
    }
    if (!newPass) {
        showAuthError('resetError', 'Please enter a new password.', 'error');
        document.getElementById('resetPassword').focus();
        return;
    }
    if (getPasswordStrength(newPass) < 2) {
        showAuthError('resetError', 'Password must be at least 8 characters with letters and numbers.', 'error');
        document.getElementById('resetPassword').select();
        return;
    }
    if (!confirmPass) {
        showAuthError('resetError', 'Please confirm your new password.', 'error');
        document.getElementById('resetConfirm').focus();
        return;
    }
    if (newPass !== confirmPass) {
        showAuthError('resetError', 'Passwords do not match. Please try again.', 'error');
        document.getElementById('resetConfirm').value = '';
        document.getElementById('resetConfirm').focus();
        return;
    }

    const btn = document.getElementById('resetSubmitBtn');
    setButtonLoading(btn, true, 'Resetting...');
    setTimeout(() => {
        const email = resetRequest.email;
        const users = getUsers();
        const idx = users.findIndex(u => u.email === email);
        if (idx === -1) {
            setButtonLoading(btn, false);
            showAuthError('resetError', 'Account not found. Please start over.', 'error');
            return;
        }
        users[idx].password = btoa(newPass);
        saveUsers(users);
        resetRequest = null;
        sessionStorage.removeItem(resetKey);
        setButtonLoading(btn, false);
        showLogin();
        document.getElementById('authEmail').value = email;
        document.getElementById('authPassword').value = '';
        showAuthSuccess('Password reset successful! Please log in with your new password.');
    }, 600);
}

// ============================================
// PROFILE SETTINGS
// ============================================
function openSettings() {
    const user = getCurrentUser();
    if (!user) return;

    document.getElementById('settingsUserName').textContent = user.name;
    document.getElementById('settingsUserEmail').textContent = user.email;
    document.getElementById('settingsName').value = user.name;
    document.getElementById('settingsEmail').value = user.email;
    document.getElementById('settingsCurrentPass').value = '';
    document.getElementById('settingsNewPass').value = '';
    document.getElementById('settingsConfirmPass').value = '';
    document.getElementById('settingsError').textContent = '';
    document.getElementById('settingsError').style.color = '#ef4444';

    // Dark mode toggle
    const currentMode = localStorage.getItem('cvMode') || 'light';
    document.getElementById('settingsDarkMode').checked = (currentMode === 'dark');

    // Language selector sync
    const langSelect = document.getElementById('settingsLanguage');
    if (langSelect) langSelect.value = currentLang;

    // Notifications sync
    const notifCheck = document.getElementById('settingsNotifications');
    if (notifCheck) notifCheck.checked = localStorage.getItem('cvNotifications') !== 'false';

    // Auto save sync
    const autoSaveCheck = document.getElementById('settingsAutoSave');
    if (autoSaveCheck) autoSaveCheck.checked = localStorage.getItem('cvAutoSave') === 'true';
    const intervalSelect = document.getElementById('settingsSaveInterval');
    if (intervalSelect) intervalSelect.value = localStorage.getItem('cvSaveInterval') || '30';

    // Accent color grid
    const grid = document.getElementById('settingsColorGrid');
    grid.innerHTML = '';
    const currentTheme = localStorage.getItem('cvTheme') || 'indigo';
    Object.entries(colorThemes).forEach(([name, hex]) => {
        const dot = document.createElement('div');
        dot.className = 'settings-color-dot' + (name === currentTheme ? ' active' : '');
        dot.style.background = hex;
        dot.title = name.charAt(0).toUpperCase() + name.slice(1);
        dot.onclick = () => {
            applyAccentColor(hex);
            localStorage.setItem('cvTheme', name);
            grid.querySelectorAll('.settings-color-dot').forEach(d => d.classList.remove('active'));
            dot.classList.add('active');
        };
        grid.appendChild(dot);
    });

    document.getElementById('settingsOverlay').classList.add('active');
    document.getElementById('settingsModal').classList.add('active');
}

function closeSettings() {
    document.getElementById('settingsOverlay').classList.remove('active');
    document.getElementById('settingsModal').classList.remove('active');
}

function saveSettings() {
    const user = getCurrentUser();
    if (!user) return;

    const newName = document.getElementById('settingsName').value.trim();
    const newEmail = document.getElementById('settingsEmail').value.trim().toLowerCase();
    const currentPass = document.getElementById('settingsCurrentPass').value;
    const newPass = document.getElementById('settingsNewPass').value;
    const confirmPass = document.getElementById('settingsConfirmPass').value;
    const errorEl = document.getElementById('settingsError');

    if (!newName || !newEmail) {
        errorEl.textContent = 'Name and email are required';
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
        errorEl.textContent = 'Please enter a valid email';
        return;
    }

    const users = getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex === -1) return;

    if (newEmail !== user.email && users.find(u => u.email === newEmail)) {
        errorEl.textContent = 'Email already in use by another account';
        return;
    }

    if (newPass || confirmPass || currentPass) {
        if (!currentPass) {
            errorEl.textContent = 'Enter current password to change password';
            return;
        }
        if (users[userIndex].password !== btoa(currentPass)) {
            errorEl.textContent = 'Current password is incorrect';
            return;
        }
        if (newPass.length < 6) {
            errorEl.textContent = 'New password must be at least 6 characters';
            return;
        }
        if (newPass !== confirmPass) {
            errorEl.textContent = 'New passwords do not match';
            return;
        }
        users[userIndex].password = btoa(newPass);
    }

    users[userIndex].name = newName;
    users[userIndex].email = newEmail;
    saveUsers(users);

    const updatedUser = { id: user.id, name: newName, email: newEmail };
    setCurrentUser(updatedUser);

    const nameEl = document.getElementById('userDisplayName');
    if (nameEl) nameEl.textContent = newName;

    closeSettings();
    notify('Profile updated successfully', 'success');
}

function toggleThemeFromSettings(isDark) {
    const mode = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', mode);
    localStorage.setItem('cvMode', mode);
}

function toggleNotificationsFromSettings(isEnabled) {
    localStorage.setItem('cvNotifications', isEnabled ? 'true' : 'false');
    notify(isEnabled ? 'Notifications enabled' : 'Notifications disabled', 'info');
}

let autoSaveTimer = null;

function toggleAutoSave(isEnabled) {
    localStorage.setItem('cvAutoSave', isEnabled ? 'true' : 'false');
    if (isEnabled) {
        startAutoSave();
        notify('Auto save enabled', 'success');
    } else {
        stopAutoSave();
        notify('Auto save disabled', 'info');
    }
}

function setSaveInterval(seconds) {
    localStorage.setItem('cvSaveInterval', seconds);
    const autoSave = localStorage.getItem('cvAutoSave') === 'true';
    if (autoSave) {
        stopAutoSave();
        startAutoSave();
    }
    notify(`Auto save interval set to ${seconds}s`, 'success');
}

function startAutoSave() {
    stopAutoSave();
    const interval = parseInt(localStorage.getItem('cvSaveInterval')) || 30;
    autoSaveTimer = setInterval(() => {
        autoSaveCV();
    }, interval * 1000);
}

function stopAutoSave() {
    if (autoSaveTimer) {
        clearInterval(autoSaveTimer);
        autoSaveTimer = null;
    }
}

function autoSaveCV() {
    const data = {};
    document.querySelectorAll('[data-id]').forEach(el => {
        data[el.getAttribute('data-id')] = el.innerHTML;
    });
    localStorage.setItem(`cvData_${currentProfile}`, JSON.stringify(data));
    const img = document.querySelector('#profileImage img');
    if (img) localStorage.setItem(`cvImage_${currentProfile}`, img.src);
    localStorage.setItem(`cvSections_${currentProfile}`, document.getElementById('cvSections').innerHTML);
    notify('Auto saved', 'success');
}

// ---- Data Management ----
function exportAllData() {
    const exportData = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        user: getCurrentUser(),
        language: currentLang,
        theme: localStorage.getItem('cvTheme') || 'indigo',
        mode: localStorage.getItem('cvMode') || 'light',
        font: localStorage.getItem('cvFont') || 'Inter',
        profiles: JSON.parse(localStorage.getItem('cvStudioUsers') || '[]'),
        cvData: {},
        cvImages: {},
        cvSections: {},
        versions: JSON.parse(localStorage.getItem('cvVersions') || '[]')
    };

    const profile = currentProfile || 'default';
    const cvData = localStorage.getItem(`cvData_${profile}`);
    const cvImage = localStorage.getItem(`cvImage_${profile}`);
    const cvSections = localStorage.getItem(`cvSections_${profile}`);

    if (cvData) exportData.cvData[profile] = JSON.parse(cvData);
    if (cvImage) exportData.cvImages[profile] = cvImage;
    if (cvSections) exportData.cvSections[profile] = localStorage.getItem(`cvSections_${profile}`);

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xynora-cv-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Data exported successfully', 'success');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (!data.version) {
                notify('Invalid backup file format', 'error');
                return;
            }

            if (data.profiles) {
                localStorage.setItem('cvStudioUsers', JSON.stringify(data.profiles));
            }
            if (data.language) {
                currentLang = data.language;
                localStorage.setItem('cvLang', data.language);
            }
            if (data.theme) {
                localStorage.setItem('cvTheme', data.theme);
                applyAccentColor(colorThemes[data.theme] || colorThemes.indigo);
            }
            if (data.mode) {
                localStorage.setItem('cvMode', data.mode);
                document.documentElement.setAttribute('data-theme', data.mode);
            }
            if (data.font) {
                localStorage.setItem('cvFont', data.font);
                applyFont(data.font);
            }
            if (data.cvData) {
                Object.entries(data.cvData).forEach(([key, val]) => {
                    localStorage.setItem(`cvData_${key}`, JSON.stringify(val));
                });
            }
            if (data.cvImages) {
                Object.entries(data.cvImages).forEach(([key, val]) => {
                    localStorage.setItem(`cvImage_${key}`, val);
                });
            }
            if (data.cvSections) {
                Object.entries(data.cvSections).forEach(([key, val]) => {
                    localStorage.setItem(`cvSections_${key}`, val);
                });
            }
            if (data.versions) {
                localStorage.setItem('cvVersions', JSON.stringify(data.versions));
            }

            notify('Data imported successfully! Reloading...', 'success');
            setTimeout(() => location.reload(), 1500);
        } catch (err) {
            notify('Failed to import data. Invalid file.', 'error');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}

function requestDeleteAccount() {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:99999;display:flex;align-items:center;justify-content:center;';
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };

    const modal = document.createElement('div');
    modal.style.cssText = 'background:var(--bg-secondary);border-radius:16px;padding:var(--space-6);max-width:420px;width:90%;text-align:center;border:1px solid var(--border-primary);';
    modal.innerHTML = `
        <div style="width:64px;height:64px;border-radius:50%;background:rgba(239,68,68,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto var(--space-4);">
            <i class="fas fa-exclamation-triangle" style="font-size:1.5rem;color:#ef4444;"></i>
        </div>
        <h3 style="font-size:1.2rem;font-weight:700;color:var(--text-primary);margin-bottom:var(--space-2);">Delete Account</h3>
        <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:var(--space-4);">This will permanently delete your account and all associated data. This action cannot be undone.</p>
        <div style="display:flex;gap:var(--space-3);justify-content:center;">
            <button class="btn btn-ghost" onclick="this.closest('div[style]').parentElement.remove()">Cancel</button>
            <button class="btn btn-primary" style="background:#ef4444;" onclick="deleteAccount()">Delete Everything</button>
        </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);
}

function deleteAccount() {
    const user = getCurrentUser();
    if (!user) return;

    const users = getUsers();
    const updated = users.filter(u => u.id !== user.id);
    localStorage.setItem('cvStudioUsers', JSON.stringify(updated));

    ['cvData_default', 'cvImage_default', 'cvSections_default', 'cvLang', 'cvMode', 'cvTheme', 'cvFont', 'cvStudioCurrentUser', 'cvVersions'].forEach(key => {
        localStorage.removeItem(key);
    });

    localStorage.removeItem('cvStudioCurrentUser');
    document.getElementById('appWrapper').style.display = 'none';
    document.getElementById('authPage').style.display = 'flex';
    showLogin();
    notify('Account and all data deleted', 'success');
}

let isEditMode = false;
let currentProfile = 'default';
let undoStack = [];
let redoStack = [];

const colorThemes = {
    indigo: '#6366f1', rose: '#f43f5e', emerald: '#10b981', amber: '#f59e0b',
    sky: '#3b82f6', violet: '#8b5cf6', teal: '#14b8a6', sunset: '#f97316',
    slate: '#475569', dark: '#18181b'
};

const cvTranslations = {
    en: {
        contact: 'Contact', summary: 'Professional Summary', experience: 'Work Experience',
        education: 'Education', skills: 'Skills', projects: 'Projects',
        languages: 'Languages', certifications: 'Certifications', interests: 'Interests',
        awards: 'Awards', volunteer: 'Volunteer Work', references: 'References',
        save: 'Save', edit: 'Edit Mode', export: 'Export', templates: 'Templates', design: 'Design',
        undo: 'Undo', redo: 'Redo', 'edit-mode': 'Edit Mode', 'save-cv': 'Save',
        'add-experience': 'Add Experience', 'add-education': 'Add Education',
        'add-skill': 'Add Skill', 'add-language': 'Add Language',
        'add-project': 'Add Project', 'add-certification': 'Add Certification',
        'add-reference': 'Add Reference', 'add-section': 'Add Section',
        'cover-letter': 'Cover Letter', 'resume-score': 'Resume Score',
        'keyword-optimizer': 'Keyword Optimizer', 'export': 'Export',
        'templates': 'Templates', 'design': 'Design', 'sections': 'Sections',
        'editor': 'Editor', 'default-cv': 'Default CV', 'new-profile': 'New Profile',
        'dark-mode': 'Dark Mode', 'light-mode': 'Light Mode',
        'logout': 'Logout', 'settings': 'Settings',
        'close-sidebar': 'Close sidebar', 'open-sidebar': 'Open sidebar',
        'profile-image': 'Profile Image', 'remove-photo': 'Remove Photo',
        'advanced-edit': 'Advanced Edit',
        'cover-letter-preview': 'Preview', 'copy-to-clipboard': 'Copy to clipboard',
        'download-txt': 'Download as TXT', 'copy-linkedin': 'Copy for LinkedIn',
        'copy-indeed': 'Copy for Indeed', 'copy-email': 'Copy for Email',
        'export-pdf': 'Export as PDF', 'export-docx': 'Export as DOCX',
        'export-txt-ats': 'Export as TXT (ATS)', 'export-markdown': 'Export as Markdown',
        'export-latex': 'Export as LaTeX', 'export-image': 'Export as Image',
        'export-html': 'Export as HTML', 'print': 'Print',
        'generate-cover-letter': 'Generate Cover Letter',
        'your-cover-letter-appears': 'Your cover letter will appear here',
        'fill-details-click-generate': 'Fill in the details on the left and click Generate to create your professional cover letter.',
        'your-cv-will-appear': 'Your CV will appear here',
        'fill-details-generate-cv': 'Fill in the details and generate your CV',
        'professional': 'Professional', 'modern': 'Modern', 'creative': 'Creative', 'executive': 'Executive',
        'professional-tone': 'Professional', 'enthusiastic': 'Enthusiastic',
        'confident': 'Confident', 'concise': 'Concise',
        'name': 'Name', 'email': 'Email', 'phone': 'Phone', 'location': 'Location',
        'website': 'Website', 'linkedin': 'LinkedIn', 'github': 'GitHub',
        'job-title': 'Job Title', 'company': 'Company', 'date': 'Date',
        'degree': 'Degree', 'school': 'School', 'gpa': 'GPA',
        'skill': 'Skill', 'proficiency': 'Proficiency',
        'language': 'Language', 'level': 'Level', 'native': 'Native', 'intermediate': 'Intermediate',
        'certification-name': 'Certification', 'issue-date': 'Issue Date',
        'project-name': 'Project', 'project-desc': 'Description', 'tech-used': 'Technologies',
        'reference-name': 'Name', 'reference-role': 'Role', 'reference-contact': 'Contact',
        'summary-placeholder': 'Write a brief professional summary...',
        'search-jobs': 'Search jobs...', 'no-results': 'No results found',
        'save-success': 'CV saved successfully', 'auto-save': 'Auto-saved',
        'copy-success': 'Copied to clipboard', 'download-start': 'Download started',
        'export-error': 'Export failed. Please try again.', 'export-success': 'Export complete',
        'profile-saved': 'Profile saved', 'profile-deleted': 'Profile deleted',
        'are-you-sure': 'Are you sure?', 'delete-confirm': 'This action cannot be undone.',
        'cancel': 'Cancel', 'confirm': 'Confirm', 'close': 'Close', 'done': 'Done',
    },
    es: {
        contact: 'Contacto', summary: 'Resumen Profesional', experience: 'Experiencia Laboral',
        education: 'Educacion', skills: 'Habilidades', projects: 'Proyectos',
        languages: 'Idiomas', certifications: 'Certificaciones', interests: 'Intereses',
        awards: 'Premios', volunteer: 'Trabajo Voluntario', references: 'Referencias',
        save: 'Guardar', edit: 'Modo Edicion', export: 'Exportar', templates: 'Plantillas', design: 'Diseno',
        undo: 'Deshacer', redo: 'Rehacer', 'edit-mode': 'Modo Edicion', 'save-cv': 'Guardar',
        'add-experience': 'Anadir Experiencia', 'add-education': 'Anadir Educacion',
        'add-skill': 'Anadir Habilidad', 'add-language': 'Anadir Idioma',
        'add-project': 'Anadir Proyecto', 'add-certification': 'Anadir Certificacion',
        'add-reference': 'Anadir Referencia', 'add-section': 'Anadir Seccion',
        'cover-letter': 'Carta de Presentacion', 'resume-score': 'Puntuacion CV',
        'keyword-optimizer': 'Optimizador de Palabras Clave', 'export': 'Exportar',
        'templates': 'Plantillas', 'design': 'Diseno', 'sections': 'Secciones',
        'editor': 'Editor', 'default-cv': 'CV Predeterminado', 'new-profile': 'Nuevo Perfil',
        'dark-mode': 'Modo Oscuro', 'light-mode': 'Modo Claro',
        'logout': 'Cerrar Sesion', 'settings': 'Configuracion',
        'close-sidebar': 'Cerrar barra lateral', 'open-sidebar': 'Abrir barra lateral',
        'profile-image': 'Imagen de Perfil', 'remove-photo': 'Eliminar Foto',
        'advanced-edit': 'Edicion Avanzada',
        'cover-letter-preview': 'Vista Previa', 'copy-to-clipboard': 'Copiar al portapapeles',
        'download-txt': 'Descargar como TXT', 'copy-linkedin': 'Copiar para LinkedIn',
        'copy-indeed': 'Copiar para Indeed', 'copy-email': 'Copiar para Email',
        'export-pdf': 'Exportar como PDF', 'export-docx': 'Exportar como DOCX',
        'export-txt-ats': 'Exportar como TXT (ATS)', 'export-markdown': 'Exportar como Markdown',
        'export-latex': 'Exportar como LaTeX', 'export-image': 'Exportar como Imagen',
        'export-html': 'Exportar como HTML', 'print': 'Imprimir',
        'generate-cover-letter': 'Generar Carta de Presentacion',
        'your-cover-letter-appears': 'Tu carta de presentacion aparecera aqui',
        'fill-details-click-generate': 'Completa los datos y genera tu carta profesional',
        'your-cv-will-appear': 'Tu CV aparecera aqui',
        'fill-details-generate-cv': 'Completa los datos y genera tu CV',
        'professional': 'Profesional', 'modern': 'Moderno', 'creative': 'Creativo', 'executive': 'Ejecutivo',
        'professional-tone': 'Profesional', 'enthusiastic': 'Entusiasta',
        'confident': 'Seguro', 'concise': 'Conciso',
        'name': 'Nombre', 'email': 'Email', 'phone': 'Telefono', 'location': 'Ubicacion',
        'website': 'Sitio Web', 'linkedin': 'LinkedIn', 'github': 'GitHub',
        'job-title': 'Puesto', 'company': 'Empresa', 'date': 'Fecha',
        'degree': 'Grado', 'school': 'Escuela', 'gpa': 'Promedio',
        'skill': 'Habilidad', 'proficiency': 'Nivel',
        'language': 'Idioma', 'level': 'Nivel', 'native': 'Nativo', 'intermediate': 'Intermedio',
        'certification-name': 'Certificacion', 'issue-date': 'Fecha de Emision',
        'project-name': 'Proyecto', 'project-desc': 'Descripcion', 'tech-used': 'Tecnologias',
        'reference-name': 'Nombre', 'reference-role': 'Cargo', 'reference-contact': 'Contacto',
        'summary-placeholder': 'Escribe un resumen profesional...',
        'search-jobs': 'Buscar empleos...', 'no-results': 'Sin resultados',
        'save-success': 'CV guardado exitosamente', 'auto-save': 'Guardado automatico',
        'copy-success': 'Copiado al portapapeles', 'download-start': 'Descarga iniciada',
        'export-error': 'Error al exportar', 'export-success': 'Exportacion completada',
        'profile-saved': 'Perfil guardado', 'profile-deleted': 'Perfil eliminado',
        'are-you-sure': 'Seguro?', 'delete-confirm': 'Esta accion no se puede deshacer.',
        'cancel': 'Cancelar', 'confirm': 'Confirmar', 'close': 'Cerrar', 'done': 'Listo',
    },
    fr: {
        contact: 'Contact', summary: 'Rsum Professionnel', experience: 'Experience Professionnelle',
        education: 'Formation', skills: 'Competences', projects: 'Projets',
        languages: 'Langues', certifications: 'Certifications', interests: 'Interets',
        awards: 'Distinctions', volunteer: 'Benevolat', references: 'References',
        save: 'Enregistrer', edit: 'Mode Modification', export: 'Exporter', templates: 'Modeles', design: 'Design',
        undo: 'Annuler', redo: 'Refaire', 'edit-mode': 'Mode Modification', 'save-cv': 'Enregistrer',
        'add-experience': 'Ajouter Experience', 'add-education': 'Ajouter Formation',
        'add-skill': 'Ajouter Competence', 'add-language': 'Ajouter Langue',
        'add-project': 'Ajouter Projet', 'add-certification': 'Ajouter Certification',
        'add-reference': 'Ajouter Reference', 'add-section': 'Ajouter Section',
        'cover-letter': 'Lettre de Motivation', 'resume-score': 'Score CV',
        'keyword-optimizer': 'Optimiseur de Mots-Cle', 'export': 'Exporter',
        'templates': 'Modeles', 'design': 'Design', 'sections': 'Sections',
        'editor': 'Editeur', 'default-cv': 'CV Par Defaut', 'new-profile': 'Nouveau Profil',
        'dark-mode': 'Mode Sombre', 'light-mode': 'Mode Claire',
        'logout': 'Deconnexion', 'settings': 'Parametres',
        'close-sidebar': 'Fermer la barre laterale', 'open-sidebar': 'Ouvrir la barre laterale',
        'profile-image': 'Photo de Profil', 'remove-photo': 'Supprimer la Photo',
        'advanced-edit': 'Edition Avancee',
        'cover-letter-preview': 'Apercu', 'copy-to-clipboard': 'Copier dans le presse-papiers',
        'download-txt': 'Telecharger en TXT', 'copy-linkedin': 'Copier pour LinkedIn',
        'copy-indeed': 'Copier pour Indeed', 'copy-email': 'Copier pour Email',
        'export-pdf': 'Exporter en PDF', 'export-docx': 'Exporter en DOCX',
        'export-txt-ats': 'Exporter en TXT (ATS)', 'export-markdown': 'Exporter en Markdown',
        'export-latex': 'Exporter en LaTeX', 'export-image': 'Exporter en Image',
        'export-html': 'Exporter en HTML', 'print': 'Imprimer',
        'generate-cover-letter': "Generer la Lettre de Motivation",
        'your-cover-letter-appears': 'Votre lettre apparaitra ici',
        'fill-details-click-generate': 'Remplissez les champs et generez votre lettre',
        'your-cv-will-appear': 'Votre CV apparaitra ici',
        'fill-details-generate-cv': 'Remplissez les champs et generez votre CV',
        'professional': 'Professionnel', 'modern': 'Moderne', 'creative': 'Creatif', 'executive': 'Executif',
        'professional-tone': 'Professionnel', 'enthusiastic': 'Enthousiaste',
        'confident': 'Confiant', 'concise': 'Concis',
        'name': 'Nom', 'email': 'Email', 'phone': 'Telephone', 'location': 'Lieu',
        'website': 'Site Web', 'linkedin': 'LinkedIn', 'github': 'GitHub',
        'job-title': 'Poste', 'company': 'Entreprise', 'date': 'Date',
        'degree': 'Diplome', 'school': 'Etablissement', 'gpa': 'Moyenne',
        'skill': 'Competence', 'proficiency': 'Niveau',
        'language': 'Langue', 'level': 'Niveau', 'native': 'Natal', 'intermediate': 'Intermediaire',
        'certification-name': 'Certification', 'issue-date': 'Date de Delivrance',
        'project-name': 'Projet', 'project-desc': 'Description', 'tech-used': 'Technologies',
        'reference-name': 'Nom', 'reference-role': 'Fonction', 'reference-contact': 'Contact',
        'summary-placeholder': 'Redigez un resume professionnel...',
        'search-jobs': 'Rechercher des emplois...', 'no-results': 'Aucun resultat',
        'save-success': 'CV enregistre avec succes', 'auto-save': 'Sauvegarde auto',
        'copy-success': 'Copie dans le presse-papiers', 'download-start': 'Telechargement demarre',
        'export-error': 'Erreur d\'exportation', 'export-success': 'Exportation terminee',
        'profile-saved': 'Profil enregistre', 'profile-deleted': 'Profil supprime',
        'are-you-sure': 'Etes-vous sûr?', 'delete-confirm': 'Cette action est irreversible.',
        'cancel': 'Annuler', 'confirm': 'Confirmer', 'close': 'Fermer', 'done': 'Termine',
    }
};

let currentLang = localStorage.getItem('cvLang') || 'en';

function setLanguage(lang) {
    currentLang = lang;
    localStorage.setItem('cvLang', lang);
    applyLanguageToCV();
    const langSelect = document.getElementById('settingsLanguage');
    if (langSelect) langSelect.value = lang;
    notify(`Language set to ${lang.toUpperCase()}`, 'success');
}

function applyLanguageToCV() {
    const t = cvTranslations[currentLang] || cvTranslations.en;
    document.querySelectorAll('.cv-section-header h2').forEach(h2 => {
        const original = h2.getAttribute('data-original') || h2.textContent.trim().replace(/<[^>]*>/g, '');
        if (!h2.getAttribute('data-original')) h2.setAttribute('data-original', original);
        const text = original.toLowerCase().replace(/<[^>]*>/g, '');
        for (const [k, v] of Object.entries(cvTranslations.en)) {
            if (text.includes(k.toLowerCase()) && t[k]) {
                h2.innerHTML = h2.innerHTML.replace(RegExp(original.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), t[k]);
                return;
            }
        }
    });
}

// ---- Initialize ----
document.addEventListener('DOMContentLoaded', () => {
    try {
        const user = getCurrentUser();
        console.log('Current user:', user ? user.name : 'none');
        
        if (user && user.email === 'guest@xynora.app') {
            clearCurrentUser();
        }
        if (user && user.email !== 'guest@xynora.app') {
            document.getElementById('authPage').style.display = 'none';
            document.getElementById('appWrapper').style.display = 'block';
            document.getElementById('appWrapper').style.opacity = '1';
            const nameEl = document.getElementById('userDisplayName');
            if (nameEl) nameEl.textContent = user.name;
            console.log('User authenticated, initializing app');
            initApp();
        } else {
            document.documentElement.removeAttribute('data-session');
            document.getElementById('authPage').style.display = 'flex';
            document.getElementById('appWrapper').style.display = 'none';
            showLogin();
        }
    } catch (error) {
        console.error('Error in DOMContentLoaded:', error);
        notify('Error loading application', 'error');
    }
});

function initApp() {
    try {
        loadAll();
        initObserver();
        initDragDrop();
        initKeyboard();
        initImageUpload();
        initClickOutside();
        initPhotoUpload();
        initAboutSection();
        if (localStorage.getItem('cvAutoSave') === 'true') {
            startAutoSave();
        }
    } catch (error) {
        console.error('Error initializing app:', error);
        notify('Error loading app. Please try logging in again.', 'error');
    }
}

function initAboutSection() {
    const yearEl = document.getElementById('currentYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
}

// ---- Load All ----
function loadAll() {
    const theme = localStorage.getItem('cvTheme') || 'indigo';
    const mode = localStorage.getItem('cvMode') || 'light';
    const font = localStorage.getItem('cvFont') || 'Inter';
    const headingFont = localStorage.getItem('cvHeadingFont');
    const profile = localStorage.getItem('cvProfile') || 'default';
    
    currentProfile = profile;
    document.documentElement.setAttribute('data-theme', mode);
    applyAccentColor(colorThemes[theme] || colorThemes.indigo);
    applyFont(font);

    if (headingFont) {
        const container = document.querySelector('.cv-container');
        if (container) {
            container.style.setProperty('--cv-heading-font', `'${headingFont}', sans-serif`);
        }
    }

    loadProfiles();
    loadCVData();
}

// ---- Panel Switch ----
function switchPanel(name) {
    // Close all modals first
    closeAllModals();

    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item[data-panel]').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.nav-item[data-tool]').forEach(n => n.classList.remove('active'));
    
    document.getElementById(`${name}Panel`)?.classList.add('active');
    document.querySelector(`[data-panel="${name}"]`)?.classList.add('active');
    
    document.getElementById('pageTitle').textContent = name.charAt(0).toUpperCase() + name.slice(1);
    document.getElementById('breadcrumbCurrent').textContent = name.charAt(0).toUpperCase() + name.slice(1);
}

function closeAllModals() {
    // Cover Letter
    document.getElementById('coverLetterOverlay')?.classList.remove('active');
    document.getElementById('coverLetterModal')?.classList.remove('active');
    // Resume Score
    document.getElementById('scoreOverlay')?.classList.remove('active');
    document.getElementById('scoreModal')?.classList.remove('active');
    // Keyword Optimizer
    document.getElementById('keywordOverlay')?.classList.remove('active');
    document.getElementById('keywordModal')?.classList.remove('active');
    // QR Code
    document.getElementById('qrOverlay').style.display = 'none';
    document.getElementById('qrModal').style.display = 'none';
    // AI Assistant
    document.getElementById('aiAssistant')?.classList.remove('active');
    document.getElementById('aiOverlay')?.classList.remove('active');
    // Version History
    document.getElementById('versionHistory')?.classList.remove('active');
    document.getElementById('versionOverlay')?.classList.remove('active');
    // LinkedIn
    document.getElementById('linkedinModal')?.classList.remove('active');
    document.getElementById('linkedinOverlay')?.classList.remove('active');
    // Photo Editor
    document.getElementById('photoEditorModal')?.classList.remove('active');
    document.getElementById('photoOverlay')?.classList.remove('active');
    // Responsive Preview
    document.getElementById('responsivePreview')?.classList.remove('active');
    document.getElementById('responsiveOverlay')?.classList.remove('active');
    // Progress Dashboard
    document.getElementById('progressDashboard')?.classList.remove('active');
    document.getElementById('progressOverlay')?.classList.remove('active');
    // Settings
    document.getElementById('settingsOverlay')?.classList.remove('active');
    document.getElementById('settingsModal')?.classList.remove('active');
}

// ---- Sidebar Toggle ----
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// ---- Edit Mode ----
function toggleEditMode() {
    isEditMode = !isEditMode;
    const btn = document.getElementById('editToggle');
    const container = document.querySelector('.cv-container');
    
    if (isEditMode) {
        container.classList.add('edit-mode');
        btn.classList.add('btn-primary');
        btn.classList.remove('btn-ghost');
        document.querySelectorAll('[contenteditable]').forEach(el => el.contentEditable = 'true');
        showDeleteButtons();
        notify('Edit mode enabled', 'info');
    } else {
        container.classList.remove('edit-mode');
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-ghost');
        document.querySelectorAll('[contenteditable]').forEach(el => el.contentEditable = 'false');
        hideDeleteButtons();
        saveCV();
    }
}

// ---- Save / Load ----
function saveCV() {
    const data = {};
    document.querySelectorAll('[data-id]').forEach(el => {
        data[el.getAttribute('data-id')] = el.innerHTML;
    });
    localStorage.setItem(`cvData_${currentProfile}`, JSON.stringify(data));
    
    const img = document.querySelector('#profileImage img');
    if (img) localStorage.setItem(`cvImage_${currentProfile}`, img.src);

    localStorage.setItem(`cvSections_${currentProfile}`, document.getElementById('cvSections').innerHTML);
    notify('CV saved', 'success');
    
    if (typeof trackSave === 'function') trackSave();
    if (typeof checkAchievements === 'function') checkAchievements();
}

function loadCVData() {
    const data = localStorage.getItem(`cvData_${currentProfile}`);
    if (data) {
        const parsed = JSON.parse(data);
        const entries = Array.isArray(parsed) ? parsed : Object.entries(parsed);
        entries.forEach(([key, val]) => {
            const el = document.querySelector(`[data-id="${key}"]`);
            if (el) el.innerHTML = val;
        });
    }
    
    // Load photo (new system)
    loadSavedPhoto();
    
    const sections = localStorage.getItem(`cvSections_${currentProfile}`);
    if (sections) {
        document.getElementById('cvSections').innerHTML = sections;
        initDragDrop();
    }
}

// ---- Profiles ----
function loadProfiles() {
    const profiles = JSON.parse(localStorage.getItem('cvProfiles') || '["default"]');
    const list = document.getElementById('profilesList');
    list.innerHTML = '';
    
    profiles.forEach(p => {
        const btn = document.createElement('button');
        btn.className = `nav-item profile-item ${p === currentProfile ? 'active' : ''}`;
        btn.setAttribute('data-profile', p);
        btn.innerHTML = `<i class="fas fa-user"></i><span>${p === 'default' ? 'Default CV' : p}</span>`;
        btn.onclick = () => loadProfile(p);
        list.appendChild(btn);
    });
}

function createNewProfile() {
    const name = prompt('Profile name:');
    if (name?.trim()) {
        const profiles = JSON.parse(localStorage.getItem('cvProfiles') || '["default"]');
        profiles.push(name.trim());
        localStorage.setItem('cvProfiles', JSON.stringify(profiles));
        loadProfile(name.trim());
    }
}

function loadProfile(name) {
    currentProfile = name;
    localStorage.setItem('cvProfile', name);
    location.reload();
}

// ---- Templates ----
const templateStyles = {
    modern: { sidebar: '#6366f1', radius: '16px', font: 'Inter' },
    executive: { sidebar: '#1e293b', radius: '4px', font: 'Georgia', accent: '#d4af37' },
    corporate: { sidebar: '#0f172a', radius: '0px', font: 'Arial' },
    manager: { sidebar: '#1e3a5f', radius: '8px', font: 'Inter' },
    creative: { sidebar: '#ec4899', radius: '20px', font: 'Poppins' },
    designer: { sidebar: '#7c3aed', radius: '24px', font: 'Inter' },
    photographer: { sidebar: '#0f0f0f', radius: '8px', font: 'Inter' },
    artist: { sidebar: '#f97316', radius: '16px', font: 'Poppins' },
    tech: { sidebar: '#0d1117', radius: '8px', font: 'JetBrains Mono', dark: true },
    medical: { sidebar: '#059669', radius: '8px', font: 'Inter' },
    legal: { sidebar: '#78350f', radius: '4px', font: 'Georgia' },
    academic: { sidebar: '#1e3a5f', radius: '4px', font: 'Times New Roman' },
    writer: { sidebar: '#374151', radius: '0px', font: 'Georgia' },
    single: { sidebar: 'transparent', radius: '0px', layout: 'single' },
    twocolumn: { sidebar: '#1e293b', radius: '0px', font: 'Inter' },
    infographic: { sidebar: '#0ea5e9', radius: '12px', font: 'Inter' },
    timeline: { sidebar: '#6366f1', radius: '8px', font: 'Inter' },
    card: { sidebar: '#f8fafc', radius: '16px', font: 'Inter', cardStyle: true },
    graduate: { sidebar: '#10b981', radius: '12px', font: 'Inter' },
    career: { sidebar: '#8b5cf6', radius: '8px', font: 'Inter' },
    freelancer: { sidebar: '#f59e0b', radius: '16px', font: 'Inter' },
    minimal: { sidebar: '#ffffff', radius: '0px', font: 'Inter', minimal: true }
};

function applyTemplate(name) {
    const style = templateStyles[name];
    if (!style) return;
    
    document.querySelectorAll('.template-card').forEach(c => c.classList.remove('active'));
    event.target.closest('.template-card')?.classList.add('active');
    
    const container = document.querySelector('.cv-container');
    const sidebar = document.querySelector('.cv-sidebar');
    const main = document.querySelector('.cv-main');
    
    // Apply sidebar color
    if (style.sidebar !== 'transparent') {
        sidebar.style.background = style.sidebar;
    } else {
        sidebar.style.background = 'var(--bg-tertiary)';
    }
    
    // Apply border radius
    container.style.borderRadius = style.radius;
    
    // Apply font
    if (style.font) {
        container.style.fontFamily = `'${style.font}', sans-serif`;
        localStorage.setItem('cvFont', style.font);
    }
    
    // Apply dark mode for tech template
    if (style.dark) {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('cvMode', 'dark');
    }
    
    // Apply minimal style
    if (style.minimal) {
        sidebar.style.display = 'none';
        container.style.gridTemplateColumns = '1fr';
    } else {
        sidebar.style.display = '';
        container.style.gridTemplateColumns = '';
    }
    
    // Apply card style
    if (style.cardStyle) {
        document.querySelectorAll('.timeline-content, .project-card, .cert-item').forEach(el => {
            el.style.background = 'white';
            el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
        });
    } else {
        document.querySelectorAll('.timeline-content, .project-card, .cert-item').forEach(el => {
            el.style.background = '';
            el.style.boxShadow = '';
        });
    }
    
    localStorage.setItem('cvTemplate', name);
    notify(`${name.charAt(0).toUpperCase() + name.slice(1)} template applied`, 'success');
    if (typeof unlockAchievement === 'function') unlockAchievement('template_used');
}

// ---- Design ----
function applyAccentColor(color) {
    document.documentElement.style.setProperty('--accent', color);
    document.documentElement.style.setProperty('--accent-hover', adjustBrightness(color, -15));
    document.documentElement.style.setProperty('--accent-light', `${color}15`);
    document.documentElement.style.setProperty('--accent-glow', `${color}40`);
}

function applyTheme(name) {
    applyAccentColor(colorThemes[name]);
    localStorage.setItem('cvTheme', name);
    document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
    event.target.classList.add('active');
    notify(`${name} theme applied`, 'success');
}

function applyCustomTheme(color) {
    applyAccentColor(color);
    localStorage.setItem('cvTheme', 'custom');
}

function applyFont(font) {
    const container = document.querySelector('.cv-container');
    container.style.fontFamily = `'${font}', sans-serif`;
    container.style.removeProperty('--cv-heading-font');
    localStorage.setItem('cvFont', font);
    localStorage.removeItem('cvHeadingFont');
    document.querySelectorAll('.font-btn').forEach(f => {
        f.classList.toggle('active', f.textContent.trim() === font);
    });
    document.querySelectorAll('.font-pairing-card').forEach(c => c.classList.remove('active'));
}

function applyFontPairing(headingFont, bodyFont) {
    const container = document.querySelector('.cv-container');
    container.style.fontFamily = `'${bodyFont}', sans-serif`;
    container.style.setProperty('--cv-heading-font', `'${headingFont}', sans-serif`);

    localStorage.setItem('cvFont', bodyFont);
    localStorage.setItem('cvHeadingFont', headingFont);

    document.querySelectorAll('.font-pairing-card').forEach(c => c.classList.remove('active'));
    event.currentTarget.classList.add('active');

    document.querySelectorAll('.font-btn').forEach(f => f.classList.remove('active'));

    notify(`Font pairing applied: ${headingFont} + ${bodyFont}`, 'success');
}

function applyFontSize(size) {
    document.querySelector('.cv-container').style.fontSize = size;
    document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
}

function applySpacing(space) {
    document.querySelector('.cv-sections').style.gap = space;
    document.querySelectorAll('.spacing-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
}

function adjustBrightness(hex, percent) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + percent));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + percent));
    const b = Math.min(255, Math.max(0, (num & 0x0000FF) + percent));
    return `#${(1 << 24 | r << 16 | g << 8 | b).toString(16).slice(1)}`;
}

// ---- Presets ----
const presets = {
    professional: { font: 'Inter', fontSize: '14px', fontWeight: '400', lineHeight: '1.6', accent: '#1e293b', borderRadius: '8px', shadow: 'md' },
    creative: { font: 'Poppins', fontSize: '14px', fontWeight: '400', lineHeight: '1.6', accent: '#ec4899', borderRadius: '16px', shadow: 'lg' },
    minimal: { font: 'Inter', fontSize: '13px', fontWeight: '400', lineHeight: '1.7', accent: '#6b7280', borderRadius: '0px', shadow: 'none' },
    bold: { font: 'Arial', fontSize: '15px', fontWeight: '700', lineHeight: '1.5', accent: '#ef4444', borderRadius: '12px', shadow: 'md' },
    elegant: { font: 'Georgia', fontSize: '14px', fontWeight: '400', lineHeight: '1.7', accent: '#4c1d95', borderRadius: '4px', shadow: 'lg' },
    nature: { font: 'Verdana', fontSize: '14px', fontWeight: '400', lineHeight: '1.6', accent: '#065f46', borderRadius: '12px', shadow: 'md' }
};

function applyPreset(name) {
    const preset = presets[name];
    if (!preset) return;
    
    applyFont(preset.font);
    applyFontSize(preset.fontSize);
    applyAccentColor(preset.accent);
    applyBorderRadius(preset.borderRadius);
    applyShadow(preset.shadow);
    
    document.querySelector('#fontSizeSlider').value = parseInt(preset.fontSize);
    document.getElementById('fontSizeValue').textContent = preset.fontSize;
    document.querySelector('#fontWeightSlider').value = preset.fontWeight;
    document.getElementById('fontWeightValue').textContent = preset.fontWeight;
    document.querySelector('#lineHeightSlider').value = parseFloat(preset.lineHeight) * 10;
    document.getElementById('lineHeightValue').textContent = preset.lineHeight;
    
    document.querySelectorAll('.preset-card').forEach(c => c.classList.remove('active'));
    event.target.closest('.preset-card')?.classList.add('active');
    
    notify(`${name.charAt(0).toUpperCase() + name.slice(1)} preset applied`, 'success');
}

// ---- Font Size Slider ----
function applyFontSizeSlider(size) {
    document.querySelector('.cv-container').style.fontSize = `${size}px`;
    document.getElementById('fontSizeValue').textContent = `${size}px`;
}

// ---- Font Weight ----
function applyFontWeight(weight) {
    document.querySelector('.cv-container').style.fontWeight = weight;
    document.getElementById('fontWeightValue').textContent = weight;
}

// ---- Line Height ----
function applyLineHeight(value) {
    const height = value / 10;
    document.querySelector('.cv-container').style.lineHeight = height;
    document.getElementById('lineHeightValue').textContent = height.toFixed(1);
}

// ---- Letter Spacing ----
function applyLetterSpacing(value) {
    document.querySelector('.cv-container').style.letterSpacing = `${value}px`;
    document.getElementById('letterSpacingValue').textContent = `${value}px`;
}

// ---- Word Spacing ----
function applyWordSpacing(value) {
    document.querySelector('.cv-container').style.wordSpacing = `${value}px`;
    document.getElementById('wordSpacingValue').textContent = `${value}px`;
}

// ---- Text Transform ----
function applyTextTransform(transform) {
    document.querySelector('.cv-container').style.textTransform = transform;
    document.querySelectorAll('.design-card .size-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
}

// ---- Background Patterns ----
function applyBackground(pattern) {
    const container = document.querySelector('.cv-container');
    container.classList.remove('pattern-dots', 'pattern-lines', 'pattern-grid', 'pattern-diagonal', 'pattern-cross');
    if (pattern !== 'none') container.classList.add(`pattern-${pattern}`);
    
    document.querySelectorAll('.pattern-btn').forEach(b => b.classList.remove('active'));
    event.target.closest('.pattern-btn')?.classList.add('active');
}

// ---- Gradient ----
function applyGradient(gradient) {
    const container = document.querySelector('.cv-container');
    container.style.backgroundImage = gradient !== 'none' ? gradient : '';
}

// ---- Background Opacity ----
function applyBgOpacity(value) {
    document.querySelector('.cv-main').style.opacity = value / 100;
    document.getElementById('bgOpacityValue').textContent = `${value}%`;
}

// ---- Border Radius ----
function applyBorderRadius(radius) {
    document.querySelector('.cv-container').style.borderRadius = radius;
    document.querySelectorAll('.design-card .size-btn').forEach(b => b.classList.remove('active'));
    event.target?.classList.add('active');
}

function applyBorderRadiusSlider(value) {
    document.querySelector('.cv-container').style.borderRadius = `${value}px`;
    document.getElementById('borderRadiusValue').textContent = `${value}px`;
}

// ---- Border Color ----
function applyBorderColor(color) {
    document.querySelector('.cv-container').style.borderColor = color;
}

// ---- Shadows ----
function applyShadow(level) {
    const container = document.querySelector('.cv-container');
    const shadows = {
        none: 'none',
        sm: '0 1px 3px rgba(0,0,0,0.1)',
        md: '0 4px 12px rgba(0,0,0,0.12)',
        lg: '0 10px 30px rgba(0,0,0,0.15)',
        glow: `0 0 30px ${getComputedStyle(document.documentElement).getPropertyValue('--accent-glow')}`
    };
    container.style.boxShadow = shadows[level] || shadows.md;
    
    document.querySelectorAll('.design-card .size-btn').forEach(b => b.classList.remove('active'));
    event.target?.classList.add('active');
}

// ---- Shadow Intensity ----
function applyShadowIntensity(value) {
    const intensity = value / 100;
    const container = document.querySelector('.cv-container');
    container.style.boxShadow = `0 4px ${12 + value / 5}px rgba(0,0,0,${intensity * 0.2})`;
    document.getElementById('shadowIntensityValue').textContent = `${value}%`;
}

// ---- Shadow Color ----
function applyShadowColor(color) {
    const container = document.querySelector('.cv-container');
    container.style.boxShadow = `0 4px 12px ${color}40`;
}

// ---- CV Width ----
function applyCVWidth(value) {
    document.querySelector('.cv-wrapper').style.maxWidth = `${value}px`;
    document.getElementById('cvWidthValue').textContent = `${value}px`;
}

// ---- CV Height ----
function applyCVHeight(value) {
    document.querySelector('.cv-container').style.minHeight = `${value}px`;
    document.getElementById('cvHeightValue').textContent = `${value}px`;
}

// ---- Column Gap ----
function applyColumnGap(value) {
    document.querySelector('.cv-container').style.gap = `${value}px`;
    document.getElementById('columnGapValue').textContent = `${value}px`;
}

// ---- CV Margin ----
function applyCVMargin(value) {
    document.querySelector('.cv-container').style.margin = `${value}px`;
    document.getElementById('cvMarginValue').textContent = `${value}px`;
}

// ---- Content Padding ----
function applyContentPadding(value) {
    document.querySelector('.cv-main').style.padding = `${value}px`;
    document.getElementById('contentPaddingValue').textContent = `${value}px`;
}

// ---- Section Gap ----
function applySectionGap(value) {
    document.querySelector('.cv-sections').style.gap = `${value}px`;
    document.getElementById('sectionGapValue').textContent = `${value}px`;
}

// ---- Blur ----
function applyBlur(value) {
    document.querySelector('.cv-sidebar').style.backdropFilter = `blur(${value}px)`;
    document.getElementById('blurValue').textContent = `${value}px`;
}

// ---- Gradient Direction ----
function applyGradientDirection(value) {
    const sidebar = document.querySelector('.cv-sidebar');
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent');
    sidebar.style.background = `linear-gradient(${value}deg, ${accent}, ${adjustBrightness(accent, -20)})`;
    document.getElementById('gradientDirValue').textContent = `${value}°`;
}

// ---- Animation Speed ----
function applyAnimationSpeed(speed) {
    const container = document.querySelector('.cv-container');
    container.classList.remove('anim-slow', 'anim-normal', 'anim-fast');
    container.classList.add(`anim-${speed}`);
    
    document.querySelectorAll('.design-card .size-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
}

// ---- Hover Effects ----
function toggleHoverEffects(enabled) {
    document.querySelector('.cv-container').classList.toggle('hover-enabled', enabled);
}

// ---- Section Divider ----
function applySectionDivider(style) {
    document.querySelectorAll('.cv-section-header').forEach(h => {
        h.classList.remove('divider-line', 'divider-dots', 'divider-dashed', 'divider-none');
        h.classList.add(`divider-${style}`);
    });
    
    document.querySelectorAll('.divider-btn').forEach(b => b.classList.remove('active'));
    event.target.closest('.divider-btn')?.classList.add('active');
}

// ---- Header Style ----
function applyHeaderStyle(style) {
    document.querySelectorAll('.cv-section-header').forEach(h => {
        h.classList.remove('header-underline', 'header-background', 'header-border-left');
        h.classList.add(`header-${style}`);
    });
    
    document.querySelectorAll('.design-card .size-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
}

// ---- Timeline Style ----
function applyTimelineStyle(style) {
    document.querySelectorAll('.timeline').forEach(t => {
        t.classList.remove('timeline-dots', 'timeline-arrows', 'timeline-squares');
        t.classList.add(`timeline-${style}`);
    });
    
    document.querySelectorAll('.design-card .size-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
}

// ---- Card Style ----
function applyCardStyle(style) {
    document.querySelectorAll('.timeline-content').forEach(c => {
        c.classList.remove('card-flat', 'card-elevated', 'card-outlined', 'card-filled');
        c.classList.add(`card-${style}`);
    });
    
    document.querySelectorAll('.design-card .size-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
}

// ---- Project Card Style ----
function applyProjectCardStyle(style) {
    document.querySelectorAll('.project-card').forEach(c => {
        c.classList.remove('project-flat', 'project-elevated', 'project-outlined');
        c.classList.add(`project-${style}`);
    });
    
    document.querySelectorAll('.design-card .size-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
}

// ---- Card Padding ----
function applyCardPadding(value) {
    document.querySelectorAll('.timeline-content, .project-card, .cert-item, .reference-item').forEach(c => {
        c.style.padding = `${value}px`;
    });
    document.getElementById('cardPaddingValue').textContent = `${value}px`;
}

// ---- Sidebar Width ----
function applySidebarWidth(value) {
    document.querySelector('.cv-sidebar').style.width = `${value}px`;
    document.querySelector('.cv-container').style.gridTemplateColumns = `${value}px 1fr`;
    document.getElementById('sidebarWidthValue').textContent = `${value}px`;
}

// ---- Sidebar Style ----
function applySidebarStyle(style) {
    const sidebar = document.querySelector('.cv-sidebar');
    sidebar.classList.remove('sidebar-gradient', 'sidebar-solid', 'sidebar-transparent');
    sidebar.classList.add(`sidebar-${style}`);
    
    document.querySelectorAll('.design-card .size-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
}

// ---- Sidebar Color ----
function applySidebarColor(color) {
    const sidebar = document.querySelector('.cv-sidebar');
    sidebar.style.background = color;
    applyAccentColor(color);
}

// ---- Reset All Design ----
function resetAllDesign() {
    if (!confirm('Reset all design settings to default?')) return;
    
    const container = document.querySelector('.cv-container');
    const sidebar = document.querySelector('.cv-sidebar');
    const main = document.querySelector('.cv-main');
    const wrapper = document.querySelector('.cv-wrapper');
    
    // Reset container
    container.style.cssText = '';
    container.className = 'cv-container';
    
    // Reset sidebar
    sidebar.style.cssText = '';
    sidebar.className = 'cv-sidebar';
    
    // Reset main
    main.style.cssText = '';
    
    // Reset wrapper
    wrapper.style.cssText = '';
    
    // Reset sections
    document.querySelectorAll('.cv-section-header').forEach(h => {
        h.className = 'cv-section-header';
    });
    
    document.querySelectorAll('.timeline').forEach(t => {
        t.className = 'timeline';
    });
    
    document.querySelectorAll('.timeline-content').forEach(c => {
        c.className = 'timeline-content';
    });
    
    document.querySelectorAll('.project-card').forEach(c => {
        c.className = 'project-card';
    });
    
    // Reset sliders
    document.getElementById('fontSizeSlider').value = 14;
    document.getElementById('fontSizeValue').textContent = '14px';
    document.getElementById('fontWeightSlider').value = 400;
    document.getElementById('fontWeightValue').textContent = '400';
    document.getElementById('lineHeightSlider').value = 16;
    document.getElementById('lineHeightValue').textContent = '1.6';
    document.getElementById('letterSpacingSlider').value = 0;
    document.getElementById('letterSpacingValue').textContent = '0px';
    document.getElementById('wordSpacingSlider').value = 0;
    document.getElementById('wordSpacingValue').textContent = '0px';
    document.getElementById('bgOpacitySlider').value = 100;
    document.getElementById('bgOpacityValue').textContent = '100%';
    document.getElementById('borderRadiusSlider').value = 16;
    document.getElementById('borderRadiusValue').textContent = '16px';
    document.getElementById('shadowIntensitySlider').value = 50;
    document.getElementById('shadowIntensityValue').textContent = '50%';
    document.getElementById('cvWidthSlider').value = 900;
    document.getElementById('cvWidthValue').textContent = '900px';
    document.getElementById('cvHeightSlider').value = 1000;
    document.getElementById('cvHeightValue').textContent = '1000px';
    document.getElementById('columnGapSlider').value = 25;
    document.getElementById('columnGapValue').textContent = '25px';
    document.getElementById('cvMarginSlider').value = 0;
    document.getElementById('cvMarginValue').textContent = '0px';
    document.getElementById('contentPaddingSlider').value = 32;
    document.getElementById('contentPaddingValue').textContent = '32px';
    document.getElementById('sectionGapSlider').value = 25;
    document.getElementById('sectionGapValue').textContent = '25px';
    document.getElementById('blurSlider').value = 20;
    document.getElementById('blurValue').textContent = '20px';
    document.getElementById('gradientDirSlider').value = 135;
    document.getElementById('gradientDirValue').textContent = '135°';
    document.getElementById('cardPaddingSlider').value = 16;
    document.getElementById('cardPaddingValue').textContent = '16px';
    document.getElementById('sidebarWidthSlider').value = 280;
    document.getElementById('sidebarWidthValue').textContent = '280px';
    
    // Reset colors
    applyAccentColor('#6366f1');
    document.getElementById('customPrimary').value = '#6366f1';
    document.getElementById('borderColorPicker').value = '#e4e4e7';
    document.getElementById('shadowColorPicker').value = '#000000';
    document.getElementById('sidebarColorPicker').value = '#6366f1';
    
    // Reset active states
    document.querySelectorAll('.preset-card, .pattern-btn, .divider-btn').forEach(b => b.classList.remove('active'));
    
    notify('All design settings reset', 'info');
}

// ---- Image Upload ----
function initImageUpload() {
    const profile = document.getElementById('profileImage');
    const fileInput = document.getElementById('imageUpload');
    if (profile && fileInput) {
        profile.addEventListener('click', (e) => {
            e.stopPropagation();
            fileInput.click();
        });
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file && file.type.startsWith('image/')) {
                handleQuickPhotoUpload(file);
            }
        });
    }
}

function handleQuickPhotoUpload(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const dataUrl = e.target.result;
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const size = 500;
            canvas.width = size;
            canvas.height = size;
            const min = Math.min(img.width, img.height);
            const sx = (img.width - min) / 2;
            const sy = (img.height - min) / 2;
            ctx.drawImage(img, sx, sy, min, min, 0, 0, size, size);
            const finalUrl = canvas.toDataURL('image/jpeg', 0.9);
            localStorage.setItem('cvPhoto', finalUrl);
            localStorage.setItem('cvPhotoShape', 'circle');
            applyPhotoToCV(finalUrl, 'circle');
            notify('Photo uploaded successfully', 'success');
            if (typeof addXP === 'function') addXP(5, 'Photo uploaded');
        };
        img.src = dataUrl;
    };
    reader.readAsDataURL(file);
}

// ---- Section Toggle ----
function toggleSection(btn) {
    btn.classList.toggle('collapsed');
    const content = btn.closest('.cv-section-header').nextElementSibling;
    content.classList.toggle('collapsed');
}

// ---- Drag & Drop ----
function initDragDrop() {
    document.querySelectorAll('.drag-handle').forEach(handle => {
        const section = handle.closest('.cv-section');
        if (!section) return;
        
        handle.addEventListener('mousedown', () => section.draggable = true);
        
        section.addEventListener('dragstart', e => {
            section.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        });
        
        section.addEventListener('dragend', () => {
            section.classList.remove('dragging');
            document.querySelectorAll('.cv-section').forEach(s => s.classList.remove('dragover'));
        });
        
        section.addEventListener('dragover', e => {
            e.preventDefault();
            const dragging = document.querySelector('.dragging');
            if (dragging && dragging !== section) section.classList.add('dragover');
        });
        
        section.addEventListener('dragleave', () => section.classList.remove('dragover'));
        
        section.addEventListener('drop', e => {
            e.preventDefault();
            const dragging = document.querySelector('.dragging');
            if (dragging && dragging !== section) {
                const sections = [...document.querySelectorAll('.cv-section')];
                const from = sections.indexOf(dragging);
                const to = sections.indexOf(section);
                from < to ? section.after(dragging) : section.before(dragging);
            }
            section.classList.remove('dragover');
        });
    });
}

// ---- Undo/Redo ----
function initKeyboard() {
    document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
        if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
        if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveCV(); }
    });
    
    document.querySelectorAll('[contenteditable]').forEach(el => {
        el.addEventListener('focus', () => {
            undoStack.push({ el, html: el.innerHTML });
            if (undoStack.length > 50) undoStack.shift();
            redoStack = [];
        });
    });
}

function undo() {
    if (!undoStack.length) return;
    const { el, html } = undoStack.pop();
    redoStack.push({ el, html: el.innerHTML });
    el.innerHTML = html;
    notify('Undo', 'info');
}

function redo() {
    if (!redoStack.length) return;
    const { el, html } = redoStack.pop();
    undoStack.push({ el, html: el.innerHTML });
    el.innerHTML = html;
    notify('Redo', 'info');
}

// ---- Click Outside ----
function initClickOutside() {
    document.addEventListener('click', e => {
        document.querySelectorAll('.dropdown-menu.active').forEach(m => {
            if (!m.parentElement.contains(e.target)) m.classList.remove('active');
        });
    });
}

function toggleDropdown(id) {
    const menu = document.getElementById(id);
    document.querySelectorAll('.dropdown-menu.active').forEach(m => { if (m.id !== id) m.classList.remove('active'); });
    menu.classList.toggle('active');
}

// ---- Delete Buttons ----
function showDeleteButtons() {
    document.querySelectorAll('.timeline-content, .project-card, .cert-item, .reference-item').forEach(item => {
        if (!item.querySelector('.delete-btn')) {
            const btn = document.createElement('button');
            btn.className = 'delete-btn';
            btn.innerHTML = '<i class="fas fa-trash-alt"></i>';
            btn.onclick = function() { deleteItem(this); };
            item.appendChild(btn);
        }
    });
}

function hideDeleteButtons() {
    document.querySelectorAll('.delete-btn').forEach(b => b.remove());
}

function deleteItem(btn) {
    if (confirm('Delete this item?')) {
        const item = btn.closest('.timeline-item, .project-card, .cert-item, .reference-item');
        item.style.opacity = '0';
        item.style.transform = 'translateX(-20px)';
        setTimeout(() => item.remove(), 300);
    }
}

// ---- Add Items ----
function addExperience() {
    const timeline = document.getElementById('experienceTimeline');
    const n = timeline.querySelectorAll('.timeline-item').length + 1;
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="timeline-content">
            <button class="delete-btn" onclick="deleteItem(this)"><i class="fas fa-trash-alt"></i></button>
            <div class="item-row">
                <div class="item-main">
                    <h3 contenteditable="false" data-id="exp${n}-job">Job Title</h3>
                    <p class="item-company" contenteditable="false" data-id="exp${n}-company">Company</p>
                </div>
                <span class="item-date" contenteditable="false" data-id="exp${n}-date">Year — Year</span>
            </div>
            <p class="item-location" contenteditable="false" data-id="exp${n}-location"><i class="fas fa-map-marker-alt"></i> Location</p>
            <ul class="item-list">
                <li contenteditable="false" data-id="exp${n}-desc1">Achievement 1</li>
                <li contenteditable="false" data-id="exp${n}-desc2">Achievement 2</li>
            </ul>
        </div>`;
    timeline.appendChild(item);
    if (isEditMode) { item.querySelectorAll('[contenteditable]').forEach(e => e.contentEditable = 'true'); item.querySelector('.delete-btn').style.display = 'flex'; }
    notify('Experience added', 'success');
}

function addEducation() {
    const timeline = document.getElementById('educationTimeline');
    const n = timeline.querySelectorAll('.timeline-item').length + 1;
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="timeline-content">
            <button class="delete-btn" onclick="deleteItem(this)"><i class="fas fa-trash-alt"></i></button>
            <div class="item-row">
                <div class="item-main">
                    <h3 contenteditable="false" data-id="edu${n}-degree">Degree</h3>
                    <p class="item-company" contenteditable="false" data-id="edu${n}-school">School</p>
                </div>
                <span class="item-date" contenteditable="false" data-id="edu${n}-date">Year — Year</span>
            </div>
            <p class="item-location" contenteditable="false" data-id="edu${n}-location"><i class="fas fa-map-marker-alt"></i> Location</p>
            <p class="item-desc" contenteditable="false" data-id="edu${n}-desc">Details here</p>
        </div>`;
    timeline.appendChild(item);
    if (isEditMode) { item.querySelectorAll('[contenteditable]').forEach(e => e.contentEditable = 'true'); item.querySelector('.delete-btn').style.display = 'flex'; }
    notify('Education added', 'success');
}

function addProject() {
    const grid = document.getElementById('projectsGrid');
    const n = grid.querySelectorAll('.project-card').length + 1;
    const card = document.createElement('div');
    card.className = 'project-card';
    card.innerHTML = `
        <button class="delete-btn" onclick="deleteItem(this)"><i class="fas fa-trash-alt"></i></button>
        <div class="project-icon"><i class="fas fa-code"></i></div>
        <h3 contenteditable="false" data-id="proj${n}-name">Project</h3>
        <p contenteditable="false" data-id="proj${n}-desc">Description</p>
        <div class="project-tags">
            <span contenteditable="false" data-id="proj${n}-tech1">Tech</span>
        </div>`;
    grid.appendChild(card);
    if (isEditMode) { card.querySelectorAll('[contenteditable]').forEach(e => e.contentEditable = 'true'); card.querySelector('.delete-btn').style.display = 'flex'; }
    notify('Project added', 'success');
}

function addCertification() {
    const list = document.getElementById('certsList');
    const n = list.querySelectorAll('.cert-item').length + 1;
    const item = document.createElement('div');
    item.className = 'cert-item';
    item.innerHTML = `
        <button class="delete-btn" onclick="deleteItem(this)"><i class="fas fa-trash-alt"></i></button>
        <div class="cert-icon"><i class="fas fa-award"></i></div>
        <div class="cert-info">
            <h4 contenteditable="false" data-id="cert${n}-name">Certification</h4>
            <p contenteditable="false" data-id="cert${n}-date">Year</p>
        </div>`;
    list.appendChild(item);
    if (isEditMode) { item.querySelectorAll('[contenteditable]').forEach(e => e.contentEditable = 'true'); item.querySelector('.delete-btn').style.display = 'flex'; }
    notify('Certification added', 'success');
}

function addReference() {
    const list = document.getElementById('referencesList');
    const n = list.querySelectorAll('.reference-item').length + 1;
    const item = document.createElement('div');
    item.className = 'reference-item';
    item.innerHTML = `
        <button class="delete-btn" onclick="deleteItem(this)"><i class="fas fa-trash-alt"></i></button>
        <div class="cert-icon"><i class="fas fa-user"></i></div>
        <div class="ref-info">
            <h4 contenteditable="false" data-id="ref${n}-name">Name</h4>
            <p contenteditable="false" data-id="ref${n}-role">Position</p>
            <p contenteditable="false" data-id="ref${n}-contact">email | phone</p>
        </div>`;
    list.appendChild(item);
    if (isEditMode) { item.querySelectorAll('[contenteditable]').forEach(e => e.contentEditable = 'true'); item.querySelector('.delete-btn').style.display = 'flex'; }
    notify('Reference added', 'success');
}

function addSkillItem() {
    const list = document.getElementById('skillsList');
    const n = list.querySelectorAll('.skill-item').length + 1;
    const item = document.createElement('div');
    item.className = 'skill-item';
    item.innerHTML = `
        <div class="skill-header">
            <span class="skill-name" contenteditable="false" data-id="skill-name-${n}">Skill</span>
            <span class="skill-percent">50%</span>
        </div>
        <div class="skill-bar"><div class="skill-progress" style="width: 50%"></div></div>`;
    list.appendChild(item);
    if (isEditMode) item.querySelectorAll('[contenteditable]').forEach(e => e.contentEditable = 'true');
    notify('Skill added', 'success');
}

function addLanguage() {
    const list = document.getElementById('languagesList');
    const n = list.querySelectorAll('.language-item').length + 1;
    const item = document.createElement('div');
    item.className = 'language-item';
    item.innerHTML = `
        <span contenteditable="false" data-id="lang-${n}">Language</span>
        <span class="lang-level" contenteditable="false" data-id="lang-level-${n}">Level</span>`;
    list.appendChild(item);
    if (isEditMode) item.querySelectorAll('[contenteditable]').forEach(e => e.contentEditable = 'true');
    notify('Language added', 'success');
}

// ---- PDF Export ----
function exportPDF() {
    notify('Generating PDF...', 'info');
    html2pdf().set({
        margin: 0, filename: 'my-cv.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }).from(document.querySelector('.cv-container')).save().then(() => {
        notify('PDF downloaded', 'success');
        if (typeof trackExport === 'function') trackExport();
    });
}

// ---- DOCX Export ----
function exportDOCX() {
    notify('Generating DOCX...', 'info');
    
    const cv = document.querySelector('.cv-container');
    const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } = docx;
    
    const paragraphs = [];
    
    // Header - Name
    const nameEl = cv.querySelector('.cv-name');
    if (nameEl && nameEl.textContent.trim()) {
        paragraphs.push(new Paragraph({
            children: [new TextRun({ text: nameEl.textContent.trim(), bold: true, size: 32, font: 'Calibri' })],
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 }
        }));
    }
    
    // Title
    const titleEl = cv.querySelector('.cv-title');
    if (titleEl && titleEl.textContent.trim()) {
        paragraphs.push(new Paragraph({
            children: [new TextRun({ text: titleEl.textContent.trim(), size: 24, color: '666666', font: 'Calibri' })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 }
        }));
    }
    
    // Contact info
    const contactItems = cv.querySelectorAll('.contact-item');
    if (contactItems.length > 0) {
        const contactTexts = Array.from(contactItems).map(item => item.textContent.trim()).filter(t => t);
        if (contactTexts.length > 0) {
            paragraphs.push(new Paragraph({
                children: [new TextRun({ text: contactTexts.join(' | '), size: 18, font: 'Calibri' })],
                alignment: AlignmentType.CENTER,
                spacing: { after: 300 }
            }));
        }
    }
    
    // Divider
    paragraphs.push(new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' } },
        spacing: { after: 200 }
    }));
    
    // Summary
    const summaryEl = cv.querySelector('.cv-summary');
    if (summaryEl && summaryEl.textContent.trim()) {
        paragraphs.push(new Paragraph({
            children: [new TextRun({ text: 'PROFESSIONAL SUMMARY', bold: true, size: 22, font: 'Calibri' })],
            spacing: { before: 200, after: 100 }
        }));
        paragraphs.push(new Paragraph({
            children: [new TextRun({ text: summaryEl.textContent.trim(), size: 20, font: 'Calibri' })],
            spacing: { after: 200 }
        }));
    }
    
    // Sections
    const sections = cv.querySelectorAll('.cv-section');
    sections.forEach(section => {
        const header = section.querySelector('.cv-section-header h2');
        if (header && header.textContent.trim()) {
            paragraphs.push(new Paragraph({
                children: [new TextRun({ text: header.textContent.trim().toUpperCase(), bold: true, size: 22, font: 'Calibri' })],
                spacing: { before: 300, after: 100 }
            }));
            
            // Timeline items (Experience, Education)
            const timelineItems = section.querySelectorAll('.timeline-item');
            timelineItems.forEach(item => {
                const title = item.querySelector('h3');
                const company = item.querySelector('.timeline-subtitle') || item.querySelector('p');
                const date = item.querySelector('.timeline-date');
                const desc = item.querySelectorAll('.timeline-content p, .timeline-desc p, ul li');
                
                if (title && title.textContent.trim()) {
                    paragraphs.push(new Paragraph({
                        children: [
                            new TextRun({ text: title.textContent.trim(), bold: true, size: 20, font: 'Calibri' }),
                            date ? new TextRun({ text: ` — ${date.textContent.trim()}`, size: 18, color: '888888', font: 'Calibri' }) : new TextRun({ text: '' })
                        ],
                        spacing: { before: 100, after: 50 }
                    }));
                }
                
                if (company && company.textContent.trim()) {
                    paragraphs.push(new Paragraph({
                        children: [new TextRun({ text: company.textContent.trim(), italics: true, size: 18, color: '666666', font: 'Calibri' })],
                        spacing: { after: 50 }
                    }));
                }
                
                desc.forEach(d => {
                    if (d.textContent.trim()) {
                        const isLi = d.tagName === 'LI';
                        paragraphs.push(new Paragraph({
                            children: [new TextRun({ text: isLi ? `• ${d.textContent.trim()}` : d.textContent.trim(), size: 18, font: 'Calibri' })],
                            spacing: { after: 30 }
                        }));
                    }
                });
            });
            
            // Project cards
            const projectCards = section.querySelectorAll('.project-card');
            projectCards.forEach(card => {
                const title = card.querySelector('h4');
                const desc = card.querySelectorAll('p');
                
                if (title && title.textContent.trim()) {
                    paragraphs.push(new Paragraph({
                        children: [new TextRun({ text: title.textContent.trim(), bold: true, size: 20, font: 'Calibri' })],
                        spacing: { before: 100, after: 50 }
                    }));
                }
                
                desc.forEach(p => {
                    if (p.textContent.trim()) {
                        paragraphs.push(new Paragraph({
                            children: [new TextRun({ text: p.textContent.trim(), size: 18, font: 'Calibri' })],
                            spacing: { after: 30 }
                        }));
                    }
                });
            });
            
            // Skills
            const skillItems = section.querySelectorAll('.skill-item, .skill-tag');
            if (skillItems.length > 0) {
                const skillTexts = Array.from(skillItems).map(s => s.textContent.trim()).filter(t => t);
                if (skillTexts.length > 0) {
                    paragraphs.push(new Paragraph({
                        children: [new TextRun({ text: skillTexts.join(', '), size: 18, font: 'Calibri' })],
                        spacing: { after: 100 }
                    }));
                }
            }
            
            // Languages
            const langItems = section.querySelectorAll('.language-item');
            if (langItems.length > 0) {
                langItems.forEach(item => {
                    if (item.textContent.trim()) {
                        paragraphs.push(new Paragraph({
                            children: [new TextRun({ text: item.textContent.trim(), size: 18, font: 'Calibri' })],
                            spacing: { after: 30 }
                        }));
                    }
                });
            }
        }
    });
    
    // Create document
    const doc = new Document({
        sections: [{
            properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } },
            children: paragraphs
        }]
    });
    
    // Save
    Packer.toBlob(doc).then(blob => {
        saveAs(blob, 'my-cv.docx');
        notify('DOCX downloaded', 'success');
        if (typeof trackExport === 'function') trackExport();
    }).catch(err => {
        console.error('DOCX export error:', err);
        notify('Failed to generate DOCX', 'error');
    });
}

// ---- Plain Text Export (ATS Friendly) ----
function exportTXT() {
    const cv = document.querySelector('.cv-container');
    let text = '';
    
    // Name
    const name = cv.querySelector('.cv-name');
    if (name && name.textContent.trim()) text += name.textContent.trim().toUpperCase() + '\n';
    
    // Title
    const title = cv.querySelector('.cv-title');
    if (title && title.textContent.trim()) text += title.textContent.trim() + '\n';
    
    // Contact
    const contacts = cv.querySelectorAll('.contact-item');
    if (contacts.length > 0) {
        text += Array.from(contacts).map(c => c.textContent.trim()).filter(t => t).join(' | ') + '\n';
    }
    
    text += '\n' + '='.repeat(50) + '\n\n';
    
    // Sections
    cv.querySelectorAll('.cv-section').forEach(section => {
        const header = section.querySelector('.cv-section-header h2');
        if (header && header.textContent.trim()) {
            text += header.textContent.trim().toUpperCase() + '\n';
            text += '-'.repeat(30) + '\n';
        }
        
        // Timeline items
        section.querySelectorAll('.timeline-item').forEach(item => {
            const h3 = item.querySelector('h3');
            const sub = item.querySelector('.timeline-subtitle') || item.querySelector('p');
            const date = item.querySelector('.timeline-date');
            const desc = item.querySelectorAll('ul li, .timeline-desc p, .timeline-content p');
            
            if (h3 && h3.textContent.trim()) text += h3.textContent.trim();
            if (date && date.textContent.trim()) text += ' (' + date.textContent.trim() + ')';
            text += '\n';
            if (sub && sub.textContent.trim()) text += sub.textContent.trim() + '\n';
            desc.forEach(d => { if (d.textContent.trim()) text += '  • ' + d.textContent.trim() + '\n'; });
            text += '\n';
        });
        
        // Project cards
        section.querySelectorAll('.project-card').forEach(card => {
            const h4 = card.querySelector('h4');
            if (h4 && h4.textContent.trim()) text += h4.textContent.trim() + '\n';
            card.querySelectorAll('p').forEach(p => { if (p.textContent.trim()) text += p.textContent.trim() + '\n'; });
            text += '\n';
        });
        
        // Skills
        const skills = section.querySelectorAll('.skill-item, .skill-tag');
        if (skills.length > 0) {
            text += Array.from(skills).map(s => s.textContent.trim()).filter(t => t).join(', ') + '\n\n';
        }
        
        // Languages
        section.querySelectorAll('.language-item').forEach(item => {
            if (item.textContent.trim()) text += item.textContent.trim() + '\n';
        });
    });
    
    const blob = new Blob([text], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'my-cv.txt';
    a.click();
    notify('TXT downloaded (ATS-friendly)', 'success');
    if (typeof trackExport === 'function') trackExport();
}

// ---- Markdown Export ----
function exportMarkdown() {
    const cv = document.querySelector('.cv-container');
    let md = '';
    
    const name = cv.querySelector('.cv-name');
    if (name && name.textContent.trim()) md += '# ' + name.textContent.trim() + '\n\n';
    
    const title = cv.querySelector('.cv-title');
    if (title && title.textContent.trim()) md += '**' + title.textContent.trim() + '**\n\n';
    
    const contacts = cv.querySelectorAll('.contact-item');
    if (contacts.length > 0) {
        md += Array.from(contacts).map(c => c.textContent.trim()).filter(t => t).join(' | ') + '\n\n';
    }
    
    md += '---\n\n';
    
    cv.querySelectorAll('.cv-section').forEach(section => {
        const header = section.querySelector('.cv-section-header h2');
        if (header && header.textContent.trim()) md += '## ' + header.textContent.trim() + '\n\n';
        
        section.querySelectorAll('.timeline-item').forEach(item => {
            const h3 = item.querySelector('h3');
            const sub = item.querySelector('.timeline-subtitle') || item.querySelector('p');
            const date = item.querySelector('.timeline-date');
            
            if (h3 && h3.textContent.trim()) md += '### ' + h3.textContent.trim();
            if (date && date.textContent.trim()) md += ' *(' + date.textContent.trim() + ')*';
            md += '\n';
            if (sub && sub.textContent.trim()) md += '*' + sub.textContent.trim() + '*\n';
            
            const desc = item.querySelectorAll('ul li, .timeline-desc p, .timeline-content p');
            desc.forEach(d => { if (d.textContent.trim()) md += '- ' + d.textContent.trim() + '\n'; });
            md += '\n';
        });
        
        section.querySelectorAll('.project-card').forEach(card => {
            const h4 = card.querySelector('h4');
            if (h4 && h4.textContent.trim()) md += '### ' + h4.textContent.trim() + '\n';
            card.querySelectorAll('p').forEach(p => { if (p.textContent.trim()) md += p.textContent.trim() + '\n'; });
            md += '\n';
        });
        
        const skills = section.querySelectorAll('.skill-item, .skill-tag');
        if (skills.length > 0) {
            md += '```' + Array.from(skills).map(s => s.textContent.trim()).filter(t => t).join(', ') + '```\n\n';
        }
        
        section.querySelectorAll('.language-item').forEach(item => {
            if (item.textContent.trim()) md += '- ' + item.textContent.trim() + '\n';
        });
    });
    
    const blob = new Blob([md], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'my-cv.md';
    a.click();
    notify('Markdown downloaded', 'success');
    if (typeof trackExport === 'function') trackExport();
}

// ---- LaTeX Export ----
function exportLaTeX() {
    const cv = document.querySelector('.cv-container');
    let tex = '\\documentclass[11pt,a4paper]{article}\n';
    tex += '\\usepackage[utf8]{inputenc}\n';
    tex += '\\usepackage[margin=1in]{geometry}\n';
    tex += '\\usepackage{enumitem}\n';
    tex += '\\usepackage{hyperref}\n';
    tex += '\\usepackage{xcolor}\n';
    tex += '\\pagestyle{empty}\n';
    tex += '\\begin{document}\n\n';
    
    const name = cv.querySelector('.cv-name');
    if (name && name.textContent.trim()) tex += '\\begin{center}{\\LARGE \\textbf{' + name.textContent.trim() + '}}\\end{center}\n';
    
    const title = cv.querySelector('.cv-title');
    if (title && title.textContent.trim()) tex += '\\begin{center}{\\large ' + title.textContent.trim() + '}\\end{center}\n';
    
    const contacts = cv.querySelectorAll('.contact-item');
    if (contacts.length > 0) {
        tex += '\\begin{center}' + Array.from(contacts).map(c => c.textContent.trim()).filter(t => t).join(' $\\mid$ ') + '\\end{center}\n';
    }
    
    tex += '\\vspace{0.5em}\\hrule\\vspace{0.5em}\n\n';
    
    cv.querySelectorAll('.cv-section').forEach(section => {
        const header = section.querySelector('.cv-section-header h2');
        if (header && header.textContent.trim()) tex += '\\section*{' + header.textContent.trim() + '}\n';
        
        section.querySelectorAll('.timeline-item').forEach(item => {
            const h3 = item.querySelector('h3');
            const sub = item.querySelector('.timeline-subtitle') || item.querySelector('p');
            const date = item.querySelector('.timeline-date');
            
            if (h3 && h3.textContent.trim()) tex += '\\textbf{' + h3.textContent.trim() + '}';
            if (date && date.textContent.trim()) tex += '\\hfill ' + date.textContent.trim();
            tex += '\n';
            if (sub && sub.textContent.trim()) tex += '\\textit{' + sub.textContent.trim() + '}\n';
            
            tex += '\\begin{itemize}[leftmargin=*]\n';
            const desc = item.querySelectorAll('ul li, .timeline-desc p, .timeline-content p');
            desc.forEach(d => { if (d.textContent.trim()) tex += '  \\item ' + d.textContent.trim() + '\n'; });
            tex += '\\end{itemize}\n\n';
        });
        
        section.querySelectorAll('.project-card').forEach(card => {
            const h4 = card.querySelector('h4');
            if (h4 && h4.textContent.trim()) tex += '\\textbf{' + h4.textContent.trim() + '}\n';
            card.querySelectorAll('p').forEach(p => { if (p.textContent.trim()) tex += p.textContent.trim() + '\n'; });
            tex += '\n';
        });
        
        const skills = section.querySelectorAll('.skill-item, .skill-tag');
        if (skills.length > 0) {
            tex += Array.from(skills).map(s => s.textContent.trim()).filter(t => t).join(', ') + '\n\n';
        }
    });
    
    tex += '\\end{document}';
    
    const blob = new Blob([tex], { type: 'application/x-latex' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'my-cv.tex';
    a.click();
    notify('LaTeX downloaded', 'success');
    if (typeof trackExport === 'function') trackExport();
}

// ---- Image Export ----
function exportImage() {
    notify('Generating image...', 'info');
    const cv = document.querySelector('.cv-container');
    
    html2canvas(cv, { scale: 2, useCORS: true, backgroundColor: '#ffffff' }).then(canvas => {
        const link = document.createElement('a');
        link.download = 'my-cv.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        notify('Image downloaded', 'success');
        if (typeof trackExport === 'function') trackExport();
    }).catch(err => {
        console.error('Image export error:', err);
        notify('Failed to generate image', 'error');
    });
}

// ---- LinkedIn Copy ----
function exportLinkedIn() {
    const cv = document.querySelector('.cv-container');
    let text = '';
    
    const name = cv.querySelector('.cv-name');
    if (name && name.textContent.trim()) text += name.textContent.trim() + '\n';
    
    const title = cv.querySelector('.cv-title');
    if (title && title.textContent.trim()) text += title.textContent.trim() + '\n\n';
    
    cv.querySelectorAll('.cv-section').forEach(section => {
        const header = section.querySelector('.cv-section-header h2');
        if (header && header.textContent.trim()) text += header.textContent.trim().toUpperCase() + '\n';
        
        section.querySelectorAll('.timeline-item').forEach(item => {
            const h3 = item.querySelector('h3');
            const sub = item.querySelector('.timeline-subtitle') || item.querySelector('p');
            if (h3 && h3.textContent.trim()) text += h3.textContent.trim();
            if (sub && sub.textContent.trim()) text += ' at ' + sub.textContent.trim();
            text += '\n';
        });
        
        const skills = section.querySelectorAll('.skill-item, .skill-tag');
        if (skills.length > 0) {
            text += 'Skills: ' + Array.from(skills).map(s => s.textContent.trim()).filter(t => t).join(', ') + '\n';
        }
        text += '\n';
    });
    
    navigator.clipboard.writeText(text).then(() => {
        notify('LinkedIn text copied!', 'success');
    }).catch(() => {
        notify('Failed to copy', 'error');
    });
}

// ---- Indeed Copy ----
function exportIndeed() {
    const cv = document.querySelector('.cv-container');
    let text = '';
    
    const name = cv.querySelector('.cv-name');
    if (name && name.textContent.trim()) text += name.textContent.trim() + '\n';
    
    const title = cv.querySelector('.cv-title');
    if (title && title.textContent.trim()) text += title.textContent.trim() + '\n\n';
    
    const contacts = cv.querySelectorAll('.contact-item');
    if (contacts.length > 0) {
        text += Array.from(contacts).map(c => c.textContent.trim()).filter(t => t).join('\n') + '\n\n';
    }
    
    cv.querySelectorAll('.cv-section').forEach(section => {
        const header = section.querySelector('.cv-section-header h2');
        if (header && header.textContent.trim()) text += header.textContent.trim().toUpperCase() + '\n';
        text += '-'.repeat(30) + '\n';
        
        section.querySelectorAll('.timeline-item').forEach(item => {
            const h3 = item.querySelector('h3');
            const sub = item.querySelector('.timeline-subtitle') || item.querySelector('p');
            const date = item.querySelector('.timeline-date');
            
            if (h3 && h3.textContent.trim()) text += h3.textContent.trim();
            if (date && date.textContent.trim()) text += ' | ' + date.textContent.trim();
            text += '\n';
            if (sub && sub.textContent.trim()) text += sub.textContent.trim() + '\n';
            
            item.querySelectorAll('ul li').forEach(li => {
                if (li.textContent.trim()) text += '• ' + li.textContent.trim() + '\n';
            });
            text += '\n';
        });
        
        const skills = section.querySelectorAll('.skill-item, .skill-tag');
        if (skills.length > 0) {
            text += Array.from(skills).map(s => s.textContent.trim()).filter(t => t).join(', ') + '\n\n';
        }
    });
    
    navigator.clipboard.writeText(text).then(() => {
        notify('Indeed text copied!', 'success');
    }).catch(() => {
        notify('Failed to copy', 'error');
    });
}

// ---- Email Ready Copy ----
function exportEmail() {
    const cv = document.querySelector('.cv-container');
    let text = '';
    
    const name = cv.querySelector('.cv-name');
    if (name && name.textContent.trim()) text += 'Dear Hiring Manager,\n\n';
    
    if (name && name.textContent.trim()) text += 'My name is ' + name.textContent.trim() + '.\n\n';
    
    const title = cv.querySelector('.cv-title');
    if (title && title.textContent.trim()) text += 'I am writing to express my interest in the ' + title.textContent.trim() + ' position.\n\n';
    
    const summary = cv.querySelector('.cv-summary');
    if (summary && summary.textContent.trim()) text += summary.textContent.trim() + '\n\n';
    
    text += 'Please find my resume attached. I look forward to discussing how my skills and experience can contribute to your team.\n\n';
    text += 'Best regards,\n';
    if (name && name.textContent.trim()) text += name.textContent.trim();
    
    navigator.clipboard.writeText(text).then(() => {
        notify('Email text copied!', 'success');
    }).catch(() => {
        notify('Failed to copy', 'error');
    });
}

// ---- QR Code Generator ----
function exportQRCode() {
    const cv = document.querySelector('.cv-container');
    const name = cv.querySelector('.cv-name');
    const title = cv.querySelector('.cv-title');
    
    let text = '';
    if (name && name.textContent.trim()) text += name.textContent.trim();
    if (title && title.textContent.trim()) text += ' - ' + title.textContent.trim();
    
    const contacts = cv.querySelectorAll('.contact-item');
    contacts.forEach(c => {
        if (c.textContent.trim()) text += '\n' + c.textContent.trim();
    });
    
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(text)}`;
    
    document.getElementById('qrImage').src = qrUrl;
    document.getElementById('qrOverlay').style.display = 'block';
    document.getElementById('qrModal').style.display = 'block';
    
    notify('QR Code generated', 'success');
    if (typeof addXP === 'function') addXP(5, 'QR Code generated');
}

function closeQRCode() {
    document.getElementById('qrOverlay').style.display = 'none';
    document.getElementById('qrModal').style.display = 'none';
}

function downloadQRCode() {
    const img = document.getElementById('qrImage');
    if (!img.src) return;
    const link = document.createElement('a');
    link.href = img.src;
    link.download = 'cv-qr-code.png';
    link.click();
    notify('QR Code downloaded', 'success');
}

// ---- Download HTML ----
function downloadCV() {
    const clone = document.querySelector('.cv-container').cloneNode(true);
    clone.querySelectorAll('.delete-btn, .drag-handle, .section-toggle, .cv-add-btn').forEach(b => b.remove());
    clone.querySelectorAll('[contenteditable]').forEach(e => { e.removeAttribute('contenteditable'); e.removeAttribute('data-id'); });
    
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>CV</title>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <link rel="stylesheet" href="styles.css"></head><body>${clone.outerHTML}</body></html>`;
    
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
    a.download = 'my-cv.html';
    a.click();
    notify('HTML downloaded', 'success');
}

// ---- Notification ----
function notify(msg, type = 'info', duration = 2000) {
    const enabled = localStorage.getItem('cvNotifications') !== 'false';
    if (!enabled) return;
    const container = document.getElementById('toastContainer');
    if (!container) {
        console.error('Toast container not found for message:', msg);
        return;
    }
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-times-circle' : 'fa-info-circle'}"></i><span>${msg}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'toastOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// ---- Observer ----
function initObserver() {
    const obs = new IntersectionObserver(entries => {
        entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
    }, { threshold: 0.1 });
    
    document.querySelectorAll('.cv-section, .timeline-item, .project-card').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(15px)';
        el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
        obs.observe(el);
    });
    
    const style = document.createElement('style');
    style.textContent = '.visible { opacity: 1 !important; transform: translateY(0) !important; }';
    document.head.appendChild(style);
}

// ============================================
// EDITOR FEATURES — All New Functions
// ============================================

let versions = JSON.parse(localStorage.getItem('cvVersions') || '[]');

// ---- Text Formatting ----
function formatText(command) {
    document.execCommand(command, false, null);
    updateToolbarState();
}

function applyTextColor(color) {
    document.execCommand('foreColor', false, color);
    document.getElementById('textColorIndicator').style.background = color;
}

function applyHighlightColor(color) {
    document.execCommand('hiliteColor', false, color);
    document.getElementById('highlightColorIndicator').style.background = color;
}

function insertLink() {
    const url = prompt('Enter URL:');
    if (url) {
        document.execCommand('createLink', false, url);
        notify('Link inserted', 'success');
    }
}

function removeFormatting() {
    document.execCommand('removeFormat', false, null);
    notify('Formatting removed', 'info');
}

function updateToolbarState() {
    document.querySelectorAll('.toolbar-btn').forEach(btn => {
        const command = btn.getAttribute('onclick')?.match(/formatText\('(\w+)'\)/)?.[1];
        if (command) {
            btn.classList.toggle('active', document.queryCommandState(command));
        }
    });
}

// Show/hide toolbar on text selection
document.addEventListener('mouseup', (e) => {
    const toolbar = document.getElementById('floatingToolbar');
    const selection = window.getSelection();
    
    if (selection.toString().length > 0 && isEditMode && !e.target.closest('.floating-toolbar')) {
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        toolbar.style.left = `${rect.left + rect.width / 2}px`;
        toolbar.style.top = `${rect.top - 60}px`;
        toolbar.classList.add('active');
    } else if (!e.target.closest('.floating-toolbar')) {
        toolbar.classList.remove('active');
    }
});

// ---- Skill Level Editor ----
function updateSkillSelect() {
    const select = document.getElementById('skillSelect');
    const skills = document.querySelectorAll('.skill-name');
    select.innerHTML = '<option value="">Select Skill</option>';
    skills.forEach((skill, i) => {
        const option = document.createElement('option');
        option.value = i;
        option.textContent = skill.textContent;
        select.appendChild(option);
    });
}

document.getElementById('skillSlider')?.addEventListener('input', function() {
    document.getElementById('skillValue').textContent = `${this.value}%`;
});

function updateSkillLevel() {
    const select = document.getElementById('skillSelect');
    const slider = document.getElementById('skillSlider');
    const skills = document.querySelectorAll('.skill-item');
    
    if (select.value !== '' && skills[select.value]) {
        const skill = skills[select.value];
        const progress = skill.querySelector('.skill-progress');
        const percent = skill.querySelector('.skill-percent');
        
        progress.style.width = `${slider.value}%`;
        percent.textContent = `${slider.value}%`;
        notify('Skill level updated', 'success');
    }
}

// ---- Date Picker ----
function insertDate() {
    const start = document.getElementById('dateStart').value;
    const end = document.getElementById('dateEnd').value;
    
    if (start) {
        const formatDate = (d) => {
            const [year, month] = d.split('-');
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return `${months[parseInt(month) - 1]} ${year}`;
        };
        
        const dateStr = end ? `${formatDate(start)} — ${formatDate(end)}` : formatDate(start);
        document.execCommand('insertText', false, dateStr);
        notify('Date inserted', 'success');
    }
}

// ---- Emoji Picker ----
function insertEmoji(emoji) {
    document.execCommand('insertText', false, emoji);
}

// ---- Text Suggestions ----
function insertSuggestion(text) {
    document.execCommand('insertText', false, text);
    notify('Text inserted', 'success');
}

// ---- Toggle Panels ----
function toggleContentTools() {
    const panel = document.getElementById('contentToolsPanel');
    const advanced = document.getElementById('advancedPanel');
    advanced.classList.remove('active');
    panel.classList.toggle('active');
    if (panel.classList.contains('active')) updateSkillSelect();
}

function toggleAdvancedPanel() {
    const panel = document.getElementById('advancedPanel');
    const tools = document.getElementById('contentToolsPanel');
    tools.classList.remove('active');
    panel.classList.toggle('active');
}

// ---- Version History ----
function saveVersion() {
    const data = {};
    document.querySelectorAll('[data-id]').forEach(el => {
        data[el.getAttribute('data-id')] = el.innerHTML;
    });
    
    const version = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        data: data
    };
    
    versions.unshift(version);
    if (versions.length > 10) versions.pop();
    
    localStorage.setItem('cvVersions', JSON.stringify(versions));
    renderVersions();
    notify('Version saved', 'success');
    if (typeof addXP === 'function') addXP(5, 'Version saved');
}

function renderVersions() {
    const list = document.getElementById('versionList');
    if (!list) return;
    if (versions.length === 0) {
        list.innerHTML = '<p class="no-versions">No versions saved yet</p>';
        return;
    }
    
    list.innerHTML = versions.map((v, i) => `
        <div class="version-item">
            <span>${v.date}</span>
            <button onclick="restoreVersion(${i})">Restore</button>
        </div>
    `).join('');
}

function restoreVersion(index) {
    const version = versions[index];
    if (version && confirm('Restore this version?')) {
        Object.keys(version.data).forEach(key => {
            const el = document.querySelector(`[data-id="${key}"]`);
            if (el) el.innerHTML = version.data[key];
        });
        notify('Version restored', 'success');
    }
}

// ---- Import/Export JSON ----
function exportJSON() {
    const data = {};
    document.querySelectorAll('[data-id]').forEach(el => {
        data[el.getAttribute('data-id')] = el.innerHTML;
    });
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cv-data.json';
    a.click();
    notify('JSON exported', 'success');
}

function importJSON(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            Object.keys(data).forEach(key => {
                const el = document.querySelector(`[data-id="${key}"]`);
                if (el) el.innerHTML = data[key];
            });
            notify('JSON imported', 'success');
        } catch (err) {
            notify('Invalid JSON file', 'error');
        }
    };
    reader.readAsText(file);
}

// ---- Word Count ----
function updateWordCount() {
    const cvContainer = document.querySelector('.cv-container');
    const text = cvContainer.innerText || cvContainer.textContent;
    
    const words = text.trim().split(/\s+/).filter(w => w.length > 0).length;
    const chars = text.length;
    const lines = text.split('\n').length;
    
    document.getElementById('wordCount').textContent = words;
    document.getElementById('charCount').textContent = chars;
    document.getElementById('lineCount').textContent = lines;
    
    notify('Word count updated', 'info');
}

// ---- ATS Score ----
function calculateATSScore() {
    const data = {};
    document.querySelectorAll('[data-id]').forEach(el => {
        data[el.getAttribute('data-id')] = el.textContent;
    });
    
    let score = 0;
    const tips = [];
    
    // Check for contact info
    if (data['contact-email'] && !data['contact-email'].includes('example')) score += 15;
    else tips.push('Add real email');
    
    if (data['contact-phone'] && !data['contact-phone'].includes('123')) score += 10;
    else tips.push('Add real phone');
    
    // Check for summary
    if (data['cv-summary'] && data['cv-summary'].length > 50) score += 15;
    else tips.push('Add detailed summary');
    
    // Check for experience
    const expItems = document.querySelectorAll('#experienceTimeline .timeline-item');
    if (expItems.length >= 2) score += 20;
    else tips.push('Add more experience');
    
    // Check for education
    const eduItems = document.querySelectorAll('#educationTimeline .timeline-item');
    if (eduItems.length >= 1) score += 15;
    else tips.push('Add education');
    
    // Check for skills
    const skillItems = document.querySelectorAll('.skill-item');
    if (skillItems.length >= 3) score += 15;
    else tips.push('Add more skills');
    
    // Check for keywords
    const allText = Object.values(data).join(' ').toLowerCase();
    const keywords = ['experience', 'skills', 'education', 'achieved', 'developed', 'managed', 'led'];
    const foundKeywords = keywords.filter(k => allText.includes(k));
    score += Math.min(foundKeywords.length * 3, 10);
    
    score = Math.min(score, 100);
    
    const circle = document.getElementById('atsCircle');
    const scoreEl = document.getElementById('atsScore');
    const advice = document.getElementById('atsAdvice');
    
    scoreEl.textContent = score;
    circle.style.setProperty('--ats-color', score >= 70 ? 'var(--success)' : score >= 40 ? 'var(--warning)' : 'var(--error)');
    advice.textContent = tips.length > 0 ? tips.slice(0, 2).join('. ') : 'Great job! Your resume is ATS-friendly';
    
    notify(`ATS Score: ${score}/100`, score >= 70 ? 'success' : score >= 40 ? 'info' : 'error');
    if (typeof unlockAchievement === 'function') unlockAchievement('ats_score');
}

// ---- Section Visibility ----
function toggleSectionVisibility(section, visible) {
    const el = document.querySelector(`[data-section="${section}"]`);
    if (el) {
        el.style.display = visible ? '' : 'none';
        notify(`Section ${visible ? 'shown' : 'hidden'}`, 'info');
    }
}

// ---- Sidebar Position ----
function setSidebarPosition(position) {
    const container = document.querySelector('.cv-container');
    const sidebar = document.querySelector('.cv-sidebar');
    
    document.querySelectorAll('.position-buttons .tool-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');
    
    if (position === 'right') {
        container.style.gridTemplateColumns = '1fr 280px';
        sidebar.style.order = '2';
    } else {
        container.style.gridTemplateColumns = '280px 1fr';
        sidebar.style.order = '';
    }
    
    notify(`Sidebar moved to ${position}`, 'success');
}

// ============================================
// AI WRITING ASSISTANT
// ============================================

let aiContext = null;
let aiHistory = [];

// AI Knowledge Base - Professional content for CVs
const aiKnowledge = {
    summaryTemplates: {
        software: [
            "Results-driven Software Engineer with {years}+ years of experience designing, developing, and deploying scalable applications. Proficient in modern frameworks and cloud technologies. Passionate about writing clean, maintainable code and solving complex technical challenges.",
            "Innovative Full Stack Developer with expertise in building end-to-end web applications. Strong background in agile methodologies, CI/CD pipelines, and microservices architecture. Committed to delivering high-quality solutions that drive business growth.",
            "Detail-oriented Software Developer with a proven track record of delivering robust applications on time. Experienced in agile environments with strong problem-solving skills and a passion for continuous learning."
        ],
        marketing: [
            "Dynamic Marketing Professional with {years}+ years of experience driving brand growth through data-driven strategies. Expert in digital marketing, content creation, and campaign optimization. Proven ability to increase engagement and ROI.",
            "Creative Marketing Manager with a track record of developing successful multi-channel campaigns. Skilled in market research, consumer insights, and brand positioning. Passionate about innovative storytelling and customer engagement.",
            "Strategic Marketing Specialist with expertise in SEO, SEM, and social media marketing. Data-driven approach to campaign management with proven results in lead generation and conversion optimization."
        ],
        design: [
            "Creative Designer with {years}+ years of experience crafting visually compelling experiences. Proficient in Figma, Adobe Creative Suite, and design systems. Strong portfolio demonstrating user-centered design thinking.",
            "Innovative UI/UX Designer with expertise in creating intuitive and engaging digital products. Skilled in user research, wireframing, and prototyping. Passionate about solving complex design challenges.",
            "Versatile Graphic Designer with experience in brand identity, web design, and marketing materials. Strong attention to detail and ability to translate complex ideas into visually appealing designs."
        ],
        general: [
            "Dedicated Professional with {years}+ years of experience in {industry}. Proven track record of achieving measurable results through strategic planning and execution. Strong communicator with excellent leadership and teamwork skills.",
            "Motivated Professional with diverse experience in {industry}. Skilled in project management, problem-solving, and stakeholder engagement. Committed to delivering excellence and driving organizational success.",
            "Results-oriented Professional with a passion for innovation and continuous improvement. Strong analytical skills with the ability to identify opportunities and implement effective solutions."
        ]
    },

    experienceVerbs: {
        leadership: ["Led", "Managed", "Directed", "Supervised", "Coordinated", "Oversaw", "Mentored", "Guided", "Trained", "Championed"],
        achievement: ["Achieved", "Exceeded", "Surpassed", "Delivered", "Accomplished", "Attained", "Realized", "Secured", "Won", "Earned"],
        creation: ["Developed", "Created", "Designed", "Built", "Established", "Launched", "Pioneered", "Invented", "Implemented", "Introduced"],
        improvement: ["Improved", "Enhanced", "Optimized", "Streamlined", "Refined", "Revamped", "Modernized", "Upgraded", "Transformed", "Revolutionized"],
        analysis: ["Analyzed", "Evaluated", "Assessed", "Reviewed", "Researched", "Investigated", "Examined", "Measured", "Calculated", "Assessed"],
        communication: ["Presented", "Communicated", "Negotiated", "Collaborated", "Facilitated", "Demonstrated", "Educated", "Advocated", "Promoted", "Articulated"],
        technical: ["Programmed", "Engineered", "Automated", "Integrated", "Configured", "Deployed", "Migrated", "Debugged", "Troubleshot", "Architected"],
        financial: ["Budgeted", "Forecasted", "Reduced", "Saved", "Generated", "Increased", "Maximized", "Allocated", "Managed", "Audited"]
    },

    skillsByIndustry: {
        "Software Engineering": ["JavaScript", "Python", "React", "Node.js", "TypeScript", "AWS", "Docker", "Git", "SQL", "REST APIs", "GraphQL", "CI/CD", "Agile", "Problem Solving", "Team Collaboration"],
        "Marketing": ["Digital Marketing", "SEO", "SEM", "Content Strategy", "Social Media", "Google Analytics", "Email Marketing", "Campaign Management", "Market Research", "Brand Management", "Copywriting", "A/B Testing", "Marketing Automation", "CRM", "Data Analysis"],
        "Design": ["Figma", "Adobe XD", "Photoshop", "Illustrator", "InDesign", "Sketch", "Prototyping", "Wireframing", "User Research", "Design Systems", "Responsive Design", "Typography", "Color Theory", "UI/UX", "Motion Design"],
        "Finance": ["Financial Analysis", "Excel", "Python", "SQL", "Bloomberg", "Risk Management", "Financial Modeling", "Accounting", "GAAP", "IFRS", "Valuation", "Portfolio Management", "Compliance", "Forecasting", "Budgeting"],
        "Healthcare": ["Patient Care", "Electronic Health Records", "Clinical Research", "Medical Terminology", "HIPAA", "Quality Assurance", "Care Coordination", "Documentation", "Pharmacology", "Infection Control", "Patient Education", "Team Collaboration", "Critical Thinking", "Problem Solving", "Communication"],
        "Project Management": ["Agile", "Scrum", "Kanban", "PMP", "Risk Management", "Stakeholder Management", "Budgeting", "Scheduling", "Resource Allocation", "Quality Management", "Change Management", "Leadership", "Communication", "Problem Solving", "MS Project"]
    },

    atsKeywords: {
        power: ["Achieved", "Improved", "Reduced", "Increased", "Developed", "Implemented", "Led", "Managed", "Created", "Delivered", "Optimized", "Streamlined", "Launched", "Established", "Pioneered"],
        metrics: ["Increased revenue by X%", "Reduced costs by X%", "Improved efficiency by X%", "Managed team of X", "Handled budget of $X", "Achieved X% growth", "Delivered X projects", "Served X customers"],
        soft: ["Leadership", "Communication", "Problem-Solving", "Team Collaboration", "Adaptability", "Time Management", "Critical Thinking", "Creativity", "Attention to Detail", "Organization"]
    },

    improvements: {
        weak: [
            { find: "Responsible for", replace: "Managed/Directed/Led" },
            { find: "Helped with", replace: "Contributed to/Collaborated on" },
            { find: "Worked on", replace: "Developed/Implemented/Delivered" },
            { find: "Was part of", replace: "Collaborated with/Contributed to" },
            { find: "Did", replace: "Executed/Accomplished/Achieved" },
            { find: "Made", replace: "Created/Developed/Produced" },
            { find: "Used", replace: "Utilized/Leveraged/Implemented" }
        ],
        templates: [
            "• {action} [what you did] resulting in [measurable outcome]",
            "• {action} [what you did], impacting [business result] by [metric]",
            "• {action} [what you did] for [scope/context], achieving [result]",
            "• {action} [what you did] by [how you did it], leading to [outcome]"
        ]
    }
};

// Open AI Assistant
function openAIAssistant() {
    document.getElementById('aiAssistant').classList.add('active');
    document.getElementById('aiOverlay').classList.add('active');
    document.getElementById('aiInput').focus();
}

// Close AI Assistant
function closeAIAssistant() {
    document.getElementById('aiAssistant').classList.remove('active');
    document.getElementById('aiOverlay').classList.remove('active');
}

// Quick Actions
function aiQuickAction(type) {
    aiContext = type;
    const contextBadge = document.getElementById('aiContextBadge');
    const contextText = document.getElementById('aiContextText');
    
    const contextLabels = {
        summary: 'Writing Professional Summary',
        experience: 'Improving Experience Section',
        skills: 'Suggesting Skills',
        verbs: 'Generating Action Verbs',
        keywords: 'Finding ATS Keywords',
        ats: 'ATS Optimization'
    };
    
    contextText.textContent = contextLabels[type] || type;
    contextBadge.style.display = 'inline-flex';
    
    // Auto-generate response based on type
    let userMsg = '';
    let aiResponse = '';
    
    switch(type) {
        case 'summary':
            userMsg = 'Help me write a professional summary';
            aiResponse = generateSummaryHelp();
            break;
        case 'experience':
            userMsg = 'Help me improve my experience bullet points';
            aiResponse = generateExperienceHelp();
            break;
        case 'skills':
            userMsg = 'Suggest relevant skills for my industry';
            aiResponse = generateSkillsHelp();
            break;
        case 'verbs':
            userMsg = 'Give me powerful action verbs';
            aiResponse = generateVerbsHelp();
            break;
        case 'keywords':
            userMsg = 'What keywords should I include?';
            aiResponse = generateKeywordsHelp();
            break;
        case 'ats':
            userMsg = 'Help me optimize for ATS';
            aiResponse = generateATSHelp();
            break;
    }
    
    addAIMessage(userMsg, 'user');
    setTimeout(() => {
        addAIMessage(aiResponse, 'ai');
    }, 500);
}

// Generate Summary Help
function generateSummaryHelp() {
    const name = document.querySelector('[data-id="name"]')?.textContent || '';
    const title = document.querySelector('[data-id="title"]')?.textContent || '';
    
    let response = `<p>I'll help you write a compelling professional summary. Based on your profile, here are some templates:</p>`;
    
    response += `<div class="ai-suggestion-chips">`;
    aiKnowledge.summaryTemplates.general.forEach((template, i) => {
        const filled = template.replace('{years}', '5').replace('{industry}', 'your field');
        response += `<button class="ai-suggestion-chip" onclick="applyAISuggestion(this, 'summary', '${filled.replace(/'/g, "\\'")}')">Template ${i + 1}</button>`;
    });
    response += `</div>`;
    
    response += `<p><strong>Tips for a great summary:</strong></p>
    <ul>
        <li>Keep it 3-4 sentences long</li>
        <li>Include your years of experience</li>
        <li>Mention 2-3 key skills</li>
        <li>Add a measurable achievement</li>
        <li>Tailor it to the job you're applying for</li>
    </ul>`;
    
    return response;
}

// Generate Experience Help
function generateExperienceHelp() {
    let response = `<p>Let me help you improve your experience bullet points. Here's the formula for impactful bullets:</p>`;
    
    response += `<p><strong>The XYZ Formula:</strong></p>
    <p><em>"Accomplished [X] as measured by [Y] by doing [Z]"</em></p>`;
    
    response += `<p><strong>Power words to start:</strong></p>`;
    response += `<div class="ai-suggestion-chips">`;
    const verbCategories = Object.keys(aiKnowledge.experienceVerbs);
    verbCategories.slice(0, 4).forEach(cat => {
        response += `<button class="ai-suggestion-chip" onclick="showVerbs('${cat}')">${cat.charAt(0).toUpperCase() + cat.slice(1)}</button>`;
    });
    response += `</div>`;
    
    response += `<p><strong>Weak vs Strong examples:</strong></p>
    <ul>
        <li><span style="text-decoration: line-through; color: var(--error);">Responsible for managing team</span> → <span style="color: var(--success);">Led team of 8 engineers, delivering 3 projects 2 weeks ahead of schedule</span></li>
        <li><span style="text-decoration: line-through; color: var(--error);">Worked on sales</span> → <span style="color: var(--success);">Increased sales by 35% within 6 months through targeted outreach</span></li>
    </ul>`;
    
    return response;
}

// Generate Skills Help
function generateSkillsHelp() {
    let response = `<p>Here are in-demand skills by industry. Click to add them to your CV:</p>`;
    
    response += `<div class="ai-suggestion-chips">`;
    Object.keys(aiKnowledge.skillsByIndustry).forEach(industry => {
        response += `<button class="ai-suggestion-chip" onclick="showIndustrySkills('${industry}')">${industry}</button>`;
    });
    response += `</div>`;
    
    response += `<p><strong>Skills tips:</strong></p>
    <ul>
        <li>List 8-15 relevant skills</li>
        <li>Match skills to job description</li>
        <li>Include both technical and soft skills</li>
        <li>Update skills regularly with new learnings</li>
    </ul>`;
    
    return response;
}

// Generate Verbs Help
function generateVerbsHelp() {
    let response = `<p>Powerful action verbs organized by category:</p>`;
    
    Object.entries(aiKnowledge.experienceVerbs).forEach(([category, verbs]) => {
        response += `<p><strong>${category.charAt(0).toUpperCase() + category.slice(1)}:</strong></p>`;
        response += `<div class="ai-suggestion-chips">`;
        verbs.slice(0, 6).forEach(verb => {
            response += `<button class="ai-suggestion-chip" onclick="copyToClipboard('${verb}')">${verb}</button>`;
        });
        response += `</div>`;
    });
    
    return response;
}

// Generate Keywords Help
function generateKeywordsHelp() {
    let response = `<p>ATS-friendly keywords that recruiters look for:</p>`;
    
    response += `<p><strong>Power Keywords:</strong></p>`;
    response += `<div class="ai-suggestion-chips">`;
    aiKnowledge.atsKeywords.power.forEach(kw => {
        response += `<button class="ai-suggestion-chip" onclick="copyToClipboard('${kw}')">${kw}</button>`;
    });
    response += `</div>`;
    
    response += `<p><strong>Metrics & Results:</strong></p>`;
    response += `<div class="ai-suggestion-chips">`;
    aiKnowledge.atsKeywords.metrics.slice(0, 4).forEach(m => {
        response += `<button class="ai-suggestion-chip" onclick="copyToClipboard('${m.replace(/'/g, "\\'")}')">${m}</button>`;
    });
    response += `</div>`;
    
    response += `<p><strong>Soft Skills:</strong></p>`;
    response += `<div class="ai-suggestion-chips">`;
    aiKnowledge.atsKeywords.soft.forEach(s => {
        response += `<button class="ai-suggestion-chip" onclick="copyToClipboard('${s}')">${s}</button>`;
    });
    response += `</div>`;
    
    return response;
}

// Generate ATS Help
function generateATSHelp() {
    let response = `<p>ATS (Applicant Tracking System) optimization tips:</p>`;
    
    response += `<p><strong>Do's:</strong></p>
    <ul>
        <li>Use standard section headings (Experience, Education, Skills)</li>
        <li>Include keywords from the job description</li>
        <li>Use standard fonts (Arial, Calibri, Garamond)</li>
        <li>Save as PDF or Word document</li>
        <li>Use simple formatting (no tables, text boxes)</li>
    </ul>`;
    
    response += `<p><strong>Don'ts:</strong></p>
    <ul>
        <li>Don't use headers/footers for important info</li>
        <li>Don't use special characters or icons</li>
        <li>Don't use abbreviations without spelling them out first</li>
        <li>Don't use creative job titles (use standard ones)</li>
    </ul>`;
    
    response += `<p><strong>Run ATS Check:</strong></p>
    <button class="ai-apply-btn" onclick="calculateATSScore(); closeAIAssistant();">
        <i class="fas fa-shield-halved"></i> Check My CV's ATS Score
    </button>`;
    
    return response;
}

// Show verbs by category
function showVerbs(category) {
    const verbs = aiKnowledge.experienceVerbs[category] || [];
    let response = `<p><strong>${category.charAt(0).toUpperCase() + category.slice(1)} Verbs:</strong></p>`;
    response += `<div class="ai-suggestion-chips">`;
    verbs.forEach(verb => {
        response += `<button class="ai-suggestion-chip" onclick="copyToClipboard('${verb}')">${verb}</button>`;
    });
    response += `</div>`;
    response += `<p>Click any verb to copy it to clipboard, then paste into your experience.</p>`;
    
    addAIMessage(response, 'ai');
}

// Show industry skills
function showIndustrySkills(industry) {
    const skills = aiKnowledge.skillsByIndustry[industry] || [];
    let response = `<p><strong>${industry} Skills:</strong></p>`;
    response += `<div class="ai-suggestion-chips">`;
    skills.forEach(skill => {
        response += `<button class="ai-suggestion-chip" onclick="addSkillToCV('${skill.replace(/'/g, "\\'")}')">${skill}</button>`;
    });
    response += `</div>`;
    response += `<p>Click any skill to add it to your CV's skills section.</p>`;
    
    addAIMessage(response, 'ai');
}

// Add skill to CV
function addSkillToCV(skill) {
    const list = document.getElementById('skillsList');
    const n = list.querySelectorAll('.skill-item').length + 1;
    const item = document.createElement('div');
    item.className = 'skill-item';
    item.innerHTML = `
        <div class="skill-header">
            <span class="skill-name" contenteditable="false" data-id="skill-name-${n}">${skill}</span>
            <span class="skill-percent">75%</span>
        </div>
        <div class="skill-bar"><div class="skill-progress" style="width: 75%"></div></div>`;
    list.appendChild(item);
    if (isEditMode) item.querySelectorAll('[contenteditable]').forEach(e => e.contentEditable = 'true');
    notify(`${skill} added to skills`, 'success');
}

// Apply AI Suggestion
function applyAISuggestion(btn, type, text) {
    if (type === 'summary') {
        const summaryEl = document.querySelector('[data-id="cv-summary"]');
        if (summaryEl) {
            summaryEl.textContent = text;
            notify('Summary applied to CV', 'success');
        }
    }
}

// Copy to clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        notify(`"${text}" copied to clipboard`, 'success');
    }).catch(() => {
        // Fallback
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        notify(`"${text}" copied to clipboard`, 'success');
    });
}

// Clear AI Context
function clearAIContext() {
    aiContext = null;
    document.getElementById('aiContextBadge').style.display = 'none';
}

// Handle AI Input Keydown
function handleAIInputKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendAIMessage();
    }
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
}

// Send AI Message
function sendAIMessage() {
    const input = document.getElementById('aiInput');
    const msg = input.value.trim();
    if (!msg) return;
    
    addAIMessage(msg, 'user');
    input.value = '';
    input.style.height = 'auto';
    
    // Show typing indicator
    showTypingIndicator();
    
    // Generate AI response
    setTimeout(() => {
        removeTypingIndicator();
        const response = generateAIResponse(msg);
        addAIMessage(response, 'ai');
        if (typeof addXP === 'function') addXP(5, 'AI Assistant used');
    }, 800 + Math.random() * 700);
}

// Generate AI Response
function generateAIResponse(msg) {
    const lower = msg.toLowerCase();
    
    // Summary related
    if (lower.includes('summary') || lower.includes('objective') || lower.includes('about me')) {
        return generateSummaryResponse(msg);
    }
    
    // Experience related
    if (lower.includes('experience') || lower.includes('work') || lower.includes('job') || lower.includes('bullet')) {
        return generateExperienceResponse(msg);
    }
    
    // Skills related
    if (lower.includes('skill') || lower.includes('ability') || lower.includes('proficien')) {
        return generateSkillsResponse(msg);
    }
    
    // Education related
    if (lower.includes('education') || lower.includes('degree') || lower.includes('university')) {
        return generateEducationResponse(msg);
    }
    
    // Action verbs
    if (lower.includes('verb') || lower.includes('action') || lower.includes('power word')) {
        return generateVerbsResponse(msg);
    }
    
    // ATS
    if (lower.includes('ats') || lower.includes('applicant tracking') || lower.includes('keyword')) {
        return generateATSResponse(msg);
    }
    
    // Improve/rewrite
    if (lower.includes('improve') || lower.includes('rewrite') || lower.includes('better') || lower.includes('enhance')) {
        return generateImproveResponse(msg);
    }
    
    // Cover letter
    if (lower.includes('cover letter') || lower.includes('cover')) {
        return generateCoverLetterResponse(msg);
    }
    
    // General help
    return generateGeneralResponse(msg);
}

// Response generators
function generateSummaryResponse(msg) {
    const title = document.querySelector('[data-id="title"]')?.textContent || 'Professional';
    let industry = 'general';
    
    if (title.toLowerCase().includes('developer') || title.toLowerCase().includes('engineer') || title.toLowerCase().includes('programmer')) {
        industry = 'software';
    } else if (title.toLowerCase().includes('market') || title.toLowerCase().includes('content')) {
        industry = 'marketing';
    } else if (title.toLowerCase().includes('design') || title.toLowerCase().includes('creative')) {
        industry = 'design';
    }
    
    const templates = aiKnowledge.summaryTemplates[industry] || aiKnowledge.summaryTemplates.general;
    let response = `<p>Here's a professional summary tailored for a <strong>${title}</strong>:</p>`;
    
    templates.forEach((t, i) => {
        const filled = t.replace('{years}', '5').replace('{industry}', industry);
        response += `<div style="background: var(--bg-tertiary); padding: 12px; border-radius: 8px; margin: 8px 0; border-left: 3px solid var(--accent);">
            <p style="margin: 0; font-style: italic;">"${filled}"</p>
            <button class="ai-apply-btn" onclick="applySummary('${filled.replace(/'/g, "\\'").replace(/"/g, '&quot;')}')">
                <i class="fas fa-check"></i> Apply to CV
            </button>
        </div>`;
    });
    
    response += `<p><strong>Pro tips:</strong></p>
    <ul>
        <li>Customize for each job application</li>
        <li>Include quantifiable achievements</li>
        <li>Keep it under 4 sentences</li>
    </ul>`;
    
    return response;
}

function generateExperienceResponse(msg) {
    let response = `<p>Here's how to write impactful experience bullet points:</p>`;
    
    response += `<p><strong>The Formula:</strong> <em>Action Verb + What You Did + Result/Impact</em></p>`;
    
    response += `<p><strong>Examples by category:</strong></p>`;
    
    const categories = ['leadership', 'achievement', 'creation', 'improvement'];
    categories.forEach(cat => {
        const verbs = aiKnowledge.experienceVerbs[cat].slice(0, 4);
        response += `<div style="margin: 8px 0;">
            <strong>${cat.charAt(0).toUpperCase() + cat.slice(1)}:</strong>
            <div class="ai-suggestion-chips">
                ${verbs.map(v => `<button class="ai-suggestion-chip" onclick="copyToClipboard('${v}')">${v}</button>`).join('')}
            </div>
        </div>`;
    });
    
    response += `<p><strong>Weak → Strong Examples:</strong></p>
    <ul>
        <li>❌ "Responsible for sales" → ✅ "Increased sales by 35% through strategic client acquisition"</li>
        <li>❌ "Managed team" → ✅ "Led team of 12, delivering $2M project 3 weeks ahead of schedule"</li>
        <li>❌ "Worked on marketing" → ✅ "Executed 5 campaigns generating 10K+ leads per quarter"</li>
    </ul>`;
    
    return response;
}

function generateSkillsResponse(msg) {
    const title = document.querySelector('[data-id="title"]')?.textContent || '';
    let industry = 'Software Engineering';
    
    if (title.toLowerCase().includes('market')) industry = 'Marketing';
    else if (title.toLowerCase().includes('design')) industry = 'Design';
    else if (title.toLowerCase().includes('financ') || title.toLowerCase().includes('account')) industry = 'Finance';
    
    const skills = aiKnowledge.skillsByIndustry[industry] || aiKnowledge.skillsByIndustry['Software Engineering'];
    
    let response = `<p>Recommended skills for <strong>${industry}</strong>:</p>`;
    response += `<div class="ai-suggestion-chips">`;
    skills.forEach(skill => {
        response += `<button class="ai-suggestion-chip" onclick="addSkillToCV('${skill}')">+ ${skill}</button>`;
    });
    response += `</div>`;
    
    response += `<p><strong>Skill tips:</strong></p>
    <ul>
        <li>List 8-15 most relevant skills</li>
        <li>Put most important skills first</li>
        <li>Match skills to job description</li>
        <li>Include both technical and soft skills</li>
    </ul>`;
    
    return response;
}

function generateEducationResponse(msg) {
    let response = `<p>Here's how to present your education effectively:</p>`;
    
    response += `<p><strong>Format:</strong></p>
    <div style="background: var(--bg-tertiary); padding: 12px; border-radius: 8px; margin: 8px 0;">
        <p style="margin: 0;"><strong>Degree Name</strong> | University Name</p>
        <p style="margin: 4px 0 0 0; color: var(--text-secondary);">Graduation Year | GPA: X.X/4.0 (if 3.5+)</p>
        <p style="margin: 4px 0 0 0; color: var(--text-secondary);">Relevant Coursework: Course 1, Course 2, Course 3</p>
    </div>`;
    
    response += `<p><strong>Tips:</strong></p>
    <ul>
        <li>Include GPA only if 3.5 or higher</li>
        <li>Add relevant coursework for entry-level</li>
        <li>Include honors, awards, scholarships</li>
        <li>Mention relevant projects or thesis</li>
    </ul>`;
    
    return response;
}

function generateVerbsResponse(msg) {
    let response = `<p>Here are powerful action verbs organized by category:</p>`;
    
    Object.entries(aiKnowledge.experienceVerbs).forEach(([cat, verbs]) => {
        response += `<p><strong>${cat.charAt(0).toUpperCase() + cat.slice(1)}:</strong></p>`;
        response += `<div class="ai-suggestion-chips">`;
        verbs.slice(0, 5).forEach(v => {
            response += `<button class="ai-suggestion-chip" onclick="copyToClipboard('${v}')">${v}</button>`;
        });
        response += `</div>`;
    });
    
    return response;
}

function generateATSResponse(msg) {
    let response = `<p><strong>ATS Optimization Tips:</strong></p>`;
    
    response += `<p><strong>✅ Do:</strong></p>
    <ul>
        <li>Use standard headings (Experience, Education, Skills)</li>
        <li>Include keywords from the job posting</li>
        <li>Use simple formatting</li>
        <li>Spell out abbreviations (MBA, BSc)</li>
    </ul>`;
    
    response += `<p><strong>❌ Don't:</strong></p>
    <ul>
        <li>Use tables, columns, or text boxes</li>
        <li>Put info in headers/footers</li>
        <li>Use creative job titles</li>
        <li>Use special characters as bullet points</li>
    </ul>`;
    
    response += `<button class="ai-apply-btn" onclick="calculateATSScore(); closeAIAssistant();">
        <i class="fas fa-shield-halved"></i> Check My ATS Score
    </button>`;
    
    return response;
}

function generateImproveResponse(msg) {
    let response = `<p>I can help you improve your CV content. Here are some tips:</p>`;
    
    response += `<p><strong>Common fixes:</strong></p>
    <ul>`;
    aiKnowledge.improvements.weak.forEach(item => {
        response += `<li>"${item.find}" → Use "${item.replace}"</li>`;
    });
    response += `</ul>`;
    
    response += `<p><strong>Templates for bullet points:</strong></p>
    <ul>`;
    aiKnowledge.improvements.templates.forEach(t => {
        response += `<li><em>${t}</em></li>`;
    });
    response += `</ul>`;
    
    response += `<p><strong>Power numbers to include:</strong></p>
    <div class="ai-suggestion-chips">
        <button class="ai-suggestion-chip" onclick="copyToClipboard('Increased X by Y%')">Increased X by Y%</button>
        <button class="ai-suggestion-chip" onclick="copyToClipboard('Managed team of X')">Managed team of X</button>
        <button class="ai-suggestion-chip" onclick="copyToClipboard('Saved $X annually')">Saved $X annually</button>
        <button class="ai-suggestion-chip" onclick="copyToClipboard('Reduced X by Y%')">Reduced X by Y%</button>
    </div>`;
    
    return response;
}

function generateCoverLetterResponse(msg) {
    let response = `<p>Here's a cover letter template:</p>`;
    
    response += `<div style="background: var(--bg-tertiary); padding: 16px; border-radius: 8px; margin: 8px 0; font-size: 0.85rem; line-height: 1.6;">
        <p>Dear [Hiring Manager],</p>
        <p>I am writing to express my interest in the [Position] role at [Company]. With my background in [relevant experience], I am confident I can make a meaningful contribution to your team.</p>
        <p>In my previous role at [Company], I [specific achievement with metrics]. This experience has prepared me to [how you'll contribute to the new role].</p>
        <p>I am particularly drawn to [Company] because of [specific reason about the company]. I believe my skills in [key skills] align well with your needs.</p>
        <p>Thank you for considering my application. I look forward to discussing how I can contribute to your team.</p>
        <p>Best regards,<br>[Your Name]</p>
    </div>`;
    
    response += `<p><strong>Tips:</strong></p>
    <ul>
        <li>Keep it to one page</li>
        <li>Research the company and hiring manager</li>
        <li>Include specific examples and metrics</li>
        <li>Show enthusiasm for the role</li>
    </ul>`;
    
    return response;
}

function generateGeneralResponse(msg) {
    const responses = [
        `<p>I can help you with various aspects of your CV:</p>
        <ul>
            <li><strong>Summary</strong> - Write a compelling professional summary</li>
            <li><strong>Experience</strong> - Improve your bullet points with action verbs</li>
            <li><strong>Skills</strong> - Suggest relevant skills for your industry</li>
            <li><strong>ATS</strong> - Optimize for applicant tracking systems</li>
            <li><strong>Cover Letter</strong> - Generate a cover letter template</li>
        </ul>
        <p>What would you like help with?</p>`,
        
        `<p>Here are some things I can help you with:</p>
        <div class="ai-suggestion-chips">
            <button class="ai-suggestion-chip" onclick="aiQuickAction('summary')">Write Summary</button>
            <button class="ai-suggestion-chip" onclick="aiQuickAction('experience')">Improve Experience</button>
            <button class="ai-suggestion-chip" onclick="aiQuickAction('skills')">Suggest Skills</button>
            <button class="ai-suggestion-chip" onclick="aiQuickAction('ats')">ATS Optimize</button>
        </div>`,
        
        `<p>I'd be happy to help! Could you provide more details about what you'd like to improve? For example:</p>
        <ul>
            <li>Which section of your CV needs help?</li>
            <li>What industry/role are you targeting?</li>
            <li>Do you have specific job descriptions to optimize for?</li>
        </ul>`
    ];
    
    return responses[Math.floor(Math.random() * responses.length)];
}

// Add message to chat
function addAIMessage(content, type) {
    const container = document.getElementById('aiChatContainer');
    const message = document.createElement('div');
    message.className = `ai-message ai-message-${type}`;
    
    const avatarIcon = type === 'ai' ? 'fa-robot' : 'fa-user';
    
    message.innerHTML = `
        <div class="ai-message-avatar">
            <i class="fas ${avatarIcon}"></i>
        </div>
        <div class="ai-message-content">
            ${content}
        </div>
    `;
    
    container.appendChild(message);
    container.scrollTop = container.scrollHeight;
    
    // Store in history
    aiHistory.push({ type, content, timestamp: new Date() });
}

// Show typing indicator
function showTypingIndicator() {
    const container = document.getElementById('aiChatContainer');
    const typing = document.createElement('div');
    typing.className = 'ai-message ai-message-ai ai-typing-indicator';
    typing.innerHTML = `
        <div class="ai-message-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="ai-message-content ai-typing">
            <div class="ai-typing-dot"></div>
            <div class="ai-typing-dot"></div>
            <div class="ai-typing-dot"></div>
        </div>
    `;
    container.appendChild(typing);
    container.scrollTop = container.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const typing = document.querySelector('.ai-typing-indicator');
    if (typing) typing.remove();
}

// Apply summary to CV
function applySummary(text) {
    const summaryEl = document.querySelector('[data-id="cv-summary"]');
    if (summaryEl) {
        summaryEl.textContent = text;
        notify('Summary applied to CV', 'success');
    }
}

// ============================================
// VERSION HISTORY TIMELINE
// ============================================

let versionHistory = [];
let currentFilter = 'all';
const MAX_VERSIONS = 50;
const AUTO_SAVE_INTERVAL = 30000; // 30 seconds
let lastAutoSave = null;

// Initialize Version History
function initVersionHistory() {
    const saved = localStorage.getItem('cvVersionHistory');
    if (saved) {
        versionHistory = JSON.parse(saved);
    }
    renderVersionTimeline();
    updateStorageInfo();
    
    // Auto-save timer
    setInterval(autoSaveVersion, AUTO_SAVE_INTERVAL);
    
    // Save on significant changes
    document.addEventListener('input', debounce(() => {
        if (isEditMode) {
            trackChange();
        }
    }, 2000));
}

// Debounce utility
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Track changes for auto-save
function trackChange() {
    if (!lastAutoSave) {
        lastAutoSave = Date.now();
        return;
    }
    
    const timeSinceLastSave = Date.now() - lastAutoSave;
    if (timeSinceLastSave > AUTO_SAVE_INTERVAL) {
        autoSaveVersion();
    }
}

// Auto-save version
function autoSaveVersion() {
    const data = collectCVData();
    const lastVersion = versionHistory[0];
    
    // Don't save if nothing changed
    if (lastVersion && JSON.stringify(lastVersion.data) === JSON.stringify(data)) {
        return;
    }
    
    // Don't save if no content
    const hasContent = Object.values(data).some(v => v && v.trim() && !v.includes('example.com'));
    if (!hasContent && versionHistory.length === 0) {
        return;
    }
    
    const version = {
        id: generateVersionId(),
        type: 'auto',
        timestamp: new Date().toISOString(),
        data: data,
        thumbnail: generateThumbnail(),
        changes: detectChanges(lastVersion?.data, data),
        wordCount: countWords(data)
    };
    
    versionHistory.unshift(version);
    
    // Limit versions
    if (versionHistory.length > MAX_VERSIONS) {
        versionHistory = versionHistory.slice(0, MAX_VERSIONS);
    }
    
    saveVersionHistory();
    renderVersionTimeline();
    updateStorageInfo();
    lastAutoSave = Date.now();
}

// Save version manually
function saveVersionManually() {
    const data = collectCVData();
    const lastVersion = versionHistory[0];
    
    // Prompt for name
    const name = prompt('Version name (optional):', `Version ${versionHistory.length + 1}`);
    if (name === null) return;
    
    const version = {
        id: generateVersionId(),
        type: 'manual',
        timestamp: new Date().toISOString(),
        data: data,
        thumbnail: generateThumbnail(),
        name: name || `Version ${versionHistory.length + 1}`,
        changes: detectChanges(lastVersion?.data, data),
        wordCount: countWords(data)
    };
    
    versionHistory.unshift(version);
    
    // Limit versions
    if (versionHistory.length > MAX_VERSIONS) {
        versionHistory = versionHistory.slice(0, MAX_VERSIONS);
    }
    
    saveVersionHistory();
    renderVersionTimeline();
    updateStorageInfo();
    notify('Version saved successfully', 'success');
}

// Collect CV data
function collectCVData() {
    const data = {};
    document.querySelectorAll('[data-id]').forEach(el => {
        data[el.getAttribute('data-id')] = el.innerHTML;
    });
    return data;
}

// Generate thumbnail (simplified)
function generateThumbnail() {
    // Return empty for now - could be enhanced with html2canvas
    return '';
}

// Detect changes between versions
function detectChanges(oldData, newData) {
    if (!oldData) return ['Initial version'];
    
    const changes = [];
    const allKeys = new Set([...Object.keys(oldData), ...Object.keys(newData)]);
    
    allKeys.forEach(key => {
        const oldVal = oldData[key] || '';
        const newVal = newData[key] || '';
        
        if (oldVal !== newVal) {
            const field = key.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            changes.push(`Updated ${field}`);
        }
    });
    
    return changes.length > 0 ? changes.slice(0, 3) : ['Minor changes'];
}

// Count words in data
function countWords(data) {
    const text = Object.values(data).join(' ').replace(/<[^>]*>/g, '');
    return text.trim().split(/\s+/).filter(w => w.length > 0).length;
}

// Generate unique ID
function generateVersionId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Save to localStorage
function saveVersionHistory() {
    try {
        localStorage.setItem('cvVersionHistory', JSON.stringify(versionHistory));
    } catch (e) {
        // If storage full, remove oldest auto-saves
        const autoSaves = versionHistory.filter(v => v.type === 'auto');
        if (autoSaves.length > 10) {
            versionHistory = versionHistory.filter(v => v.type !== 'auto').concat(autoSaves.slice(0, 10));
            localStorage.setItem('cvVersionHistory', JSON.stringify(versionHistory));
        }
    }
}

// Update storage info
function updateStorageInfo() {
    const data = localStorage.getItem('cvVersionHistory') || '';
    const sizeKB = (new Blob([data]).size / 1024).toFixed(1);
    const storageEl = document.getElementById('storageUsed');
    if (storageEl) storageEl.textContent = `${sizeKB} KB`;
    
    const countEl = document.getElementById('versionCount');
    if (countEl) countEl.textContent = `${versionHistory.length} version${versionHistory.length !== 1 ? 's' : ''} saved`;
}

// Render version timeline
function renderVersionTimeline() {
    const container = document.getElementById('versionTimeline');
    const emptyState = document.getElementById('versionEmpty');
    
    let filtered = versionHistory;
    if (currentFilter !== 'all') {
        filtered = versionHistory.filter(v => v.type === currentFilter);
    }
    
    if (filtered.length === 0) {
        container.innerHTML = '';
        container.appendChild(emptyState);
        emptyState.style.display = 'flex';
        return;
    }
    
    emptyState.style.display = 'none';
    
    container.innerHTML = filtered.map((version, index) => {
        const date = new Date(version.timestamp);
        const timeAgo = getTimeAgo(date);
        const isCurrent = index === 0;
        const changes = version.changes || ['No changes detected'];
        
        return `
            <div class="version-item ${isCurrent ? 'current' : ''}" data-id="${version.id}">
                <div class="version-card ${isCurrent ? 'current' : ''}" onclick="previewVersion('${version.id}')">
                    <div class="version-top">
                        <span class="version-badge ${version.type}">
                            <i class="fas ${version.type === 'manual' ? 'fa-bookmark' : 'fa-rotate'}"></i>
                            ${version.type === 'manual' ? 'Saved' : 'Auto'}
                        </span>
                        <span class="version-time">${timeAgo}</span>
                    </div>
                    <div class="version-title">${version.name || `Version ${versionHistory.length - index}`}</div>
                    <div class="version-desc">${changes.join(' • ')}</div>
                    <div class="version-stats-row">
                        <span class="version-stat">
                            <i class="fas fa-font"></i>
                            ${version.wordCount || 0} words
                        </span>
                        <span class="version-stat">
                            <i class="fas fa-calendar"></i>
                            ${date.toLocaleDateString()}
                        </span>
                    </div>
                    <div class="version-actions">
                        <button class="version-action-btn restore" onclick="event.stopPropagation(); restoreVersion('${version.id}')">
                            <i class="fas fa-rotate-left"></i> Restore
                        </button>
                        <button class="version-action-btn delete" onclick="event.stopPropagation(); deleteVersion('${version.id}')">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Get time ago string
function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    const intervals = [
        { label: 'year', seconds: 31536000 },
        { label: 'month', seconds: 2592000 },
        { label: 'week', seconds: 604800 },
        { label: 'day', seconds: 86400 },
        { label: 'hour', seconds: 3600 },
        { label: 'minute', seconds: 60 }
    ];
    
    for (const interval of intervals) {
        const count = Math.floor(seconds / interval.seconds);
        if (count >= 1) {
            return `${count} ${interval.label}${count > 1 ? 's' : ''} ago`;
        }
    }
    
    return 'Just now';
}

// Preview version
function previewVersion(id) {
    const version = versionHistory.find(v => v.id === id);
    if (!version) return;
    
    // Highlight selected
    document.querySelectorAll('.version-card').forEach(c => c.classList.remove('current'));
    event.currentTarget.closest('.version-card')?.classList.add('current');
}

// Restore version
function restoreVersion(id) {
    const version = versionHistory.find(v => v.id === id);
    if (!version) return;
    
    if (!confirm('Restore this version? Current changes will be saved as a new version.')) return;
    
    // Save current state first
    autoSaveVersion();
    
    // Restore data
    Object.keys(version.data).forEach(key => {
        const el = document.querySelector(`[data-id="${key}"]`);
        if (el) el.innerHTML = version.data[key];
    });
    
    notify('Version restored successfully', 'success');
    closeVersionHistory();
}

// Delete version
function deleteVersion(id) {
    if (!confirm('Delete this version?')) return;
    
    versionHistory = versionHistory.filter(v => v.id !== id);
    saveVersionHistory();
    renderVersionTimeline();
    updateStorageInfo();
    notify('Version deleted', 'info');
}

// Filter versions
function filterVersions(filter) {
    currentFilter = filter;
    
    document.querySelectorAll('.version-tool-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase().includes(filter)) {
            btn.classList.add('active');
        }
    });
    
    renderVersionTimeline();
}

// Clear all versions
function clearAllVersions() {
    if (!confirm('Delete all version history? This cannot be undone.')) return;
    
    versionHistory = [];
    saveVersionHistory();
    renderVersionTimeline();
    updateStorageInfo();
    notify('All versions cleared', 'info');
}

// Open version history
function openVersionHistory() {
    document.getElementById('versionHistory').classList.add('active');
    document.getElementById('versionOverlay').classList.add('active');
    renderVersionTimeline();
}

// Close version history
function closeVersionHistory() {
    document.getElementById('versionHistory').classList.remove('active');
    document.getElementById('versionOverlay').classList.remove('active');
}

// ============================================
// LINKEDIN IMPORT
// ============================================

let linkedinData = null;

// Open LinkedIn Import
function openLinkedInImport() {
    document.getElementById('linkedinModal').classList.add('active');
    document.getElementById('linkedinOverlay').classList.add('active');
}

// Close LinkedIn Import
function closeLinkedInImport() {
    document.getElementById('linkedinModal').classList.remove('active');
    document.getElementById('linkedinOverlay').classList.remove('active');
    clearLinkedInPreview();
}

// Switch LinkedIn Method
function switchLinkedInMethod(method) {
    document.querySelectorAll('.linkedin-method').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.method === method) btn.classList.add('active');
    });
    
    document.querySelectorAll('.linkedin-method-content').forEach(content => {
        content.classList.remove('active');
    });
    
    document.getElementById(`linkedin${method.charAt(0).toUpperCase() + method.slice(1)}Method`).classList.add('active');
}

// Import from LinkedIn URL (simulated - real implementation would need backend proxy)
function importFromLinkedInUrl() {
    const url = document.getElementById('linkedinUrl').value.trim();
    
    if (!url) {
        notify('Please enter a LinkedIn profile URL', 'error');
        return;
    }
    
    if (!url.includes('linkedin.com/in/')) {
        notify('Please enter a valid LinkedIn profile URL', 'error');
        return;
    }
    
    // Extract username from URL
    const username = url.split('linkedin.com/in/')[1]?.split('/')[0]?.split('?')[0];
    
    if (!username) {
        notify('Could not extract username from URL', 'error');
        return;
    }
    
    // Simulate loading
    notify('Fetching LinkedIn profile...', 'info');
    
    // Since we can't actually scrape LinkedIn (CORS), we'll show instructions
    setTimeout(() => {
        showLinkedInInstructions(username);
    }, 1000);
}

// Show LinkedIn instructions (since direct scraping is blocked by CORS)
function showLinkedInInstructions(username) {
    const preview = document.getElementById('linkedinPreview');
    const content = document.getElementById('linkedinPreviewContent');
    
    content.innerHTML = `
        <div style="text-align: center; padding: 20px;">
            <i class="fab fa-linkedin" style="font-size: 3rem; color: #0077b5; margin-bottom: 16px;"></i>
            <h4 style="margin-bottom: 12px;">Importing from LinkedIn</h4>
            <p style="color: var(--text-secondary); font-size: 0.85rem; margin-bottom: 20px;">
                Due to LinkedIn's privacy settings, we can't directly fetch your profile. 
                Please use one of these methods:
            </p>
            <div style="text-align: left; background: var(--bg-secondary); padding: 16px; border-radius: 8px; margin-bottom: 16px;">
                <p style="font-weight: 600; margin-bottom: 8px;">Method 1: Copy & Paste (Recommended)</p>
                <ol style="font-size: 0.85rem; color: var(--text-secondary); padding-left: 20px;">
                    <li>Go to your LinkedIn profile</li>
                    <li>Select all content (Ctrl+A)</li>
                    <li>Copy (Ctrl+C)</li>
                    <li>Switch to "Paste Profile" tab</li>
                    <li>Paste and click Import</li>
                </ol>
            </div>
            <div style="text-align: left; background: var(--bg-secondary); padding: 16px; border-radius: 8px;">
                <p style="font-weight: 600; margin-bottom: 8px;">Method 2: Save as PDF</p>
                <ol style="font-size: 0.85rem; color: var(--text-secondary); padding-left: 20px;">
                    <li>Go to your LinkedIn profile</li>
                    <li>Click "More" button</li>
                    <li>Select "Save to PDF"</li>
                    <li>Open the PDF and copy text</li>
                    <li>Paste in "Paste Profile" tab</li>
                </ol>
            </div>
        </div>
    `;
    
    preview.style.display = 'block';
}

// Import from LinkedIn Paste
function importFromLinkedInPaste() {
    const text = document.getElementById('linkedinPasteData').value.trim();
    
    if (!text) {
        notify('Please paste your LinkedIn profile data', 'error');
        return;
    }
    
    notify('Parsing LinkedIn data...', 'info');
    
    // Parse the pasted text
    linkedinData = parseLinkedInText(text);
    
    // Show preview
    showLinkedInPreview(linkedinData);
}

// Parse LinkedIn text data
function parseLinkedInText(text) {
    const data = {
        name: '',
        title: '',
        location: '',
        summary: '',
        experience: [],
        education: [],
        skills: [],
        email: '',
        phone: '',
        website: ''
    };
    
    const lines = text.split('\n').map(l => l.trim()).filter(l => l);
    
    // Try to extract name (usually first line)
    if (lines.length > 0) {
        data.name = lines[0];
    }
    
    // Try to extract title (usually second line)
    if (lines.length > 1 && !lines[1].includes('@')) {
        data.title = lines[1];
    }
    
    // Try to extract location
    const locationPatterns = [
        /(?:📍|Location:?)\s*(.+)/i,
        /(.+?,\s*.+?)\s*(?:•|$)/,
        /(Greater\s+\w+\s+Area)/i,
        /(\w+\s*,\s*\w+)/
    ];
    
    for (const line of lines) {
        for (const pattern of locationPatterns) {
            const match = line.match(pattern);
            if (match) {
                data.location = match[1].trim();
                break;
            }
        }
        if (data.location) break;
    }
    
    // Try to extract summary/about
    const summaryKeywords = ['about', 'summary', 'bio', 'description'];
    let summaryStart = -1;
    let summaryEnd = -1;
    
    for (let i = 0; i < lines.length; i++) {
        const lower = lines[i].toLowerCase();
        if (summaryKeywords.some(kw => lower.includes(kw))) {
            summaryStart = i + 1;
        } else if (summaryStart > 0 && (lower.includes('experience') || lower.includes('work') || lower.includes('education'))) {
            summaryEnd = i;
            break;
        }
    }
    
    if (summaryStart > 0) {
        const end = summaryEnd > summaryStart ? summaryEnd : summaryStart + 5;
        data.summary = lines.slice(summaryStart, end).join(' ').substring(0, 500);
    }
    
    // Try to extract experience
    const expStart = lines.findIndex(l => /experience|work\s*history/i.test(l));
    if (expStart > -1) {
        let expEnd = lines.findIndex((l, i) => i > expStart && /education|skills|certifications/i.test(l));
        if (expEnd === -1) expEnd = expStart + 20;
        
        const expLines = lines.slice(expStart + 1, expEnd);
        let currentExp = null;
        
        for (const line of expLines) {
            if (line.includes('•') || line.includes('-') || line.startsWith('Present') || /^\d{4}/.test(line)) {
                if (currentExp) {
                    data.experience.push(currentExp);
                }
                currentExp = {
                    title: line.replace(/[•\-]/g, '').trim(),
                    company: '',
                    duration: '',
                    description: ''
                };
            } else if (currentExp && !currentExp.company) {
                currentExp.company = line;
            } else if (currentExp) {
                currentExp.description += line + ' ';
            }
        }
        if (currentExp) data.experience.push(currentExp);
    }
    
    // Try to extract education
    const eduStart = lines.findIndex(l => /education/i.test(l));
    if (eduStart > -1) {
        let eduEnd = lines.findIndex((l, i) => i > eduStart && /skills|certifications|projects/i.test(l));
        if (eduEnd === -1) eduEnd = eduStart + 10;
        
        const eduLines = lines.slice(eduStart + 1, eduEnd);
        let currentEdu = null;
        
        for (const line of eduLines) {
            if (line.includes('•') || line.includes('-') || /\d{4}/.test(line)) {
                if (currentEdu) {
                    data.education.push(currentEdu);
                }
                currentEdu = {
                    school: line.replace(/[•\-]/g, '').trim(),
                    degree: '',
                    year: ''
                };
            } else if (currentEdu && !currentEdu.degree) {
                currentEdu.degree = line;
            }
        }
        if (currentEdu) data.education.push(currentEdu);
    }
    
    // Try to extract skills
    const skillsStart = lines.findIndex(l => /skills|competencies/i.test(l));
    if (skillsStart > -1) {
        let skillsEnd = lines.findIndex((l, i) => i > skillsStart && /certifications|projects|awards/i.test(l));
        if (skillsEnd === -1) skillsEnd = skillsStart + 15;
        
        const skillLines = lines.slice(skillsStart + 1, skillsEnd);
        data.skills = skillLines
            .map(l => l.replace(/[•\-]/g, '').trim())
            .filter(l => l && l.length < 50)
            .slice(0, 15);
    }
    
    // Try to extract email
    const emailMatch = text.match(/[\w.-]+@[\w.-]+\.\w+/);
    if (emailMatch) data.email = emailMatch[0];
    
    // Try to extract phone
    const phoneMatch = text.match(/[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}/);
    if (phoneMatch) data.phone = phoneMatch[0];
    
    // Try to extract website
    const websiteMatch = text.match(/(?:https?:\/\/)?(?:www\.)?[\w-]+\.[\w.]+/);
    if (websiteMatch && !websiteMatch[0].includes('linkedin')) {
        data.website = websiteMatch[0];
    }
    
    return data;
}

// Show LinkedIn Preview
function showLinkedInPreview(data) {
    const preview = document.getElementById('linkedinPreview');
    const content = document.getElementById('linkedinPreviewContent');
    
    const fields = [
        { icon: 'fa-user', label: 'Full Name', value: data.name },
        { icon: 'fa-briefcase', label: 'Job Title', value: data.title },
        { icon: 'fa-location-dot', label: 'Location', value: data.location },
        { icon: 'fa-envelope', label: 'Email', value: data.email },
        { icon: 'fa-phone', label: 'Phone', value: data.phone },
        { icon: 'fa-globe', label: 'Website', value: data.website },
        { icon: 'fa-align-left', label: 'Summary', value: data.summary?.substring(0, 200) + (data.summary?.length > 200 ? '...' : '') },
        { icon: 'fa-briefcase', label: 'Experience', value: data.experience.length > 0 ? `${data.experience.length} positions found` : 'Not detected' },
        { icon: 'fa-graduation-cap', label: 'Education', value: data.education.length > 0 ? `${data.education.length} entries found` : 'Not detected' },
        { icon: 'fa-star', label: 'Skills', value: data.skills.length > 0 ? data.skills.slice(0, 5).join(', ') + (data.skills.length > 5 ? ` +${data.skills.length - 5} more` : '') : 'Not detected' }
    ];
    
    content.innerHTML = fields.map(field => `
        <div class="linkedin-preview-item">
            <div class="linkedin-preview-icon">
                <i class="fas ${field.icon}"></i>
            </div>
            <div class="linkedin-preview-info">
                <div class="linkedin-preview-label">${field.label}</div>
                <div class="linkedin-preview-value">${field.value || 'Not found'}</div>
            </div>
        </div>
    `).join('');
    
    preview.style.display = 'block';
}

// Clear LinkedIn Preview
function clearLinkedInPreview() {
    document.getElementById('linkedinPreview').style.display = 'none';
    document.getElementById('linkedinPreviewContent').innerHTML = '';
    document.getElementById('linkedinUrl').value = '';
    document.getElementById('linkedinPasteData').value = '';
    linkedinData = null;
}

// Apply LinkedIn Data to CV
function applyLinkedInData() {
    if (!linkedinData) {
        notify('No data to apply', 'error');
        return;
    }
    
    // Apply basic info
    if (linkedinData.name) {
        const nameEl = document.querySelector('[data-id="name"]');
        if (nameEl) nameEl.textContent = linkedinData.name;
    }
    
    if (linkedinData.title) {
        const titleEl = document.querySelector('[data-id="title"]');
        if (titleEl) titleEl.textContent = linkedinData.title;
    }
    
    if (linkedinData.location) {
        const locationEl = document.querySelector('[data-id="contact-location"]');
        if (locationEl) locationEl.textContent = linkedinData.location;
    }
    
    if (linkedinData.email) {
        const emailEl = document.querySelector('[data-id="contact-email"]');
        if (emailEl) emailEl.textContent = linkedinData.email;
    }
    
    if (linkedinData.phone) {
        const phoneEl = document.querySelector('[data-id="contact-phone"]');
        if (phoneEl) phoneEl.textContent = linkedinData.phone;
    }
    
    if (linkedinData.website) {
        const websiteEl = document.querySelector('[data-id="contact-website"]');
        if (websiteEl) websiteEl.textContent = linkedinData.website;
    }
    
    if (linkedinData.summary) {
        const summaryEl = document.querySelector('[data-id="cv-summary"]');
        if (summaryEl) summaryEl.textContent = linkedinData.summary;
    }
    
    // Apply experience
    if (linkedinData.experience.length > 0) {
        const timeline = document.getElementById('experienceTimeline');
        if (timeline) {
            // Clear existing items
            timeline.innerHTML = '';
            
            linkedinData.experience.forEach((exp, i) => {
                const item = document.createElement('div');
                item.className = 'timeline-item';
                item.innerHTML = `
                    <button class="delete-btn" onclick="deleteItem(this)"><i class="fas fa-trash-alt"></i></button>
                    <button class="drag-handle" aria-label="Drag to reorder"><i class="fas fa-grip-vertical"></i></button>
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                        <div class="timeline-header">
                            <div>
                                <h3 contenteditable="false" data-id="exp-title-${i + 1}">${exp.title || 'Job Title'}</h3>
                                <p class="timeline-subtitle" contenteditable="false" data-id="exp-company-${i + 1}">${exp.company || 'Company'}</p>
                            </div>
                            <span class="timeline-date" contenteditable="false" data-id="exp-date-${i + 1}">${exp.duration || 'Date'}</span>
                        </div>
                        <p contenteditable="false" data-id="exp-desc-${i + 1}">${exp.description || 'Job description...'}</p>
                    </div>`;
                timeline.appendChild(item);
            });
            
            if (isEditMode) {
                timeline.querySelectorAll('[contenteditable]').forEach(e => e.contentEditable = 'true');
                timeline.querySelectorAll('.delete-btn').forEach(b => b.style.display = 'flex');
            }
        }
    }
    
    // Apply education
    if (linkedinData.education.length > 0) {
        const timeline = document.getElementById('educationTimeline');
        if (timeline) {
            timeline.innerHTML = '';
            
            linkedinData.education.forEach((edu, i) => {
                const item = document.createElement('div');
                item.className = 'timeline-item';
                item.innerHTML = `
                    <button class="delete-btn" onclick="deleteItem(this)"><i class="fas fa-trash-alt"></i></button>
                    <button class="drag-handle" aria-label="Drag to reorder"><i class="fas fa-grip-vertical"></i></button>
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                        <div class="timeline-header">
                            <div>
                                <h3 contenteditable="false" data-id="edu-title-${i + 1}">${edu.degree || 'Degree'}</h3>
                                <p class="timeline-subtitle" contenteditable="false" data-id="edu-school-${i + 1}">${edu.school || 'School'}</p>
                            </div>
                            <span class="timeline-date" contenteditable="false" data-id="edu-date-${i + 1}">${edu.year || 'Year'}</span>
                        </div>
                    </div>`;
                timeline.appendChild(item);
            });
            
            if (isEditMode) {
                timeline.querySelectorAll('[contenteditable]').forEach(e => e.contentEditable = 'true');
                timeline.querySelectorAll('.delete-btn').forEach(b => b.style.display = 'flex');
            }
        }
    }
    
    // Apply skills
    if (linkedinData.skills.length > 0) {
        const skillsList = document.getElementById('skillsList');
        if (skillsList) {
            skillsList.innerHTML = '';
            
            linkedinData.skills.forEach((skill, i) => {
                const item = document.createElement('div');
                item.className = 'skill-item';
                const level = Math.floor(Math.random() * 30) + 70; // 70-100%
                item.innerHTML = `
                    <div class="skill-header">
                        <span class="skill-name" contenteditable="false" data-id="skill-name-${i + 1}">${skill}</span>
                        <span class="skill-percent">${level}%</span>
                    </div>
                    <div class="skill-bar"><div class="skill-progress" style="width: ${level}%"></div></div>`;
                skillsList.appendChild(item);
            });
            
            if (isEditMode) {
                skillsList.querySelectorAll('[contenteditable]').forEach(e => e.contentEditable = 'true');
            }
        }
    }
    
    notify('LinkedIn data applied to CV', 'success');
    closeLinkedInImport();
    
    // Save version
    autoSaveVersion();
    
    if (typeof unlockAchievement === 'function') unlockAchievement('import_data');
    if (typeof checkAchievements === 'function') checkAchievements();
}

// Handle JSON Upload
function handleLinkedInJsonUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const jsonData = JSON.parse(e.target.result);
            linkedinData = parseLinkedInJson(jsonData);
            showLinkedInPreview(linkedinData);
            notify('LinkedIn JSON imported successfully', 'success');
        } catch (err) {
            notify('Invalid JSON file. Please check the format.', 'error');
        }
    };
    reader.readAsText(file);
}

// Parse LinkedIn JSON export
function parseLinkedInJson(json) {
    const data = {
        name: '',
        title: '',
        location: '',
        summary: '',
        experience: [],
        education: [],
        skills: [],
        email: '',
        phone: '',
        website: ''
    };
    
    // Check for basic info
    if (json.basicInfo || json.memberProfile) {
        const profile = json.basicInfo || json.memberProfile;
        data.name = profile.firstName ? `${profile.firstName} ${profile.lastName || ''}` : '';
        data.title = profile.headline || '';
        data.location = profile.location || '';
    }
    
    // Check for positions
    if (json.positions || json.experience) {
        const positions = json.positions || json.experience;
        if (Array.isArray(positions)) {
            data.experience = positions.map(p => ({
                title: p.title || p.role || '',
                company: p.companyName || p.company || '',
                duration: p.dateRange || p.duration || '',
                description: p.description || ''
            }));
        }
    }
    
    // Check for education
    if (json.education || json.schools) {
        const education = json.education || json.schools;
        if (Array.isArray(education)) {
            data.education = education.map(e => ({
                school: e.schoolName || e.school || '',
                degree: e.degree || e.fieldOfStudy || '',
                year: e.dateRange || e.year || ''
            }));
        }
    }
    
    // Check for skills
    if (json.skills || json.skillAssessments) {
        const skills = json.skills || json.skillAssessments;
        if (Array.isArray(skills)) {
            data.skills = skills.map(s => s.skill || s.name || s);
        }
    }
    
    return data;
}

// Open Manual Import (placeholder)
function openManualImport() {
    closeLinkedInImport();
    toggleEditMode();
    notify('Edit mode enabled. Click on any field to edit.', 'info');
}

// Drag and drop for upload zone
document.addEventListener('DOMContentLoaded', () => {
    const uploadZone = document.getElementById('linkedinUploadZone');
    if (uploadZone) {
        uploadZone.addEventListener('click', () => {
            document.getElementById('linkedinJsonInput').click();
        });
        
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--linkedin-blue)';
            uploadZone.style.background = 'rgba(0, 119, 181, 0.1)';
        });
        
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.style.borderColor = '';
            uploadZone.style.background = '';
        });
        
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = '';
            uploadZone.style.background = '';
            
            const file = e.dataTransfer.files[0];
            if (file && file.name.endsWith('.json')) {
                const input = document.getElementById('linkedinJsonInput');
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(file);
                input.files = dataTransfer.files;
                handleLinkedInJsonUpload({ target: input });
            } else {
                notify('Please drop a JSON file', 'error');
            }
        });
    }
});

// ---- Initialize ----
document.addEventListener('DOMContentLoaded', () => {
    if (!document.querySelector('.cv-container')) return;
    renderVersions();
    updateWordCount();
    initVersionHistory();
    
    // Add keyboard shortcuts for formatting
    document.addEventListener('keydown', (e) => {
        if (isEditMode) {
            if ((e.ctrlKey || e.metaKey) && e.key === 'b') { e.preventDefault(); formatText('bold'); }
            if ((e.ctrlKey || e.metaKey) && e.key === 'i') { e.preventDefault(); formatText('italic'); }
            if ((e.ctrlKey || e.metaKey) && e.key === 'u') { e.preventDefault(); formatText('underline'); }
        }
    });
    
    // AI Assistant keyboard shortcut
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'j') {
            e.preventDefault();
            const aiAssistant = document.getElementById('aiAssistant');
            if (aiAssistant.classList.contains('active')) {
                closeAIAssistant();
            } else {
                openAIAssistant();
            }
        }
    });
    
    // Version History keyboard shortcut
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'h') {
            e.preventDefault();
            const versionHistory = document.getElementById('versionHistory');
            if (versionHistory.classList.contains('active')) {
                closeVersionHistory();
            } else {
                openVersionHistory();
            }
        }
    });
    
    // LinkedIn Import keyboard shortcut
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
            e.preventDefault();
            const linkedinModal = document.getElementById('linkedinModal');
            if (linkedinModal.classList.contains('active')) {
                closeLinkedInImport();
            } else {
                openLinkedInImport();
            }
        }
    });
    
    // Progress Dashboard keyboard shortcut
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
            e.preventDefault();
            const progressDashboard = document.getElementById('progressDashboard');
            if (progressDashboard.classList.contains('active')) {
                closeProgressDashboard();
            } else {
                openProgressDashboard();
            }
        }
    });
});

// ============================================
// PROGRESS DASHBOARD - Gamification
// ============================================

let gamificationData = {
    xp: 0,
    level: 1,
    streak: 0,
    lastVisit: null,
    achievements: [],
    saves: 0,
    exports: 0,
    totalTime: 0,
    sessionStart: Date.now()
};

const XP_PER_LEVEL = 100;
const ACHIEVEMENTS = [
    { id: 'first_save', name: 'First Step', desc: 'Save your CV for the first time', icon: 'fa-save', xp: 10 },
    { id: 'profile_complete', name: 'Profile Pro', desc: 'Complete all contact fields', icon: 'fa-user-check', xp: 25 },
    { id: 'summary_written', name: 'Storyteller', desc: 'Write a professional summary', icon: 'fa-align-left', xp: 20 },
    { id: 'experience_added', name: 'Experienced', desc: 'Add 3+ work experiences', icon: 'fa-briefcase', xp: 30 },
    { id: 'education_added', name: 'Scholar', desc: 'Add education details', icon: 'fa-graduation-cap', xp: 20 },
    { id: 'skills_master', name: 'Skill Master', desc: 'Add 10+ skills', icon: 'fa-star', xp: 25 },
    { id: 'word_500', name: 'Wordsmith', desc: 'Write 500+ words', icon: 'fa-feather', xp: 15 },
    { id: 'word_1000', name: 'Author', desc: 'Write 1000+ words', icon: 'fa-book', xp: 30 },
    { id: 'export_pdf', name: 'PDF Ready', desc: 'Export your CV as PDF', icon: 'fa-file-pdf', xp: 20 },
    { id: 'night_owl', name: 'Night Owl', desc: 'Edit after 10 PM', icon: 'fa-moon', xp: 10 },
    { id: 'early_bird', name: 'Early Bird', desc: 'Edit before 7 AM', icon: 'fa-sun', xp: 10 },
    { id: 'streak_3', name: 'On Fire', desc: '3-day editing streak', icon: 'fa-fire', xp: 25 },
    { id: 'streak_7', name: 'Dedicated', desc: '7-day editing streak', icon: 'fa-calendar-check', xp: 50 },
    { id: 'template_used', name: 'Stylish', desc: 'Apply a template', icon: 'fa-palette', xp: 15 },
    { id: 'import_data', name: 'Data Importer', desc: 'Import from LinkedIn', icon: 'fa-file-import', xp: 20 },
    { id: 'ats_score', name: 'ATS Ready', desc: 'Check ATS score', icon: 'fa-shield-halved', xp: 15 }
];

// Initialize Progress Dashboard
function initProgressDashboard() {
    const saved = localStorage.getItem('gamificationData');
    if (saved) {
        gamificationData = { ...gamificationData, ...JSON.parse(saved) };
    }
    
    updateStreak();
    gamificationData.sessionStart = Date.now();
    saveGamificationData();
}

// Save gamification data
function saveGamificationData() {
    localStorage.setItem('gamificationData', JSON.stringify(gamificationData));
}

// Add XP
function addXP(amount, reason) {
    gamificationData.xp += amount;
    
    // Check level up
    const newLevel = Math.floor(gamificationData.xp / XP_PER_LEVEL) + 1;
    if (newLevel > gamificationData.level) {
        gamificationData.level = newLevel;
        showLevelUp(newLevel);
    }
    
    saveGamificationData();
    if (document.getElementById('progressDashboard').classList.contains('active')) {
        updateProgressDisplay();
    }
}

// Show level up animation
function showLevelUp(level) {
    const popup = document.createElement('div');
    popup.className = 'achievement-unlocked';
    popup.innerHTML = `
        <div class="achievement-icon">
            <i class="fas fa-arrow-up"></i>
        </div>
        <h3>Level Up!</h3>
        <p>You reached Level ${level}</p>
    `;
    document.body.appendChild(popup);
    
    setTimeout(() => {
        popup.style.animation = 'achievementPop 0.5s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards';
        setTimeout(() => popup.remove(), 500);
    }, 2000);
}

// Unlock achievement
function unlockAchievement(achievementId) {
    if (gamificationData.achievements.includes(achievementId)) return;
    
    const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
    if (!achievement) return;
    
    gamificationData.achievements.push(achievementId);
    addXP(achievement.xp, achievement.name);
    
    // Show achievement popup
    showAchievementUnlocked(achievement);
    saveGamificationData();
}

// Show achievement unlocked
function showAchievementUnlocked(achievement) {
    const popup = document.createElement('div');
    popup.className = 'achievement-unlocked';
    popup.innerHTML = `
        <div class="achievement-icon">
            <i class="fas ${achievement.icon}"></i>
        </div>
        <h3>Achievement Unlocked!</h3>
        <p>${achievement.name}</p>
        <span style="color: #f59e0b; font-weight: 600;">+${achievement.xp} XP</span>
    `;
    document.body.appendChild(popup);
    
    setTimeout(() => {
        popup.style.animation = 'achievementPop 0.5s cubic-bezier(0.16, 1, 0.3, 1) reverse forwards';
        setTimeout(() => popup.remove(), 500);
    }, 2500);
}

// Update streak
function updateStreak() {
    const today = new Date().toDateString();
    const lastVisit = gamificationData.lastVisit;
    
    if (!lastVisit) {
        gamificationData.streak = 1;
    } else if (lastVisit === today) {
        // Same day, no change
    } else {
        const lastDate = new Date(lastVisit);
        const todayDate = new Date(today);
        const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            gamificationData.streak++;
        } else if (diffDays > 1) {
            gamificationData.streak = 1;
        }
    }
    
    gamificationData.lastVisit = today;
    saveGamificationData();
    
    // Check streak achievements
    if (gamificationData.streak >= 3) unlockAchievement('streak_3');
    if (gamificationData.streak >= 7) unlockAchievement('streak_7');
}

// Calculate CV score
function calculateCVScore() {
    const scores = {
        contact: 0,
        summary: 0,
        experience: 0,
        education: 0,
        skills: 0
    };
    
    // Contact score
    const contactFields = ['contact-email', 'contact-phone', 'contact-location', 'contact-website'];
    let contactFilled = 0;
    contactFields.forEach(field => {
        const el = document.querySelector(`[data-id="${field}"]`);
        if (el && el.textContent && !el.textContent.includes('example')) contactFilled++;
    });
    scores.contact = Math.round((contactFilled / contactFields.length) * 100);
    
    // Summary score
    const summaryEl = document.querySelector('[data-id="cv-summary"]');
    if (summaryEl && summaryEl.textContent.length > 50) {
        scores.summary = Math.min(100, Math.round((summaryEl.textContent.length / 200) * 100));
    }
    
    // Experience score
    const expItems = document.querySelectorAll('#experienceTimeline .timeline-item');
    scores.experience = Math.min(100, expItems.length * 33);
    
    // Education score
    const eduItems = document.querySelectorAll('#educationTimeline .timeline-item');
    scores.education = Math.min(100, eduItems.length * 50);
    
    // Skills score
    const skillItems = document.querySelectorAll('.skill-item');
    scores.skills = Math.min(100, skillItems.length * 10);
    
    // Overall
    const overall = Math.round((scores.contact + scores.summary + scores.experience + scores.education + scores.skills) / 5);
    
    return { scores, overall };
}

// Check achievements
function checkAchievements() {
    // Profile complete
    const contactFields = ['contact-email', 'contact-phone', 'contact-location'];
    const allFilled = contactFields.every(field => {
        const el = document.querySelector(`[data-id="${field}"]`);
        return el && el.textContent && !el.textContent.includes('example');
    });
    if (allFilled) unlockAchievement('profile_complete');
    
    // Summary written
    const summaryEl = document.querySelector('[data-id="cv-summary"]');
    if (summaryEl && summaryEl.textContent.length > 50) unlockAchievement('summary_written');
    
    // Experience added
    const expItems = document.querySelectorAll('#experienceTimeline .timeline-item');
    if (expItems.length >= 3) unlockAchievement('experience_added');
    
    // Education added
    const eduItems = document.querySelectorAll('#educationTimeline .timeline-item');
    if (eduItems.length >= 1) unlockAchievement('education_added');
    
    // Skills master
    const skillItems = document.querySelectorAll('.skill-item');
    if (skillItems.length >= 10) unlockAchievement('skills_master');
    
    // Word count
    const wordCount = parseInt(document.getElementById('wordCount')?.textContent || '0');
    if (wordCount >= 500) unlockAchievement('word_500');
    if (wordCount >= 1000) unlockAchievement('word_1000');
    
    // Time-based
    const hour = new Date().getHours();
    if (hour >= 22 || hour < 5) unlockAchievement('night_owl');
    if (hour >= 5 && hour < 7) unlockAchievement('early_bird');
}

// Open Progress Dashboard
function openProgressDashboard() {
    document.getElementById('progressDashboard').classList.add('active');
    document.getElementById('progressOverlay').classList.add('active');
    updateProgressDisplay();
    checkAchievements();
}

// Close Progress Dashboard
function closeProgressDashboard() {
    document.getElementById('progressDashboard').classList.remove('active');
    document.getElementById('progressOverlay').classList.remove('active');
}

// Update progress display
function updateProgressDisplay() {
    const { scores, overall } = calculateCVScore();
    
    // Update level and XP
    document.getElementById('levelNumber').textContent = gamificationData.level;
    document.getElementById('currentLevel').textContent = gamificationData.level;
    document.getElementById('progressXP').textContent = `${gamificationData.xp} XP earned`;
    
    const xpInLevel = gamificationData.xp % XP_PER_LEVEL;
    const xpPercent = (xpInLevel / XP_PER_LEVEL) * 100;
    document.getElementById('xpFill').style.width = `${xpPercent}%`;
    document.getElementById('xpProgress').textContent = `${xpInLevel} / ${XP_PER_LEVEL} XP`;
    document.getElementById('xpRemaining').textContent = `${XP_PER_LEVEL - xpInLevel} XP to Level ${gamificationData.level + 1}`;
    
    // Update score circle
    document.getElementById('overallScore').textContent = overall;
    const circumference = 2 * Math.PI * 54;
    const offset = circumference - (overall / 100) * circumference;
    document.getElementById('scoreFill').style.strokeDashoffset = offset;
    
    // Update score breakdown
    document.getElementById('contactScore').textContent = `${scores.contact}%`;
    document.getElementById('summaryScore').textContent = `${scores.summary}%`;
    document.getElementById('experienceScore').textContent = `${scores.experience}%`;
    document.getElementById('educationScore').textContent = `${scores.education}%`;
    document.getElementById('skillsScore').textContent = `${scores.skills}%`;
    
    // Update section bars
    const sections = [
        { name: 'Contact Info', icon: 'fa-address-card', score: scores.contact },
        { name: 'Professional Summary', icon: 'fa-align-left', score: scores.summary },
        { name: 'Work Experience', icon: 'fa-briefcase', score: scores.experience },
        { name: 'Education', icon: 'fa-graduation-cap', score: scores.education },
        { name: 'Skills', icon: 'fa-star', score: scores.skills }
    ];
    
    document.getElementById('sectionBars').innerHTML = sections.map(s => `
        <div class="section-bar-item">
            <div class="section-bar-icon">
                <i class="fas ${s.icon}"></i>
            </div>
            <div class="section-bar-info">
                <div class="section-bar-header">
                    <span class="section-bar-name">${s.name}</span>
                    <span class="section-bar-percent">${s.score}%</span>
                </div>
                <div class="section-bar-track">
                    <div class="section-bar-fill" style="width: ${s.score}%"></div>
                </div>
            </div>
        </div>
    `).join('');
    
    // Update achievements
    document.getElementById('achievementsGrid').innerHTML = ACHIEVEMENTS.map(a => {
        const unlocked = gamificationData.achievements.includes(a.id);
        return `
            <div class="achievement-item ${unlocked ? 'unlocked' : 'locked'}" title="${a.desc}">
                <div class="achievement-icon">
                    <i class="fas ${a.icon}"></i>
                </div>
                <span class="achievement-name">${a.name}</span>
                <span class="achievement-desc">${a.xp} XP</span>
            </div>
        `;
    }).join('');
    
    // Update streak
    document.getElementById('streakCount').textContent = gamificationData.streak;
    const streakCalendar = document.getElementById('streakCalendar');
    streakCalendar.innerHTML = '';
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = date.toDateString();
        const isActive = dateStr <= (gamificationData.lastVisit || '');
        const isToday = i === 0;
        streakCalendar.innerHTML += `<div class="streak-day ${isActive ? 'active' : ''} ${isToday ? 'today' : ''}"></div>`;
    }
    
    // Update stats
    const timeSpent = Math.round((Date.now() - gamificationData.sessionStart) / 60000);
    document.getElementById('totalTime').textContent = timeSpent > 60 ? `${Math.round(timeSpent / 60)}h` : `${timeSpent}m`;
    document.getElementById('totalSaves').textContent = gamificationData.saves;
    document.getElementById('totalWords').textContent = document.getElementById('wordCount')?.textContent || '0';
    document.getElementById('totalExports').textContent = gamificationData.exports;
    
    // Update tips
    const tips = [];
    if (scores.contact < 100) tips.push('Complete your contact information for better visibility');
    if (scores.summary < 50) tips.push('Add a compelling professional summary');
    if (scores.experience < 66) tips.push('Add more work experience entries');
    if (scores.education < 100) tips.push('Don\'t forget to add your education');
    if (scores.skills < 50) tips.push('List more relevant skills');
    if (tips.length === 0) tips.push('Great job! Your CV is looking excellent!');
    
    document.getElementById('tipsList').innerHTML = tips.slice(0, 3).map((tip, i) => `
        <div class="tip-item">
            <div class="tip-icon">${i + 1}</div>
            <div class="tip-text">${tip}</div>
        </div>
    `).join('');
}

// Track save
function trackSave() {
    gamificationData.saves++;
    saveGamificationData();
    unlockAchievement('first_save');
}

// Track export
function trackExport() {
    gamificationData.exports++;
    saveGamificationData();
    unlockAchievement('export_pdf');
}

// ============================================
// RESPONSIVE PREVIEW
// ============================================

let currentDevice = 'mobile';
let currentZoom = 100;
let isPortrait = true;
let isDarkPreview = false;

const deviceSizes = {
    mobile: { width: 375, height: 667, label: 'Mobile' },
    tablet: { width: 768, height: 576, label: 'Tablet' },
    laptop: { width: 1024, height: 768, label: 'Laptop' },
    desktop: { width: 1440, height: 900, label: 'Desktop' },
    ultrawide: { width: 2560, height: 1080, label: 'Ultra-wide' }
};

// Open Responsive Preview
function openResponsivePreview() {
    document.getElementById('responsivePreview').classList.add('active');
    document.getElementById('responsiveOverlay').classList.add('active');
    loadPreview();
}

// Close Responsive Preview
function closeResponsivePreview() {
    document.getElementById('responsivePreview').classList.remove('active');
    document.getElementById('responsiveOverlay').classList.remove('active');
}

// Load CV Preview
function loadPreview() {
    const container = document.getElementById('previewContainer');
    const cvContainer = document.getElementById('cvContainer');
    
    // Clone CV
    const clone = cvContainer.cloneNode(true);
    
    // Remove edit-mode elements
    clone.querySelectorAll('.delete-btn, .drag-handle, .section-toggle, .cv-add-btn').forEach(el => el.remove());
    clone.querySelectorAll('[contenteditable]').forEach(el => {
        el.removeAttribute('contenteditable');
        el.removeAttribute('data-id');
    });
    
    // Clear and append
    container.innerHTML = '';
    container.appendChild(clone);
    
    // Apply current device
    switchDevice(currentDevice);
}

// Switch Device
function switchDevice(device) {
    currentDevice = device;
    
    // Update tabs
    document.querySelectorAll('.device-tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.device === device) tab.classList.add('active');
    });
    
    // Update frame
    const frame = document.getElementById('deviceFrame');
    frame.className = `device-frame ${device} ${isPortrait ? 'portrait' : 'landscape'}`;
    
    // Update info
    const size = deviceSizes[device];
    document.getElementById('currentDevice').textContent = `${size.label} (${size.width}px)`;
    
    // Apply zoom
    applyZoom();
}

// Adjust Zoom
function adjustZoom(delta) {
    currentZoom = Math.max(25, Math.min(200, currentZoom + delta));
    applyZoom();
}

// Reset Zoom
function resetZoom() {
    const frame = document.getElementById('deviceFrame');
    const body = document.querySelector('.responsive-body');
    
    const bodyWidth = body.clientWidth - 64;
    const bodyHeight = body.clientHeight - 64;
    const device = deviceSizes[currentDevice];
    
    const scaleX = bodyWidth / device.width;
    const scaleY = bodyHeight / device.height;
    const scale = Math.min(scaleX, scaleY, 1);
    
    currentZoom = Math.round(scale * 100);
    applyZoom();
}

// Apply Zoom
function applyZoom() {
    const container = document.getElementById('previewContainer');
    const scale = currentZoom / 100;
    container.style.transform = `scale(${scale})`;
    document.getElementById('zoomLevel').textContent = `${currentZoom}%`;
}

// Toggle Orientation
function toggleOrientation() {
    isPortrait = !isPortrait;
    const frame = document.getElementById('deviceFrame');
    frame.classList.toggle('portrait', isPortrait);
    frame.classList.toggle('landscape', !isPortrait);
}

// Toggle Dark Mode Preview
function toggleDarkMode() {
    isDarkPreview = !isDarkPreview;
    const screen = document.getElementById('deviceScreen');
    screen.classList.toggle('dark-preview', isDarkPreview);
}

// Export from Preview
function exportFromPreview() {
    closeResponsivePreview();
    exportPDF();
}

// ============================================
// EXPANDABLE FAB MENU
// ============================================

let fabMenuOpen = false;

// Toggle FAB Menu
function toggleFabMenu() {
    fabMenuOpen = !fabMenuOpen;
    const fabMenu = document.getElementById('fabMenu');
    const fabMain = document.querySelector('.fab-main');
    
    fabMenu.classList.toggle('active', fabMenuOpen);
    fabMain.classList.toggle('active', fabMenuOpen);
}

// Close FAB Menu when clicking outside
document.addEventListener('click', (e) => {
    const fabContainer = document.getElementById('fabContainer');
    if (fabContainer && !fabContainer.contains(e.target) && fabMenuOpen) {
        toggleFabMenu();
    }
});

// Close FAB Menu when pressing Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fabMenuOpen) {
        toggleFabMenu();
    }
});

// FAB Tooltip - fixed position, doesn't scroll with button
document.addEventListener('DOMContentLoaded', () => {
    const fabMain = document.querySelector('.fab-main');
    const tooltip = document.getElementById('fabTooltip');
    if (!fabMain || !tooltip) return;

    fabMain.addEventListener('mouseenter', () => {
        const rect = fabMain.getBoundingClientRect();
        tooltip.style.left = (rect.right + 12) + 'px';
        tooltip.style.top = (rect.top + rect.height / 2 - 16) + 'px';
        tooltip.classList.add('visible');
    });

    fabMain.addEventListener('mouseleave', () => {
        tooltip.classList.remove('visible');
    });
});

// ============================================
// PHOTO EDITOR
// ============================================

let photoEditorState = {
    originalImage: null,
    rotation: 0,
    flipH: false,
    flipV: false,
    zoom: 100,
    brightness: 100,
    contrast: 100,
    saturation: 100,
    filter: 'none',
    cropShape: 'circle'
};

// Open Photo Editor
function openPhotoEditor() {
    document.getElementById('photoOverlay').classList.add('active');
    document.getElementById('photoEditorModal').classList.add('active');
    
    const hasPhoto = localStorage.getItem('cvPhoto');
    if (hasPhoto) {
        document.getElementById('photoRemoveBtn').style.display = 'flex';
    }
}

// Close Photo Editor
function closePhotoEditor() {
    document.getElementById('photoOverlay').classList.remove('active');
    document.getElementById('photoEditorModal').classList.remove('active');
    resetPhotoEditor();
}

// Reset Photo Editor State
function resetPhotoEditor() {
    photoEditorState = {
        originalImage: null,
        rotation: 0,
        flipH: false,
        flipV: false,
        zoom: 100,
        brightness: 100,
        contrast: 100,
        saturation: 100,
        filter: 'none',
        cropShape: 'circle'
    };
    
    document.getElementById('photoUploadArea').style.display = 'flex';
    document.getElementById('photoEditorControls').style.display = 'none';
    document.getElementById('photoEditorFooter').style.display = 'none';
    document.getElementById('photoFileInput').value = '';
    
    // Reset sliders
    const zoomSlider = document.getElementById('photoZoom');
    const brightnessSlider = document.getElementById('photoBrightness');
    const contrastSlider = document.getElementById('photoContrast');
    const saturationSlider = document.getElementById('photoSaturation');
    
    if (zoomSlider) { zoomSlider.value = 100; document.getElementById('photoZoomValue').textContent = '100%'; }
    if (brightnessSlider) { brightnessSlider.value = 100; document.getElementById('photoBrightnessValue').textContent = '100%'; }
    if (contrastSlider) { contrastSlider.value = 100; document.getElementById('photoContrastValue').textContent = '100%'; }
    if (saturationSlider) { saturationSlider.value = 100; document.getElementById('photoSaturationValue').textContent = '100%'; }
    
    // Reset filter buttons
    document.querySelectorAll('.photo-filter-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('.photo-filter-btn')?.classList.add('active');
    
    // Reset shape buttons
    document.querySelectorAll('#cropCircle, #cropSquare, #cropRounded').forEach(btn => btn.classList.remove('active'));
    document.getElementById('cropCircle')?.classList.add('active');
}

// Initialize Photo Upload Zone
function initPhotoUpload() {
    const dropZone = document.getElementById('photoDropZone');
    const fileInput = document.getElementById('photoFileInput');
    
    if (!dropZone || !fileInput) return;
    
    dropZone.addEventListener('click', () => fileInput.click());
    
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handlePhotoFile(file);
        }
    });
    
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) handlePhotoFile(file);
    });
    
    loadSavedPhoto();
}

// Handle Photo File
function handlePhotoFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
            photoEditorState.originalImage = img;
            showPhotoEditor();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// Show Photo Editor Controls
function showPhotoEditor() {
    document.getElementById('photoUploadArea').style.display = 'none';
    document.getElementById('photoEditorControls').style.display = 'flex';
    document.getElementById('photoEditorFooter').style.display = 'flex';
    updatePhotoPreview();
}

// Update Photo Preview
function updatePhotoPreview() {
    const img = document.getElementById('photoPreviewImg');
    const wrapper = document.getElementById('photoPreviewWrapper');
    const state = photoEditorState;
    
    if (!img || !state.originalImage) return;
    
    img.src = state.originalImage.src;
    
    // Apply transforms
    let transform = `rotate(${state.rotation}deg)`;
    if (state.flipH) transform += ' scaleX(-1)';
    if (state.flipV) transform += ' scaleY(-1)';
    transform += ` scale(${state.zoom / 100})`;
    
    img.style.transform = transform;
    
    // Apply filters
    let filter = `brightness(${state.brightness}%) contrast(${state.contrast}%) saturate(${state.saturation}%)`;
    
    switch (state.filter) {
        case 'grayscale': filter += ' grayscale(100%)'; break;
        case 'sepia': filter += ' sepia(80%)'; break;
        case 'warm': filter += ' sepia(30%) saturate(140%)'; break;
        case 'cool': filter += ' hue-rotate(15deg) saturate(120%)'; break;
    }
    
    img.style.filter = filter;
    
    // Apply crop shape
    wrapper.className = 'photo-preview-wrapper';
    if (state.cropShape === 'square') wrapper.classList.add('shape-square');
    if (state.cropShape === 'rounded') wrapper.classList.add('shape-rounded');
}

// Rotate Photo
function rotatePhoto(degrees) {
    photoEditorState.rotation = (photoEditorState.rotation + degrees) % 360;
    updatePhotoPreview();
}

// Flip Photo
function flipPhoto(direction) {
    if (direction === 'h') photoEditorState.flipH = !photoEditorState.flipH;
    if (direction === 'v') photoEditorState.flipV = !photoEditorState.flipV;
    updatePhotoPreview();
}

// Set Crop Shape
function setCropShape(shape) {
    photoEditorState.cropShape = shape;
    document.querySelectorAll('#cropCircle, #cropSquare, #cropRounded').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`crop${shape.charAt(0).toUpperCase() + shape.slice(1)}`)?.classList.add('active');
    updatePhotoPreview();
}

// Adjust Photo Zoom
function adjustPhotoZoom(value) {
    photoEditorState.zoom = parseInt(value);
    document.getElementById('photoZoomValue').textContent = `${value}%`;
    updatePhotoPreview();
}

// Adjust Photo Filters
function adjustPhotoFilter() {
    photoEditorState.brightness = parseInt(document.getElementById('photoBrightness').value);
    photoEditorState.contrast = parseInt(document.getElementById('photoContrast').value);
    photoEditorState.saturation = parseInt(document.getElementById('photoSaturation').value);
    
    document.getElementById('photoBrightnessValue').textContent = `${photoEditorState.brightness}%`;
    document.getElementById('photoContrastValue').textContent = `${photoEditorState.contrast}%`;
    document.getElementById('photoSaturationValue').textContent = `${photoEditorState.saturation}%`;
    
    updatePhotoPreview();
}

// Apply Photo Filter Preset
function applyPhotoFilter(filter) {
    photoEditorState.filter = filter;
    document.querySelectorAll('.photo-filter-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    updatePhotoPreview();
}

// Apply Photo to CV
function applyPhoto() {
    const img = document.getElementById('photoPreviewImg');
    if (!img) return;
    
    // Create canvas to render the final image
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const size = 500;
    canvas.width = size;
    canvas.height = size;
    
    // Apply transforms to canvas
    ctx.translate(size / 2, size / 2);
    ctx.rotate((photoEditorState.rotation * Math.PI) / 180);
    ctx.scale(photoEditorState.flipH ? -1 : 1, photoEditorState.flipV ? -1 : 1);
    ctx.filter = `brightness(${photoEditorState.brightness}%) contrast(${photoEditorState.contrast}%) saturate(${photoEditorState.saturation}%)`;
    
    if (photoEditorState.filter === 'grayscale') ctx.filter += ' grayscale(100%)';
    if (photoEditorState.filter === 'sepia') ctx.filter += ' sepia(80%)';
    if (photoEditorState.filter === 'warm') ctx.filter += ' sepia(30%) saturate(140%)';
    if (photoEditorState.filter === 'cool') ctx.filter += ' hue-rotate(15deg) saturate(120%)';
    
    const scale = photoEditorState.zoom / 100;
    const imgSize = size * scale;
    ctx.drawImage(photoEditorState.originalImage, -imgSize / 2, -imgSize / 2, imgSize, imgSize);
    
    // Get base64 data
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    
    // Save to localStorage
    localStorage.setItem('cvPhoto', dataUrl);
    localStorage.setItem('cvPhotoShape', photoEditorState.cropShape);
    
    // Apply to CV
    applyPhotoToCV(dataUrl, photoEditorState.cropShape);
    
    closePhotoEditor();
    notify('Photo applied successfully', 'success');
    if (typeof addXP === 'function') addXP(5, 'Photo uploaded');
}

// Apply Photo to CV Element
function applyPhotoToCV(dataUrl, shape) {
    const profileImage = document.getElementById('profileImage');
    if (!profileImage) return;
    
    profileImage.style.backgroundImage = `url(${dataUrl})`;
    profileImage.style.backgroundSize = 'cover';
    profileImage.style.backgroundPosition = 'center';
    profileImage.innerHTML = '';
    
    // Apply shape
    profileImage.classList.remove('shape-circle', 'shape-square', 'shape-rounded');
    if (shape === 'square') profileImage.style.borderRadius = '8px';
    else if (shape === 'rounded') profileImage.style.borderRadius = '16px';
    else profileImage.style.borderRadius = '50%';

    const deleteBtn = document.getElementById('profileImageDelete');
    if (deleteBtn) deleteBtn.style.display = 'flex';
}

// Quick Remove Photo (from hover button)
function quickRemovePhoto() {
    localStorage.removeItem('cvPhoto');
    localStorage.removeItem('cvPhotoShape');
    
    const profileImage = document.getElementById('profileImage');
    if (profileImage) {
        profileImage.style.backgroundImage = '';
        profileImage.style.borderRadius = '';
        profileImage.innerHTML = '<i class="fas fa-camera"></i>';
    }

    const deleteBtn = document.getElementById('profileImageDelete');
    if (deleteBtn) deleteBtn.style.display = 'none';

    notify('Photo removed', 'info');
}

// Load Saved Photo
function loadSavedPhoto() {
    const savedPhoto = localStorage.getItem('cvPhoto');
    const savedShape = localStorage.getItem('cvPhotoShape') || 'circle';
    
    if (savedPhoto) {
        applyPhotoToCV(savedPhoto, savedShape);
    }
}

// Remove Photo
function removePhoto() {
    localStorage.removeItem('cvPhoto');
    localStorage.removeItem('cvPhotoShape');
    
    const profileImage = document.getElementById('profileImage');
    if (profileImage) {
        profileImage.style.backgroundImage = '';
        profileImage.style.borderRadius = '';
        profileImage.innerHTML = '<i class="fas fa-camera"></i>';
    }

    const deleteBtn = document.getElementById('profileImageDelete');
    if (deleteBtn) deleteBtn.style.display = 'none';
    
    closePhotoEditor();
    notify('Photo removed', 'info');
}

// Close Photo Editor when pressing Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const photoModal = document.getElementById('photoEditorModal');
        if (photoModal && photoModal.classList.contains('active')) {
            closePhotoEditor();
        }
    }
});

// Add SVG gradient for score circle
document.addEventListener('DOMContentLoaded', () => {
    const svg = document.querySelector('.score-circle svg');
    if (svg) {
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        defs.innerHTML = `
            <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#f59e0b"/>
                <stop offset="50%" stop-color="#f97316"/>
                <stop offset="100%" stop-color="#ef4444"/>
            </linearGradient>
        `;
        svg.insertBefore(defs, svg.firstChild);
    }
    
    initProgressDashboard();
    
    // Responsive Preview keyboard shortcut
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
            e.preventDefault();
            const responsivePreview = document.getElementById('responsivePreview');
            if (responsivePreview.classList.contains('active')) {
                closeResponsivePreview();
            } else {
                openResponsivePreview();
            }
        }
    });
});

// ============================================
// COVER LETTER BUILDER
// ============================================

let coverLetterContent = '';

function openCoverLetter() {
    closeAllModals();
    document.querySelectorAll('.nav-item[data-panel]').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.nav-item[data-tool]').forEach(n => n.classList.remove('active'));
    document.querySelector('[data-tool="coverLetter"]')?.classList.add('active');
    document.getElementById('coverLetterOverlay').classList.add('active');
    document.getElementById('coverLetterModal').classList.add('active');
}

function closeCoverLetter() {
    document.querySelectorAll('.nav-item[data-tool]').forEach(n => n.classList.remove('active'));
    document.getElementById('coverLetterOverlay').classList.remove('active');
    document.getElementById('coverLetterModal').classList.remove('active');
}

function generateCoverLetter() {
    const recipient = document.getElementById('clRecipientName').value.trim() || 'Hiring Manager';
    const company = document.getElementById('clCompanyName').value.trim() || 'your company';
    const jobTitle = document.getElementById('clJobTitle').value.trim() || 'the open position';
    const tone = document.querySelector('.cl-tone-btn.active')?.dataset.tone || 'professional';
    const template = document.querySelector('.cl-template-btn.active')?.dataset.template || 'professional';

    const cv = document.querySelector('.cv-container');
    const name = cv.querySelector('.cv-name')?.textContent.trim() || 'Your Name';
    const title = cv.querySelector('.cv-title')?.textContent.trim() || '';
    const summary = cv.querySelector('.cv-summary')?.textContent.trim() || '';
    const email = document.querySelector('[data-id="contact-email"]')?.textContent.trim() || '';
    const phone = document.querySelector('[data-id="contact-phone"]')?.textContent.trim() || '';

    const skills = [];
    cv.querySelectorAll('.skill-item .skill-name, .skill-tag').forEach(s => {
        const t = s.textContent.trim();
        if (t) skills.push(t);
    });

    const experiences = [];
    cv.querySelectorAll('#experienceTimeline .timeline-item').forEach(item => {
        const h3 = item.querySelector('h3')?.textContent.trim();
        const sub = item.querySelector('.timeline-subtitle')?.textContent.trim();
        if (h3) experiences.push({ title: h3, company: sub || '' });
    });

    let letter = '';

    if (template === 'modern') {
        letter = generateModernTemplate(name, email, phone, recipient, company, jobTitle, title, summary, skills, experiences, tone);
    } else if (template === 'creative') {
        letter = generateCreativeTemplate(name, email, phone, recipient, company, jobTitle, title, summary, skills, experiences, tone);
    } else if (template === 'executive') {
        letter = generateExecutiveTemplate(name, email, phone, recipient, company, jobTitle, title, summary, skills, experiences, tone);
    } else {
        letter = generateProfessionalTemplate(name, email, phone, recipient, company, jobTitle, title, summary, skills, experiences, tone);
    }

    coverLetterContent = letter;

    const preview = document.getElementById('clPreview');
    preview.textContent = letter;
}

function generateProfessionalTemplate(name, email, phone, recipient, company, jobTitle, title, summary, skills, experiences, tone) {
    let letter = '';
    letter += `${name}\n`;
    if (email) letter += `${email}`;
    if (phone) letter += ` | ${phone}`;
    letter += '\n\n';
    letter += `Dear ${recipient},\n\n`;

    if (tone === 'enthusiastic') {
        letter += `I am thrilled to apply for the ${jobTitle} position at ${company}. With my background in ${title || 'this field'}, I am confident that my skills and passion make me an excellent fit for your team.\n\n`;
    } else if (tone === 'confident') {
        letter += `I am writing to express my strong interest in the ${jobTitle} role at ${company}. My experience as a ${title || 'professional'} has prepared me to make an immediate and meaningful contribution to your organization.\n\n`;
    } else if (tone === 'concise') {
        letter += `I am interested in the ${jobTitle} position at ${company}. My qualifications align well with your requirements.\n\n`;
    } else {
        letter += `I am writing to apply for the ${jobTitle} position at ${company}. I believe my skills and experience align well with the requirements of this role.\n\n`;
    }

    if (summary) {
        letter += `${summary}\n\n`;
    }

    if (experiences.length > 0) {
        if (tone === 'enthusiastic') {
            letter += `Throughout my career, I have had the privilege of working in roles that have sharpened my abilities. `;
        } else {
            letter += `In my previous roles, I have developed strong capabilities that are directly relevant to this position. `;
        }
        const expList = experiences.slice(0, 3).map(e => `${e.title}${e.company ? ' at ' + e.company : ''}`).join(', ');
        letter += `Most notably, I have served as ${expList}. These experiences have equipped me with the skills necessary to excel in this role.\n\n`;
    }

    if (skills.length > 0) {
        const topSkills = skills.slice(0, 6).join(', ');
        letter += `My key competencies include ${topSkills}, which I am eager to bring to ${company}.\n\n`;
    }

    if (tone === 'enthusiastic') {
        letter += `I would be absolutely delighted to discuss how my enthusiasm and qualifications can benefit ${company}. I am available at your convenience for an interview and look forward to the opportunity to contribute to your team's success.\n\n`;
    } else if (tone === 'confident') {
        letter += `I am confident that my proven track record and skills make me a strong candidate for this position. I welcome the opportunity to discuss how I can contribute to ${company}'s goals.\n\n`;
    } else if (tone === 'concise') {
        letter += `I would welcome the opportunity to discuss this position further. Thank you for your consideration.\n\n`;
    } else {
        letter += `I would welcome the opportunity to discuss how my skills and experience can contribute to ${company}'s success. Thank you for considering my application.\n\n`;
    }

    letter += `Sincerely,\n${name}`;
    return letter;
}

function generateModernTemplate(name, email, phone, recipient, company, jobTitle, title, summary, skills, experiences, tone) {
    let letter = '';
    letter += `${name}\n`;
    if (email) letter += `${email}`;
    if (phone) letter += ` | ${phone}`;
    letter += '\n\n';

    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    letter += `${today}\n\n`;

    letter += `Dear ${recipient},\n\n`;

    if (tone === 'enthusiastic') {
        letter += `I'm excited to bring my expertise in ${title || 'this field'} to the ${jobTitle} role at ${company}. Here's what I bring to the table:\n\n`;
    } else if (tone === 'confident') {
        letter += `My track record as a ${title || 'professional'} positions me to deliver real results as your next ${jobTitle}. Here's a snapshot of what I offer:\n\n`;
    } else if (tone === 'concise') {
        letter += `I'm writing to express my interest in the ${jobTitle} position at ${company}.\n\n`;
    } else {
        letter += `I'm reaching out regarding the ${jobTitle} position at ${company}. I believe my background makes me a strong candidate.\n\n`;
    }

    if (summary) {
        letter += `ABOUT ME:\n${summary}\n\n`;
    }

    if (experiences.length > 0) {
        letter += `KEY EXPERIENCE:\n`;
        experiences.slice(0, 3).forEach(e => {
            letter += `  • ${e.title}`;
            if (e.company) letter += ` — ${company}`;
            letter += '\n';
        });
        letter += '\n';
    }

    if (skills.length > 0) {
        letter += `CORE SKILLS:\n`;
        const chunks = [];
        for (let i = 0; i < skills.length; i += 3) {
            chunks.push(skills.slice(i, i + 3).join(' | '));
        }
        chunks.forEach(c => { letter += `  • ${c}\n`; });
        letter += '\n';
    }

    if (tone === 'enthusiastic') {
        letter += `I'd love to discuss how my energy and skills can drive success at ${company}. Let's connect!\n\n`;
    } else if (tone === 'confident') {
        letter += `I'm ready to contribute from day one. I welcome the chance to discuss how I can add value to ${company}.\n\n`;
    } else if (tone === 'concise') {
        letter += `Thank you for your time. I look forward to hearing from you.\n\n`;
    } else {
        letter += `Thank you for considering my application. I look forward to the opportunity to speak with you.\n\n`;
    }

    letter += `Best regards,\n${name}`;
    return letter;
}

function generateCreativeTemplate(name, email, phone, recipient, company, jobTitle, title, summary, skills, experiences, tone) {
    let letter = '';
    letter += `${name}\n`;
    if (email) letter += `${email}`;
    if (phone) letter += ` | ${phone}`;
    letter += '\n\n';

    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    letter += `${today}\n\n`;

    letter += `Dear ${recipient},\n\n`;

    if (tone === 'enthusiastic') {
        letter += `Here's the short version: I love what ${company} does, and I want in. The ${jobTitle} role is exactly the kind of challenge I thrive on.\n\n`;
    } else if (tone === 'confident') {
        letter += `Let me be direct — I'm the ${jobTitle} ${company} needs. Here's why:\n\n`;
    } else if (tone === 'concise') {
        letter += `I'd love to be ${company}'s next ${jobTitle}. Here's why I'm a great fit:\n\n`;
    } else {
        letter += `Every great team needs the right people. I believe I could be a great addition to ${company} as your next ${jobTitle}.\n\n`;
    }

    if (summary) {
        letter += `THE STORY SO FAR:\n${summary}\n\n`;
    }

    if (experiences.length > 0) {
        letter += `WHAT I'VE DONE:\n`;
        experiences.slice(0, 3).forEach((e, i) => {
            letter += `  ${i + 1}. ${e.title}`;
            if (e.company) letter += ` @ ${e.company}`;
            letter += '\n';
        });
        letter += '\n';
    }

    if (skills.length > 0) {
        letter += `MY TOOLKIT:\n`;
        letter += `  → ${skills.slice(0, 8).join(' → ')}\n\n`;
    }

    if (tone === 'enthusiastic') {
        letter += `I'd be thrilled to chat about how I can bring my passion and skills to ${company}. Coffee or call — your pick!\n\n`;
    } else if (tone === 'confident') {
        letter += `I'm ready to make an impact at ${company}. Let's talk about how I can help achieve your goals.\n\n`;
    } else if (tone === 'concise') {
        letter += `Thanks for reading. I'd love to connect.\n\n`;
    } else {
        letter += `I'd love to share more about how I can contribute to ${company}'s mission. Let's start a conversation.\n\n`;
    }

    letter += `Cheers,\n${name}`;
    return letter;
}

function generateExecutiveTemplate(name, email, phone, recipient, company, jobTitle, title, summary, skills, experiences, tone) {
    let letter = '';
    letter += `${name}\n`;
    if (email) letter += `${email}`;
    if (phone) letter += ` | ${phone}`;
    letter += '\n\n';

    const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    letter += `${today}\n\n`;

    letter += `Dear ${recipient},\n\n`;

    if (tone === 'enthusiastic') {
        letter += `I am writing to express my keen interest in the ${jobTitle} position at ${company}. With extensive leadership experience in ${title || 'this domain'}, I am well-positioned to drive strategic initiatives and deliver measurable outcomes for your organization.\n\n`;
    } else if (tone === 'confident') {
        letter += `As a seasoned ${title || 'leader'} with a proven history of delivering transformative results, I am confident in my ability to lead ${company}'s efforts as ${jobTitle}. My strategic vision and operational expertise position me to make an immediate impact.\n\n`;
    } else if (tone === 'concise') {
        letter += `I am interested in the ${jobTitle} role at ${company}. My leadership background aligns with your strategic objectives.\n\n`;
    } else {
        letter += `I am writing to convey my interest in the ${jobTitle} position at ${company}. My extensive experience in ${title || 'leadership'} and strategic management positions me to contribute meaningfully to your organization's goals.\n\n`;
    }

    if (summary) {
        letter += `PROFESSIONAL PROFILE:\n${summary}\n\n`;
    }

    if (experiences.length > 0) {
        letter += `CAREER HIGHLIGHTS:\n`;
        experiences.slice(0, 3).forEach((e, i) => {
            letter += `  ${i + 1}. ${e.title}`;
            if (e.company) letter += ` — ${e.company}`;
            letter += '\n';
        });
        letter += '\n';
    }

    if (skills.length > 0) {
        letter += `AREAS OF EXPERTISE:\n`;
        const half = Math.ceil(skills.length / 2);
        letter += `  ${skills.slice(0, half).join(', ')}\n`;
        letter += `  ${skills.slice(half, half + 5).join(', ')}\n\n`;
    }

    if (tone === 'enthusiastic') {
        letter += `I welcome the opportunity to discuss how my leadership capabilities can advance ${company}'s strategic objectives. I am available at your earliest convenience.\n\n`;
    } else if (tone === 'confident') {
        letter += `I am prepared to assume this role and deliver the results ${company} requires. I welcome the opportunity to discuss my candidacy in greater detail.\n\n`;
    } else if (tone === 'concise') {
        letter += `Thank you for your consideration. I welcome the opportunity to discuss this role further.\n\n`;
    } else {
        letter += `I would welcome the opportunity to discuss how my leadership experience and strategic vision can contribute to ${company}'s continued growth and success.\n\n`;
    }

    letter += `Respectfully,\n${name}`;
    return letter;
}

function selectTemplate(template) {
    document.querySelectorAll('.cl-template-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.cl-template-btn[data-template="${template}"]`)?.classList.add('active');
}

function selectTone(tone) {
    document.querySelectorAll('.cl-tone-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.cl-tone-btn[data-tone="${tone}"]`)?.classList.add('active');
}

function copyCoverLetter() {
    if (!coverLetterContent) {
        notify('Generate a cover letter first', 'error');
        return;
    }
    navigator.clipboard.writeText(coverLetterContent).then(() => {
        notify('Cover letter copied to clipboard', 'success');
    }).catch(() => {
        notify('Failed to copy', 'error');
    });
}

function downloadCoverLetter() {
    if (!coverLetterContent) {
        notify('Generate a cover letter first', 'error');
        return;
    }
    const blob = new Blob([coverLetterContent], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cover-letter.txt';
    a.click();
    notify('Cover letter downloaded', 'success');
    if (typeof trackExport === 'function') trackExport();
}

// ============================================
// RESUME SCORING
// ============================================

function openResumeScore() {
    closeAllModals();
    document.querySelectorAll('.nav-item[data-panel]').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.nav-item[data-tool]').forEach(n => n.classList.remove('active'));
    document.querySelector('[data-tool="resumeScore"]')?.classList.add('active');
    document.getElementById('scoreOverlay').classList.add('active');
    document.getElementById('scoreModal').classList.add('active');
    runResumeScore();
}

function closeResumeScore() {
    document.querySelectorAll('.nav-item[data-tool]').forEach(n => n.classList.remove('active'));
    document.getElementById('scoreOverlay').classList.remove('active');
    document.getElementById('scoreModal').classList.remove('active');
}

function runResumeScore() {
    const cv = document.querySelector('.cv-container');
    const scores = {};
    const tips = [];

    // 1. Contact Completeness (0-100)
    const contactFields = [
        { el: '[data-id="contact-email"]', label: 'Email', bad: ['example', 'email@'] },
        { el: '[data-id="contact-phone"]', label: 'Phone', bad: ['123', '000', 'xxx'] },
        { el: '[data-id="contact-location"]', label: 'Location', bad: ['city', 'location'] },
        { el: '[data-id="contact-website"]', label: 'Website', bad: [] }
    ];
    let contactScore = 0;
    contactFields.forEach(f => {
        const el = cv.querySelector(f.el);
        const val = el?.textContent.trim() || '';
        const isBad = f.bad.some(b => val.toLowerCase().includes(b));
        if (val && !isBad) contactScore += 25;
        else if (!val) tips.push({ type: 'error', text: `Add your ${f.label} — recruiters need a way to reach you` });
        else tips.push({ type: 'warn', text: `Update your ${f.label} — looks like placeholder text` });
    });
    scores.contact = contactScore;

    // 2. Summary Quality (0-100)
    const summaryEl = cv.querySelector('[data-id="cv-summary"]');
    const summaryText = summaryEl?.textContent.trim() || '';
    let summaryScore = 0;
    if (summaryText.length > 200) summaryScore = 100;
    else if (summaryText.length > 100) summaryScore = 75;
    else if (summaryText.length > 50) summaryScore = 50;
    else if (summaryText.length > 10) summaryScore = 25;
    else summaryScore = 0;
    if (summaryText.length < 100) tips.push({ type: 'warn', text: 'Expand your summary to 2-3 sentences highlighting key achievements' });
    if (summaryText.length === 0) tips.push({ type: 'error', text: 'Add a professional summary — it\'s the first thing recruiters read' });
    if (summaryText.length > 0 && summaryText.length < 50) tips.push({ type: 'warn', text: 'Your summary is too short — aim for 150+ characters' });
    scores.summary = summaryScore;

    // 3. Experience Depth (0-100)
    const expItems = cv.querySelectorAll('#experienceTimeline .timeline-item');
    let expScore = 0;
    if (expItems.length >= 4) expScore = 100;
    else if (expItems.length >= 3) expScore = 80;
    else if (expItems.length >= 2) expScore = 60;
    else if (expItems.length >= 1) expScore = 40;
    else expScore = 0;

    let hasDescriptions = 0;
    expItems.forEach(item => {
        const desc = item.querySelector('.timeline-content p, .timeline-desc p, ul li');
        if (desc && desc.textContent.trim().length > 20) hasDescriptions++;
    });
    if (expItems.length > 0) {
        const descRatio = hasDescriptions / expItems.length;
        expScore = Math.round(expScore * (0.5 + descRatio * 0.5));
    }
    if (expItems.length < 2) tips.push({ type: 'warn', text: 'Add at least 2 work experiences for a strong impression' });
    if (expItems.length > 0 && hasDescriptions < expItems.length) tips.push({ type: 'fix', text: 'Add detailed descriptions to all experience entries' });
    scores.experience = expScore;

    // 4. Education (0-100)
    const eduItems = cv.querySelectorAll('#educationTimeline .timeline-item');
    let eduScore = 0;
    if (eduItems.length >= 2) eduScore = 100;
    else if (eduItems.length >= 1) eduScore = 70;
    else eduScore = 0;
    if (eduItems.length === 0) tips.push({ type: 'warn', text: 'Add your education details — many employers check this' });
    scores.education = eduScore;

    // 5. Skills (0-100)
    const skillItems = cv.querySelectorAll('.skill-item, .skill-tag');
    let skillScore = 0;
    if (skillItems.length >= 12) skillScore = 100;
    else if (skillItems.length >= 8) skillScore = 80;
    else if (skillItems.length >= 5) skillScore = 60;
    else if (skillItems.length >= 3) skillScore = 40;
    else if (skillItems.length >= 1) skillScore = 20;
    else skillScore = 0;
    if (skillItems.length < 5) tips.push({ type: 'warn', text: 'Add more skills — aim for 8-12 relevant skills' });
    if (skillItems.length === 0) tips.push({ type: 'error', text: 'Add skills section — it helps pass ATS filters' });
    scores.skills = skillScore;

    // 6. Content Quality (0-100)
    const allText = cv.innerText || cv.textContent;
    const words = allText.trim().split(/\s+/).filter(w => w.length > 0);
    let contentScore = 0;
    if (words.length >= 500) contentScore = 100;
    else if (words.length >= 300) contentScore = 80;
    else if (words.length >= 200) contentScore = 60;
    else if (words.length >= 100) contentScore = 40;
    else contentScore = 20;
    if (words.length < 200) tips.push({ type: 'warn', text: `Only ${words.length} words — aim for 300-500 words for a complete CV` });
    scores.content = contentScore;

    // Calculate overall
    const weights = { contact: 20, summary: 15, experience: 25, education: 15, skills: 15, content: 10 };
    let overall = 0;
    Object.keys(weights).forEach(k => {
        overall += (scores[k] || 0) * (weights[k] / 100);
    });
    overall = Math.round(overall);

    // Get grade
    let grade, gradeColor, title, desc;
    if (overall >= 90) { grade = 'A+'; gradeColor = '#22c55e'; title = 'Outstanding!'; desc = 'Your CV is exceptionally strong. Ready to land interviews.'; }
    else if (overall >= 80) { grade = 'A'; gradeColor = '#22c55e'; title = 'Excellent!'; desc = 'Your CV is very strong. Minor improvements can make it perfect.'; }
    else if (overall >= 70) { grade = 'B+'; gradeColor = '#3b82f6'; title = 'Great Job!'; desc = 'Your CV is good. A few tweaks can boost it further.'; }
    else if (overall >= 60) { grade = 'B'; gradeColor = '#3b82f6'; title = 'Good Start'; desc = 'Solid foundation. Focus on the tips below to improve.'; }
    else if (overall >= 50) { grade = 'C+'; gradeColor = '#f59e0b'; title = 'Needs Work'; desc = 'Decent, but there\'s room for improvement.'; }
    else if (overall >= 40) { grade = 'C'; gradeColor = '#f59e0b'; title = 'Below Average'; desc = 'Your CV needs significant improvements.'; }
    else { grade = 'D'; gradeColor = '#ef4444'; title = 'Needs Attention'; desc = 'Your CV needs major improvements to be competitive.'; }

    // Add positive tip if score is high
    if (overall >= 70) {
        tips.unshift({ type: 'fix', text: 'Your CV is looking strong! Focus on fine-tuning details.' });
    }

    // Add word count tip
    if (words.length > 800) {
        tips.push({ type: 'warn', text: 'Your CV is quite long — consider trimming to keep it concise' });
    }

    // Update UI
    document.getElementById('resumeScoreNumber').textContent = overall;
    document.getElementById('resumeScoreGrade').textContent = grade;
    document.getElementById('resumeScoreGrade').style.color = gradeColor;
    document.getElementById('resumeScoreTitle').textContent = title;
    document.getElementById('resumeScoreDesc').textContent = desc;

    // Animate ring
    const circumference = 2 * Math.PI * 54;
    const offset = circumference - (overall / 100) * circumference;
    const ringFill = document.getElementById('scoreRingFill');
    ringFill.style.stroke = gradeColor;
    setTimeout(() => { ringFill.style.strokeDashoffset = offset; }, 100);

    // Update breakdown
    const categories = [
        { name: 'Contact', icon: 'fa-address-card', score: scores.contact },
        { name: 'Summary', icon: 'fa-align-left', score: scores.summary },
        { name: 'Experience', icon: 'fa-briefcase', score: scores.experience },
        { name: 'Education', icon: 'fa-graduation-cap', score: scores.education },
        { name: 'Skills', icon: 'fa-star', score: scores.skills },
        { name: 'Content', icon: 'fa-file-lines', score: scores.content }
    ];

    document.getElementById('scoreBreakdown').innerHTML = categories.map(c => {
        const color = c.score >= 70 ? '#22c55e' : c.score >= 40 ? '#f59e0b' : '#ef4444';
        return `
            <div class="score-category">
                <div class="score-category-header">
                    <span class="score-category-name"><i class="fas ${c.icon}"></i> ${c.name}</span>
                    <span class="score-category-value" style="color: ${color}">${c.score}%</span>
                </div>
                <div class="score-bar-track">
                    <div class="score-bar-fill" style="background: ${color};" data-width="${c.score}%"></div>
                </div>
            </div>
        `;
    }).join('');

    // Animate bars
    setTimeout(() => {
        document.querySelectorAll('.score-bar-fill').forEach(bar => {
            bar.style.width = bar.dataset.width;
        });
    }, 200);

    // Update tips
    document.getElementById('scoreTipsList').innerHTML = tips.slice(0, 6).map(t => `
        <div class="score-tip-item">
            <div class="score-tip-icon ${t.type}">
                <i class="fas ${t.type === 'fix' ? 'fa-check' : t.type === 'warn' ? 'fa-exclamation' : 'fa-xmark'}"></i>
            </div>
            <span>${t.text}</span>
        </div>
    `).join('');
}

// ============================================
// CUSTOM SECTIONS
// ============================================

const sectionPresets = {
    hobbies: { icon: 'fa-heart', title: 'Hobbies & Interests', content: '<p contenteditable="false" data-id="hobbies-content">Photography, Reading, Traveling, Gaming</p>' },
    languages: { icon: 'fa-language', title: 'Languages', content: '<div class="language-item"><span contenteditable="false" data-id="lang1-name">English</span> <span class="lang-level">Native</span></div><div class="language-item"><span contenteditable="false" data-id="lang2-name">Spanish</span> <span class="lang-level">Intermediate</span></div>' },
    volunteer: { icon: 'fa-hand-holding-heart', title: 'Volunteer Work', content: '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><div class="item-row"><div class="item-main"><h3 contenteditable="false" data-id="vol1-role">Volunteer</h3><p class="item-company" contenteditable="false" data-id="vol1-org">Organization Name</p></div><span class="item-date" contenteditable="false" data-id="vol1-date">2023 — Present</span></div><ul class="item-list"><li contenteditable="false" data-id="vol1-desc">Description of volunteer work</li></ul></div></div>' },
    awards: { icon: 'fa-award', title: 'Awards & Honors', content: '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><div class="item-row"><div class="item-main"><h3 contenteditable="false" data-id="award1-name">Award Name</h3><p class="item-company" contenteditable="false" data-id="award1-org">Organization</p></div><span class="item-date" contenteditable="false" data-id="award1-date">2023</span></div><ul class="item-list"><li contenteditable="false" data-id="award1-desc">Description of the award</li></ul></div></div>' },
    interests: { icon: 'fa-star', title: 'Interests', content: '<p contenteditable="false" data-id="interests-content">Technology, Music, Sports, Art</p>' },
    publications: { icon: 'fa-book', title: 'Publications', content: '<div class="timeline-item"><div class="timeline-dot"></div><div class="timeline-content"><div class="item-row"><div class="item-main"><h3 contenteditable="false" data-id="pub1-title">Publication Title</h3><p class="item-company" contenteditable="false" data-id="pub1-journal">Journal / Publisher</p></div><span class="item-date" contenteditable="false" data-id="pub1-date">2023</span></div><ul class="item-list"><li contenteditable="false" data-id="pub1-desc">Brief description</li></ul></div></div>' },
    custom: { icon: 'fa-pen', title: 'Custom Section', content: '<p contenteditable="false" data-id="custom-content">Add your content here...</p>' }
};

let customSections = JSON.parse(localStorage.getItem('customSections') || '[]');

function addCustomSection(type) {
    if (type === 'custom') {
        document.getElementById('customSectionForm').style.display = 'flex';
        document.getElementById('customSectionTitle').focus();
        return;
    }

    const preset = sectionPresets[type];
    if (!preset) return;

    const id = 'section-' + Date.now();
    const sectionData = { id, type, icon: preset.icon, title: preset.title };
    customSections.push(sectionData);
    saveCustomSections();

    renderCVSection(sectionData, preset.content);
    renderActiveSections();
    notify(`${preset.title} section added`, 'success');
}

function addCustomSectionFromInput() {
    const title = document.getElementById('customSectionTitle').value.trim();
    if (!title) {
        notify('Please enter a section title', 'error');
        return;
    }

    const id = 'section-' + Date.now();
    const sectionData = { id, type: 'custom', icon: 'fa-pen', title };
    customSections.push(sectionData);
    saveCustomSections();

    renderCVSection(sectionData, '<p contenteditable="false" data-id="' + id + '-content">Add your content here...</p>');
    renderActiveSections();
    hideCustomForm();
    notify(`${title} section added`, 'success');
}

function hideCustomForm() {
    document.getElementById('customSectionForm').style.display = 'none';
    document.getElementById('customSectionTitle').value = '';
}

function renderCVSection(sectionData, content) {
    const cvSections = document.getElementById('cvSections');
    const section = document.createElement('section');
    section.className = 'cv-section';
    section.setAttribute('data-section', sectionData.id);
    section.innerHTML = `
        <div class="cv-section-header">
            <span class="drag-handle" draggable="true"><i class="fas fa-grip-vertical"></i></span>
            <h2 contenteditable="false" data-id="${sectionData.id}-title">
                <i class="fas ${sectionData.icon}"></i> ${sectionData.title}
            </h2>
            <button class="section-toggle" onclick="toggleSection(this)"><i class="fas fa-chevron-up"></i></button>
        </div>
        <div class="cv-section-content">
            ${content}
            <button class="cv-add-btn" onclick="addCustomSectionItem('${sectionData.id}')">
                <i class="fas fa-plus"></i> Add Item
            </button>
        </div>
    `;
    cvSections.appendChild(section);

    if (isEditMode) {
        section.querySelectorAll('[contenteditable]').forEach(el => el.contentEditable = 'true');
        section.querySelectorAll('.delete-btn').forEach(btn => btn.style.display = 'flex');
    }

    initDragDrop();
}

function addCustomSectionItem(sectionId) {
    const section = document.querySelector(`[data-section="${sectionId}"]`);
    if (!section) return;

    const content = section.querySelector('.cv-section-content');
    const itemCount = content.querySelectorAll('.timeline-item').length + 1;

    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="timeline-content">
            <button class="delete-btn" onclick="deleteItem(this)"><i class="fas fa-trash-alt"></i></button>
            <div class="item-row">
                <div class="item-main">
                    <h3 contenteditable="false" data-id="${sectionId}-item${itemCount}-title">New Item</h3>
                    <p class="item-company" contenteditable="false" data-id="${sectionId}-item${itemCount}-subtitle">Subtitle</p>
                </div>
                <span class="item-date" contenteditable="false" data-id="${sectionId}-item${itemCount}-date">Date</span>
            </div>
            <ul class="item-list">
                <li contenteditable="false" data-id="${sectionId}-item${itemCount}-desc">Description</li>
            </ul>
        </div>
    `;

    const addBtn = content.querySelector('.cv-add-btn');
    content.insertBefore(item, addBtn);

    if (isEditMode) {
        item.querySelectorAll('[contenteditable]').forEach(el => el.contentEditable = 'true');
        item.querySelectorAll('.delete-btn').forEach(btn => btn.style.display = 'flex');
    }

    notify('Item added', 'success');
}

function removeCustomSection(id) {
    customSections = customSections.filter(s => s.id !== id);
    saveCustomSections();

    const section = document.querySelector(`[data-section="${id}"]`);
    if (section) section.remove();

    renderActiveSections();
    notify('Section removed', 'info');
}

function toggleCVSection(sectionName, visible) {
    const section = document.querySelector(`[data-section="${sectionName}"]`);
    if (section) {
        section.style.display = visible ? '' : 'none';
        notify(`Section ${visible ? 'shown' : 'hidden'}`, 'info');
    }
}

function saveCustomSections() {
    localStorage.setItem('customSections', JSON.stringify(customSections));
}

function renderActiveSections() {
    const list = document.getElementById('activeSectionsList');
    if (!list) return;

    if (customSections.length === 0) {
        list.innerHTML = '<div class="sections-empty"><i class="fas fa-inbox"></i><span>No custom sections added yet</span></div>';
        return;
    }

    list.innerHTML = customSections.map(s => `
        <div class="sections-active-item" data-section-id="${s.id}">
            <span class="drag-handle"><i class="fas fa-grip-vertical"></i></span>
            <div class="sections-active-item-info">
                <i class="fas ${s.icon}"></i>
                <span>${s.title}</span>
            </div>
            <button class="sections-active-item-remove" onclick="removeCustomSection('${s.id}')">
                <i class="fas fa-trash-alt"></i>
            </button>
        </div>
    `).join('');
}

// Load custom sections on init
document.addEventListener('DOMContentLoaded', () => {
    customSections.forEach(s => {
        // Check if section already exists in DOM (restored from cvSections localStorage)
        const existing = document.querySelector('[data-section="' + s.id + '"]');
        if (!existing) {
            const preset = sectionPresets[s.type];
            renderCVSection(s, preset ? preset.content : '<p contenteditable="false">Add content...</p>');
        }
    });
    renderActiveSections();
});

// ============================================
// KEYWORD OPTIMIZER
// ============================================

function openKeywordOptimizer() {
    closeAllModals();
    document.querySelectorAll('.nav-item[data-panel]').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.nav-item[data-tool]').forEach(n => n.classList.remove('active'));
    document.querySelector('[data-tool="keywords"]')?.classList.add('active');
    document.getElementById('keywordOverlay').classList.add('active');
    document.getElementById('keywordModal').classList.add('active');
}

function closeKeywordOptimizer() {
    document.querySelectorAll('.nav-item[data-tool]').forEach(n => n.classList.remove('active'));
    document.getElementById('keywordOverlay').classList.remove('active');
    document.getElementById('keywordModal').classList.remove('active');
}

function extractKeywords(text) {
    const stopWords = new Set([
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
        'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
        'could', 'should', 'may', 'might', 'shall', 'can', 'need', 'must',
        'we', 'you', 'they', 'it', 'its', 'our', 'your', 'their', 'this',
        'that', 'these', 'those', 'i', 'me', 'my', 'mine', 'us', 'he', 'she',
        'him', 'her', 'his', 'hers', 'them', 'what', 'which', 'who', 'whom',
        'where', 'when', 'why', 'how', 'all', 'each', 'every', 'both', 'few',
        'more', 'most', 'other', 'some', 'such', 'no', 'not', 'only', 'own',
        'same', 'so', 'than', 'too', 'very', 'just', 'because', 'if', 'then',
        'else', 'while', 'about', 'between', 'through', 'during', 'before',
        'after', 'above', 'below', 'up', 'down', 'out', 'off', 'over', 'under',
        'again', 'further', 'once', 'here', 'there', 'also', 'into', 'being',
        'still', 'even', 'new', 'now', 'get', 'make', 'like', 'well', 'use',
        'working', 'work', 'working', 'etc', 'eg', 'ie'
    ]);

    const words = text.toLowerCase()
        .replace(/[^a-z0-9\s\-\+\#\.]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 2 && !stopWords.has(w));

    const bigrams = [];
    const wordList = text.toLowerCase().split(/\s+/);
    for (let i = 0; i < wordList.length - 1; i++) {
        const bigram = wordList[i] + ' ' + wordList[i + 1];
        if (wordList[i].length > 2 && wordList[i + 1].length > 2) {
            bigrams.push(bigram);
        }
    }

    const keywordCount = {};
    words.forEach(w => { keywordCount[w] = (keywordCount[w] || 0) + 1; });
    bigrams.forEach(b => { keywordCount[b] = (keywordCount[b] || 0) + 1; });

    const sorted = Object.entries(keywordCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 30)
        .map(([word]) => word);

    return [...new Set(sorted)];
}

function analyzeKeywords() {
    const jobDesc = document.getElementById('jobDescriptionInput').value.trim();
    if (!jobDesc) {
        notify('Please paste a job description first', 'error');
        return;
    }

    const cv = document.querySelector('.cv-container');
    const cvText = cv.innerText.toLowerCase();

    const keywords = extractKeywords(jobDesc);

    const matched = [];
    const missing = [];

    keywords.forEach(kw => {
        if (cvText.includes(kw.toLowerCase())) {
            matched.push(kw);
        } else {
            missing.push(kw);
        }
    });

    const total = keywords.length;
    const matchCount = matched.length;
    const missingCount = missing.length;
    const percent = total > 0 ? Math.round((matchCount / total) * 100) : 0;

    document.getElementById('keywordResults').style.display = 'block';
    document.getElementById('keywordMatchPercent').textContent = percent + '%';
    document.getElementById('keywordMatchedCount').textContent = matchCount;
    document.getElementById('keywordMissingCount').textContent = missingCount;
    document.getElementById('keywordTotalCount').textContent = total;

    const circumference = 2 * Math.PI * 42;
    const offset = circumference - (percent / 100) * circumference;
    const ringFill = document.getElementById('keywordRingFill');

    let ringColor = '#ef4444';
    if (percent >= 70) ringColor = '#22c55e';
    else if (percent >= 40) ringColor = '#f59e0b';

    ringFill.style.stroke = ringColor;
    ringFill.style.strokeDashoffset = circumference;
    setTimeout(() => { ringFill.style.strokeDashoffset = offset; }, 100);

    document.getElementById('matchedKeywords').innerHTML = matched.length > 0
        ? matched.map(k => `<span class="keyword-tag matched"><i class="fas fa-check"></i> ${k}</span>`).join('')
        : '<span style="font-size: 0.8rem; color: var(--text-tertiary);">No matches found</span>';

    document.getElementById('missingKeywords').innerHTML = missing.length > 0
        ? missing.map(k => `<span class="keyword-tag missing"><i class="fas fa-plus"></i> ${k}</span>`).join('')
        : '<span style="font-size: 0.8rem; color: #22c55e;">All keywords matched!</span>';

    const suggestions = [];
    if (percent < 40) {
        suggestions.push('Your CV has low keyword match. Consider adding relevant skills and experience that match the job description.');
    }
    if (missing.length > 5) {
        suggestions.push('You are missing many keywords. Focus on adding a skills section with the missing technical terms.');
    }
    const techKeywords = missing.filter(k => k.match(/^(python|java|javascript|react|node|sql|aws|docker|kubernetes|html|css|api|git|linux|agile|scrum)/i));
    if (techKeywords.length > 0) {
        suggestions.push(`Technical skills missing: ${techKeywords.slice(0, 5).join(', ')}. Add these to your skills section.`);
    }
    const softKeywords = missing.filter(k => k.match(/^(leadership|communication|team|problem|management|project|collaboration|analytical)/i));
    if (softKeywords.length > 0) {
        suggestions.push(`Soft skills missing: ${softKeywords.slice(0, 3).join(', ')}. Weave these into your experience descriptions.`);
    }
    if (percent >= 70) {
        suggestions.push('Great match! Your CV is well-aligned with this job description.');
    }
    if (suggestions.length === 0) {
        suggestions.push('Try to naturally incorporate the missing keywords into your CV, especially in the experience and skills sections.');
    }

    document.getElementById('keywordSuggestions').innerHTML = suggestions.map(s =>
        `<div class="keyword-suggestion"><i class="fas fa-lightbulb"></i><span>${s}</span></div>`
    ).join('');

    notify(`Keyword analysis complete — ${percent}% match`, percent >= 70 ? 'success' : percent >= 40 ? 'info' : 'error');
}

// ============================================
// AUTHENTICATION ENFORCEMENT
// ============================================

// Function to disable CV Studio when user is not authenticated
function disableCVStudio() {
    const appWrapper = document.getElementById('appWrapper');
    if (!appWrapper) return;

    // Prevent any access to the app content
    appWrapper.style.pointerEvents = 'none';
    appWrapper.style.filter = 'grayscale(100%) opacity(0.3)';

    // Show warning message
    const warning = document.createElement('div');
    warning.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 40px;
        border-radius: 16px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        z-index: 99999;
        text-align: center;
        max-width: 400px;
        font-family: 'Inter', sans-serif;
    `;
    warning.innerHTML = `
        <div style="margin-bottom: 20px;">
            <i class="fas fa-lock" style="font-size: 48px; color: #ef4444;"></i>
        </div>
        <h2 style="margin: 0 0 10px; color: #09090b; font-size: 1.5rem; font-weight: 700;">Access Restricted</h2>
        <p style="margin: 0 0 24px; color: #71717a; font-size: 0.95rem;">Please log in or create an account to access CV Studio.</p>
        <button id="authAccessBtn" onclick="goToAuth()"
                style="background: linear-gradient(135deg, #6366f1, #4f46e5); color: white; border: none; padding: 12px 24px; border-radius: 8px; font-size: 0.95rem; font-weight: 600; cursor: pointer; width: 100%; transition: transform 0.2s ease;">
            Go to Login
        </button>
        <p style="margin: 20px 0 0; color: #a1a1aa; font-size: 0.8rem;">Don't have an account? <a href="#" onclick="goToSignup(); return false;" style="color: #6366f1; text-decoration: none; font-weight: 600;">Sign up</a></p>
    `;

    // Add click effect to button
    const btn = warning.querySelector('#authAccessBtn');
    btn.addEventListener('mouseenter', () => {
        btn.style.transform = 'translateY(-2px)';
        btn.style.boxShadow = '0 4px 12px rgba(99, 102, 241, 0.4)';
    });
    btn.addEventListener('mouseleave', () => {
        btn.style.transform = 'translateY(0)';
        btn.style.boxShadow = 'none';
    });

    // Replace the entire content of appWrapper with warning
    appWrapper.innerHTML = '';
    appWrapper.appendChild(warning);
}

// Function to navigate to auth page
function goToAuth() {
    document.getElementById('authPage').style.display = 'flex';
    document.getElementById('appWrapper').style.display = 'none';
    document.getElementById('authPage').style.pointerEvents = 'none';
    document.getElementById('authPage').style.filter = 'none';
    showLogin();
}

// Function to navigate to signup page
function goToSignup() {
    document.getElementById('authPage').style.display = 'flex';
    document.getElementById('appWrapper').style.display = 'none';
    document.getElementById('authPage').style.pointerEvents = 'none';
    document.getElementById('authPage').style.filter = 'none';
    showSignup();
}

// Add click protection to all app navigation
document.addEventListener('DOMContentLoaded', () => {
    // Disable all interactive elements on the app when not authenticated
    const appElements = document.getElementById('appWrapper')?.querySelectorAll('*');
    if (appElements) {
        appElements.forEach(el => {
            el.addEventListener('click', (e) => {
                const user = getCurrentUser();
                if (!user && el.id !== 'appWrapper') {
                    e.preventDefault();
                    e.stopPropagation();
                    showAuthError('authError', 'Please login to access CV Studio', 'error');
                    document.getElementById('authPage').style.display = 'flex';
                    document.getElementById('appWrapper').style.display = 'none';
                    disableCVStudio();
                }
            }, { capture: true });
        });
    }
});