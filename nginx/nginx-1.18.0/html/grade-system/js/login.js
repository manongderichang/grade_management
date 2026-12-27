(function () {
    UI.hydrateIcons();

    var form = document.getElementById('loginForm');
    var usernameInput = document.getElementById('username');
    var passwordInput = document.getElementById('password');
    var loginButton = document.getElementById('loginBtn');
    var errorBox = document.getElementById('loginError');
    var errorText = document.getElementById('loginErrorText');
    var toggleButton = document.getElementById('togglePassword');
    var card = document.querySelector('.login-card');
    var busy = false;

    function showError(message) {
        errorText.textContent = message;
        errorBox.hidden = false;
        card.classList.remove('shake');
        void card.offsetWidth;
        card.classList.add('shake');
    }

    function clearError() {
        errorBox.hidden = true;
        errorText.textContent = '';
    }

    async function submitLogin() {
        if (busy) return;
        clearError();
        if (!usernameInput.value.trim()) {
            showError('请输入账号');
            usernameInput.focus();
            return;
        }
        if (!passwordInput.value) {
            showError('请输入密码');
            passwordInput.focus();
            return;
        }

        busy = true;
        UI.setBusy(loginButton, true, '登录中…');
        try {
            await API.post('/auth/login', {
                username: usernameInput.value.trim(),
                password: passwordInput.value
            });
            window.location.replace('index.html');
        } catch (err) {
            showError(err.message || '登录失败，请稍后重试');
            busy = false;
            UI.setBusy(loginButton, false);
        }
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        submitLogin();
    });

    [usernameInput, passwordInput].forEach(function (input) {
        input.addEventListener('input', clearError);
    });

    toggleButton.addEventListener('click', function () {
        var showing = passwordInput.type === 'text';
        passwordInput.type = showing ? 'password' : 'text';
        toggleButton.innerHTML = icon(showing ? 'eye' : 'eyeOff');
        toggleButton.setAttribute('aria-label', showing ? '显示密码' : '隐藏密码');
        passwordInput.focus();
    });

    document.querySelectorAll('.demo-account').forEach(function (button) {
        button.addEventListener('click', function () {
            usernameInput.value = button.getAttribute('data-username');
            passwordInput.value = '123456';
            clearError();
            submitLogin();
        });
    });

    // 已登录时直接进入系统；此处使用原生 fetch，避免 API 的 401 自动跳转造成页面刷新
    fetch('/api/auth/me', { credentials: 'same-origin' })
        .then(function (response) {
            if (!response.ok) return null;
            return response.json();
        })
        .then(function (payload) {
            if (payload && payload.code === 0 && payload.data && payload.data.role) {
                window.location.replace('index.html');
            }
        })
        .catch(function () {
            // 登录页不显示后端连接错误，提交时再提示
        });
})();
