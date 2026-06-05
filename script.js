document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const passwordToggle = document.getElementById('password-toggle');
    const toastContainer = document.getElementById('toast-container');

    const emailGroup = document.getElementById('group-email');
    const passwordGroup = document.getElementById('group-password');

    // Regex for basic email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    // Toggle password visibility
    if (passwordToggle) {
        passwordToggle.addEventListener('click', () => {
            const isPassword = passwordInput.getAttribute('type') === 'password';
            passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
            
            // Toggle Eye Icon
            const icon = passwordToggle.querySelector('i');
            if (isPassword) {
                icon.className = 'fa-regular fa-eye-slash';
            } else {
                icon.className = 'fa-regular fa-eye';
            }
        });
    }

    // Helper to clear error state
    function clearError(group) {
        group.classList.remove('error');
    }

    // Helper to set error state
    function setError(group, messageElementId, message) {
        group.classList.remove('success');
        group.classList.add('error');
        if (message) {
            document.getElementById(messageElementId).textContent = message;
        }
    }

    // Helper to set success state
    function setSuccess(group) {
        group.classList.remove('error');
        group.classList.add('success');
    }

    // Validate email field
    function validateEmail() {
        const emailVal = emailInput.value.trim();
        if (!emailVal) {
            setError(emailGroup, 'email-error', 'Email address is required');
            return false;
        } else if (!emailRegex.test(emailVal)) {
            setError(emailGroup, 'email-error', 'Please enter a valid email address');
            return false;
        } else {
            setSuccess(emailGroup);
            return true;
        }
    }

    // Validate password field
    function validatePassword() {
        const passwordVal = passwordInput.value;
        if (!passwordVal) {
            setError(passwordGroup, 'password-error', 'Password is required');
            return false;
        } else if (passwordVal.length < 8) {
            setError(passwordGroup, 'password-error', 'Password must be at least 8 characters');
            return false;
        } else {
            setSuccess(passwordGroup);
            return true;
        }
    }

    // Real-time validation listeners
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

    // Form submission
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const isEmailValid = validateEmail();
        const isPasswordValid = validatePassword();

        if (isEmailValid && isPasswordValid) {
            // Success State
            const rememberMe = document.getElementById('remember-me').checked;
            showToast('Success', 'Successfully signed in! Redirecting...', 'success');
            
            // Disable submit button to simulate loading state
            const btnSubmit = document.getElementById('btn-submit');
            const originalHTML = btnSubmit.innerHTML;
            btnSubmit.disabled = true;
            btnSubmit.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Connecting...</span>`;
            
            setTimeout(() => {
                btnSubmit.disabled = false;
                btnSubmit.innerHTML = originalHTML;
                
                // Clear inputs
                emailInput.value = '';
                passwordInput.value = '';
                emailGroup.classList.remove('success');
                passwordGroup.classList.remove('success');
                document.getElementById('remember-me').checked = false;
            }, 2000);
        } else {
            showToast('Authentication Failed', 'Please fix the errors in the form.', 'error');
        }
    });

    // Social Button Mock Handlers
    const googleBtn = document.getElementById('btn-google');
    const githubBtn = document.getElementById('btn-github');

    if (googleBtn) {
        googleBtn.addEventListener('click', () => {
            showToast('OAuth Redirect', 'Connecting to Google accounts...', 'success');
        });
    }

    if (githubBtn) {
        githubBtn.addEventListener('click', () => {
            showToast('OAuth Redirect', 'Connecting to GitHub authentication...', 'success');
        });
    }

    // Secondary navigation link mock handlers
    const forgotLink = document.querySelector('.forgot-link');
    const signupLink = document.querySelector('.signup-link');

    if (forgotLink) {
        forgotLink.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('Password Reset', 'A password reset link would be sent to your email.', 'success');
        });
    }

    if (signupLink) {
        signupLink.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('Sign Up Navigation', 'Redirecting to signup page...', 'success');
        });
    }

    // Dynamic Toast Notification Function
    function showToast(title, message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const iconClass = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-triangle-exclamation';
        
        toast.innerHTML = `
            <div class="toast-icon">
                <i class="${iconClass}"></i>
            </div>
            <div class="toast-content">
                <div class="toast-title">${title}</div>
                <div class="toast-msg">${message}</div>
            </div>
            <button class="toast-close" aria-label="Close message">
                <i class="fa-solid fa-xmark"></i>
            </button>
        `;
        
        // Append toast
        toastContainer.appendChild(toast);
        
        // Close button functionality
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            removeToast(toast);
        });
        
        // Auto remove toast after 4 seconds
        setTimeout(() => {
            removeToast(toast);
        }, 4000);
    }

    function removeToast(toast) {
        toast.style.transform = 'translateX(120%)';
        toast.style.opacity = '0';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }
});
