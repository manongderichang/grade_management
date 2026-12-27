(function () {
    function buildQuery(params) {
        if (!params) return '';
        var query = new URLSearchParams();
        Object.keys(params).forEach(function (key) {
            var value = params[key];
            if (value !== undefined && value !== null && value !== '') {
                query.append(key, value);
            }
        });
        var text = query.toString();
        return text ? '?' + text : '';
    }

    async function request(method, url, body) {
        var options = {
            method: method,
            credentials: 'same-origin',
            headers: {}
        };
        if (body !== undefined) {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(body);
        }

        var response;
        try {
            response = await fetch('/api' + url, options);
        } catch (err) {
            throw new Error('无法连接服务器，请确认后端服务已启动');
        }

        var payload = null;
        try {
            payload = await response.json();
        } catch (err) {
            payload = null;
        }

        if (response.status === 401 && url !== '/auth/login') {
            window.location.replace('login.html');
            throw new Error('登录已失效，请重新登录');
        }

        if (!response.ok || (payload && payload.code !== 0)) {
            throw new Error((payload && payload.message) || ('请求失败（' + response.status + '）'));
        }
        return payload ? payload.data : null;
    }

    window.API = {
        get: function (url, params) {
            return request('GET', url + buildQuery(params));
        },
        post: function (url, body) {
            return request('POST', url, body === undefined ? {} : body);
        },
        put: function (url, body) {
            return request('PUT', url, body === undefined ? {} : body);
        },
        del: function (url) {
            return request('DELETE', url);
        }
    };
})();
