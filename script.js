document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const passwordToggle = document.getElementById('password-toggle');
    const toastContainer = document.getElementById('toast-container');

    const emailGroup = document.getElementById('group-email');
    const passwordGroup = document.getElementById('group-password');

    // ─── Credential Store (Prototype Auth) ───────────────────────────────────
    // Add / remove users here for prototyping.
    // In production this would be a real API call.
    const USERS = [
        { email: 'admin@apexportal.com',   password: 'Admin@1234',  name: 'Admin User'   },
        { email: 'demo@apexportal.com',    password: 'Demo@5678',   name: 'Demo Account' },
        { email: 'test@example.com',       password: 'Test@9999',   name: 'Test User'    },
    ];

    // Regex for basic email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    // ─── Password Toggle ──────────────────────────────────────────────────────
    if (passwordToggle) {
        passwordToggle.addEventListener('click', () => {
            const isPassword = passwordInput.getAttribute('type') === 'password';
            passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
            const icon = passwordToggle.querySelector('i');
            icon.className = isPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
        });
    }

    // ─── Field State Helpers ──────────────────────────────────────────────────
    function setError(group, messageElementId, message) {
        group.classList.remove('success');
        group.classList.add('error');
        if (message) document.getElementById(messageElementId).textContent = message;
    }

    function setSuccess(group) {
        group.classList.remove('error');
        group.classList.add('success');
    }

    function clearState(group) {
        group.classList.remove('error', 'success');
    }

    // ─── Field Validators ─────────────────────────────────────────────────────
    function validateEmail() {
        const val = emailInput.value.trim();
        if (!val) {
            setError(emailGroup, 'email-error', 'Email address is required');
            return false;
        }
        if (!emailRegex.test(val)) {
            setError(emailGroup, 'email-error', 'Please enter a valid email address');
            return false;
        }
        setSuccess(emailGroup);
        return true;
    }

    function validatePassword() {
        const val = passwordInput.value;
        if (!val) {
            setError(passwordGroup, 'password-error', 'Password is required');
            return false;
        }
        if (val.length < 8) {
            setError(passwordGroup, 'password-error', 'Password must be at least 8 characters');
            return false;
        }
        setSuccess(passwordGroup);
        return true;
    }

    // ─── Real-time Validation ─────────────────────────────────────────────────
    emailInput.addEventListener('input', () => {
        if (emailGroup.classList.contains('error') || emailGroup.classList.contains('success')) {
            validateEmail();
        }
    });
    emailInput.addEventListener('blur', validateEmail);

    passwordInput.addEventListener('input', () => {
        if (passwordGroup.classList.contains('error') || passwordGroup.classList.contains('success')) {
            validatePassword();
        }
    });
    passwordInput.addEventListener('blur', validatePassword);

    // ─── Authentication Logic ─────────────────────────────────────────────────
    /**
     * Simulates a server-side credential check.
     * Returns: { ok: true, user } | { ok: false, reason: 'email'|'password' }
     */
    function authenticate(email, password) {
        const user = USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (!user) return { ok: false, reason: 'email' };
        if (user.password !== password) return { ok: false, reason: 'password' };
        return { ok: true, user };
    }

    /** Persist a lightweight session so dashboard.html can read it. */
    function createSession(user, remember) {
        const session = {
            email: user.email,
            name: user.name,
            token: btoa(`${user.email}:${Date.now()}`), // mock JWT-like token
            expiresAt: Date.now() + (remember ? 7 * 24 * 60 * 60 * 1000 : 60 * 60 * 1000),
        };
        const storage = remember ? localStorage : sessionStorage;
        storage.setItem('apex_session', JSON.stringify(session));
    }

    // ─── Form Submit ──────────────────────────────────────────────────────────
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const isEmailValid   = validateEmail();
        const isPasswordValid = validatePassword();

        if (!isEmailValid || !isPasswordValid) {
            showToast('Validation Error', 'Please fix the highlighted fields and try again.', 'error');
            return;
        }

        const email    = emailInput.value.trim();
        const password = passwordInput.value;
        const remember = document.getElementById('remember-me').checked;

        // ── Loading state ──
        const btnSubmit   = document.getElementById('btn-submit');
        const originalHTML = btnSubmit.innerHTML;
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Verifying…</span>`;

        // Simulate a small network latency (300–600 ms) for realism
        setTimeout(() => {
            const result = authenticate(email, password);

            if (result.ok) {
                createSession(result.user, remember);
                showToast('Welcome back!', `Signed in as ${result.user.name}. Redirecting…`, 'success');

                // Redirect to dashboard after toast is visible
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 1400);

            } else if (result.reason === 'email') {
                btnSubmit.disabled = false;
                btnSubmit.innerHTML = originalHTML;
                setError(emailGroup, 'email-error', 'No account found with this email address');
                showToast('Login Failed', 'That email address is not registered.', 'error');

            } else {
                btnSubmit.disabled = false;
                btnSubmit.innerHTML = originalHTML;
                setError(passwordGroup, 'password-error', 'Incorrect password — please try again');
                showToast('Login Failed', 'The password you entered is incorrect.', 'error');
                // Shake the password field for extra feedback
                passwordGroup.classList.add('shake');
                passwordGroup.addEventListener('animationend', () => {
                    passwordGroup.classList.remove('shake');
                }, { once: true });
            }
        }, 400 + Math.random() * 200);
    });

    // ─── Social Button Handlers ───────────────────────────────────────────────
    const googleBtn = document.getElementById('btn-google');
    const githubBtn = document.getElementById('btn-github');

    if (googleBtn) {
        googleBtn.addEventListener('click', () => {
            showToast('OAuth Redirect', 'Connecting to Google accounts…', 'info');
        });
    }
    if (githubBtn) {
        githubBtn.addEventListener('click', () => {
            showToast('OAuth Redirect', 'Connecting to GitHub authentication…', 'info');
        });
    }

    // ─── Navigation Helpers ───────────────────────────────────────────────────
    const forgotLink = document.querySelector('.forgot-link');
    const signupLink = document.querySelector('.signup-link');

    if (forgotLink) {
        forgotLink.addEventListener('click', (e) => {
            e.preventDefault();
            const email = emailInput.value.trim();
            if (email && emailRegex.test(email)) {
                showToast('Password Reset', `Reset link sent to ${email}`, 'success');
            } else {
                showToast('Password Reset', 'Enter your email above, then click Forgot Password.', 'info');
                emailInput.focus();
            }
        });
    }

    if (signupLink) {
        signupLink.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('Sign Up', 'Redirecting to registration page…', 'info');
        });
    }

    // ─── Toast Notification ───────────────────────────────────────────────────
    function showToast(title, message, type = 'success') {
        const iconMap = {
            success: 'fa-solid fa-circle-check',
            error:   'fa-solid fa-triangle-exclamation',
            info:    'fa-solid fa-circle-info',
        };

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="toast-icon"><i class="${iconMap[type] || iconMap.info}"></i></div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-msg">${message}</div>
            </div>
            <button class="toast-close" aria-label="Close notification">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;

        toastContainer.appendChild(toast);

        toast.querySelector('.toast-close').addEventListener('click', () => removeToast(toast));
        setTimeout(() => removeToast(toast), 4500);
    }

    function removeToast(toast) {
        toast.style.transform = 'translateX(120%)';
        toast.style.opacity   = '0';
        setTimeout(() => toast.parentNode?.removeChild(toast), 350);
    }
});
