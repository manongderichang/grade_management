(function () {
    var activeResolver = null;
    var keyHandler = null;
    var formSeq = 0;

    function esc(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function toast(message, type) {
        var root = document.getElementById('toastRoot');
        if (!root) return;
        var tone = type || 'info';
        var iconName = tone === 'success' ? 'checkCircle' : (tone === 'error' ? 'alert' : 'info');
        var el = document.createElement('div');
        el.className = 'toast ' + tone;
        el.innerHTML = '<span class="toast-icon">' + icon(iconName, 18) + '</span><span>' + esc(message) + '</span>';
        root.appendChild(el);
        setTimeout(function () {
            el.classList.add('toast-out');
            setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 220);
        }, 3200);
    }

    function closeModal() {
        var root = document.getElementById('modalRoot');
        if (keyHandler) {
            document.removeEventListener('keydown', keyHandler);
            keyHandler = null;
        }
        if (root) {
            root.classList.remove('open');
            root.innerHTML = '';
        }
        document.body.classList.remove('modal-open');
        if (activeResolver) {
            var resolver = activeResolver;
            activeResolver = null;
            resolver(false);
        }
    }

    function dialog(options) {
        closeModal();
        var root = document.getElementById('modalRoot');
        if (!root) return null;
        var sizeClass = options.size ? ' ' + options.size : '';
        var html = '<div class="modal-backdrop" data-backdrop>' +
            '<div class="modal' + sizeClass + '" role="dialog" aria-modal="true" aria-label="' + esc(options.title) + '">' +
            '<div class="modal-head"><h3>' + esc(options.title) + '</h3>' +
            '<button type="button" class="icon-btn" data-close aria-label="关闭">' + icon('x') + '</button></div>' +
            '<div class="modal-body">' + options.body + '</div>' +
            (options.footer ? '<div class="modal-foot">' + options.footer + '</div>' : '') +
            '</div></div>';
        root.innerHTML = html;
        root.classList.add('open');
        document.body.classList.add('modal-open');

        var backdrop = root.querySelector('[data-backdrop]');
        backdrop.addEventListener('mousedown', function (event) {
            if (event.target === backdrop) closeModal();
        });
        root.querySelectorAll('[data-close]').forEach(function (button) {
            button.addEventListener('click', closeModal);
        });
        keyHandler = function (event) {
            if (event.key === 'Escape') closeModal();
        };
        document.addEventListener('keydown', keyHandler);

        var modal = root.querySelector('.modal');
        if (options.onMount) options.onMount(modal);
        setTimeout(function () {
            var target = modal.querySelector('[autofocus]') ||
                modal.querySelector('input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled])');
            if (target) target.focus();
        }, 30);
        return modal;
    }

    function setBusy(button, busy, busyText) {
        if (!button) return;
        if (busy) {
            if (!button.dataset.originalHtml) button.dataset.originalHtml = button.innerHTML;
            button.disabled = true;
            button.innerHTML = '<span class="btn-spinner"></span>' + esc(busyText || '处理中…');
        } else {
            button.disabled = false;
            if (button.dataset.originalHtml) {
                button.innerHTML = button.dataset.originalHtml;
                delete button.dataset.originalHtml;
            }
        }
    }

    function formModal(options) {
        var seq = ++formSeq;
        var formId = 'modal-form-' + seq;
        var buttonId = 'modal-submit-' + seq;
        var body = '<form id="' + formId + '" class="form-grid" novalidate autocomplete="off">' + options.fields + '</form>';
        var footer = '<button type="button" class="btn ghost" data-close>取消</button>' +
            '<button type="button" class="btn ' + (options.danger ? 'danger' : 'primary') + '" id="' + buttonId + '">' +
            esc(options.submitText || '保存') + '</button>';
        var modal = dialog({
            title: options.title,
            size: options.size,
            body: body,
            footer: footer,
            onMount: function (modalEl) {
                var form = modalEl.querySelector('#' + formId);
                var button = modalEl.querySelector('#' + buttonId);
                var busy = false;
                async function submit() {
                    if (busy) return;
                    if (!form.reportValidity()) return;
                    busy = true;
                    setBusy(button, true, options.busyText);
                    try {
                        await options.onSubmit(form, modalEl);
                        busy = false;
                        closeModal();
                    } catch (err) {
                        busy = false;
                        setBusy(button, false);
                        toast(err && err.message ? err.message : '操作失败，请稍后重试', 'error');
                    }
                }
                button.addEventListener('click', submit);
                form.addEventListener('submit', function (event) {
                    event.preventDefault();
                    submit();
                });
                if (options.onMount) options.onMount(modalEl, form);
            }
        });
        return modal;
    }

    function confirmDialog(options) {
        return new Promise(function (resolve) {
            var danger = !!options.danger;
            var body = '<div class="confirm-message">' +
                '<div class="confirm-icon' + (danger ? ' danger' : '') + '">' + icon('alert', 22) + '</div>' +
                '<div><p>' + esc(options.message || '确认执行该操作吗？') + '</p>' +
                (options.detail ? '<p class="confirm-detail">' + esc(options.detail) + '</p>' : '') +
                '</div></div>';
            var footer = '<button type="button" class="btn ghost" data-close>取消</button>' +
                '<button type="button" class="btn ' + (danger ? 'danger' : 'primary') + '" id="confirm-ok">' +
                esc(options.confirmText || '确认') + '</button>';
            dialog({
                title: options.title || '请确认',
                body: body,
                footer: footer,
                size: 'modal-sm',
                onMount: function (modalEl) {
                    activeResolver = resolve;
                    modalEl.querySelector('#confirm-ok').addEventListener('click', function () {
                        activeResolver = null;
                        closeModal();
                        resolve(true);
                    });
                }
            });
            if (!document.querySelector('.modal')) resolve(false);
        });
    }

    function badge(text, tone) {
        return '<span class="badge ' + (tone || 'gray') + '">' + esc(text) + '</span>';
    }

    function roleLabel(role) {
        return { ADMIN: '管理员', TEACHER: '教师', STUDENT: '学生' }[role] || role || '';
    }

    function userStatusBadge(status) {
        return Number(status) === 1 ? badge('启用', 'green') : badge('停用', 'gray');
    }

    function offeringStatusBadge(status) {
        var map = {
            PUBLISHED: ['已发布', 'green'],
            DRAFT: ['待发布', 'amber'],
            NOT_STARTED: ['未录入', 'blue'],
            EMPTY: ['暂无学生', 'gray']
        };
        var item = map[status] || [status || '未知', 'gray'];
        return badge(item[0], item[1]);
    }

    function scoreText(value, digits) {
        if (value === null || value === undefined || value === '') return '—';
        var n = Number(value);
        if (isNaN(n)) return '—';
        return n.toFixed(digits === undefined ? 1 : digits);
    }

    function creditText(value) {
        if (value === null || value === undefined || value === '') return '0';
        var n = Number(value);
        return isNaN(n) ? '0' : String(parseFloat(n.toFixed(1)));
    }

    function gradeTone(score) {
        if (score === null || score === undefined || score === '') return 'gray';
        var n = Number(score);
        if (isNaN(n)) return 'gray';
        if (n >= 90) return 'green';
        if (n >= 80) return 'blue';
        if (n >= 70) return 'teal';
        if (n >= 60) return 'amber';
        return 'red';
    }

    function letterTone(letter) {
        if (letter === 'A') return 'green';
        if (letter === 'B') return 'blue';
        if (letter === 'C') return 'teal';
        if (letter === 'D') return 'amber';
        if (letter === 'F') return 'red';
        return 'gray';
    }

    function fmtDate(value) {
        if (!value) return '—';
        var text = String(value).slice(0, 10);
        var parts = text.split('-');
        return parts.length === 3 ? parts[0] + '.' + parts[1] + '.' + parts[2] : text;
    }

    function fmtDateTime(value) {
        if (!value) return '—';
        return String(value).replace('T', ' ').slice(0, 16);
    }

    function loadingState(text) {
        return '<div class="loading-state"><span class="spinner"></span><span>' + esc(text || '正在加载…') + '</span></div>';
    }

    function emptyState(iconName, title, text, actionHtml) {
        return '<div class="empty-state">' +
            '<div class="empty-icon">' + icon(iconName || 'empty', 28) + '</div>' +
            '<h3>' + esc(title) + '</h3>' +
            '<p>' + esc(text || '') + '</p>' +
            (actionHtml ? '<div class="empty-action">' + actionHtml + '</div>' : '') +
            '</div>';
    }

    function debounce(fn, wait) {
        var timer = null;
        return function () {
            var args = arguments;
            var self = this;
            clearTimeout(timer);
            timer = setTimeout(function () { fn.apply(self, args); }, wait);
        };
    }

    function hydrateIcons(scope) {
        (scope || document).querySelectorAll('[data-icon]').forEach(function (el) {
            el.innerHTML = icon(el.getAttribute('data-icon'), Number(el.getAttribute('data-icon-size')) || 18);
        });
    }

    window.UI = {
        esc: esc,
        toast: toast,
        dialog: dialog,
        closeModal: closeModal,
        formModal: formModal,
        confirm: confirmDialog,
        setBusy: setBusy,
        badge: badge,
        roleLabel: roleLabel,
        userStatusBadge: userStatusBadge,
        offeringStatusBadge: offeringStatusBadge,
        scoreText: scoreText,
        creditText: creditText,
        gradeTone: gradeTone,
        letterTone: letterTone,
        fmtDate: fmtDate,
        fmtDateTime: fmtDateTime,
        loadingState: loadingState,
        emptyState: emptyState,
        debounce: debounce,
        hydrateIcons: hydrateIcons
    };
})();
