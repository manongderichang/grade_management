(function () {
    'use strict';

    var view;
    var state = {
        user: null,
        semesters: [],
        currentSemester: null,
        students: [],
        studentClasses: [],
        teachers: [],
        baseData: null,
        baseTab: 'majors',
        offeringDeps: null,
        offeringSemesters: [],
        offerSemesterList: []
    };
    var filters = {
        studentKeyword: '',
        studentClassId: '',
        teacherKeyword: '',
        offeringSemesterId: '',
        offeringKeyword: '',
        mySemesterId: ''
    };
    var menuByRole = {
        ADMIN: [
            { key: 'dashboard', label: '工作台', path: '#/dashboard', icon: 'dashboard' },
            { key: 'students', label: '学生管理', path: '#/students', icon: 'users' },
            { key: 'teachers', label: '教师管理', path: '#/teachers', icon: 'teacher' },
            { key: 'base', label: '基础数据', path: '#/base', icon: 'layers' },
            { key: 'offerings', label: '教学班与成绩', path: '#/offerings', icon: 'book' }
        ],
        TEACHER: [
            { key: 'dashboard', label: '工作台', path: '#/dashboard', icon: 'dashboard' },
            { key: 'offerings', label: '我的教学班', path: '#/offerings', icon: 'book' }
        ],
        STUDENT: [
            { key: 'my-grades', label: '我的成绩', path: '#/my-grades', icon: 'award' }
        ]
    };
    var baseTabs = [
        { key: 'majors', label: '专业', icon: 'layers' },
        { key: 'classes', label: '班级', icon: 'users' },
        { key: 'semesters', label: '学期', icon: 'calendar' },
        { key: 'courses', label: '课程', icon: 'book' }
    ];

    function $(id) {
        return document.getElementById(id);
    }

    function esc(value) {
        return UI.esc(value);
    }

    function icon(name, size) {
        return window.icon(name, size);
    }

    function closeSidebar() {
        document.body.classList.remove('sidebar-open');
    }

    function defaultRoute() {
        return state.user && state.user.role === 'STUDENT' ? '#/my-grades' : '#/dashboard';
    }

    function setPageMeta(eyebrow, title, subtitle) {
        $('pageEyebrow').textContent = eyebrow;
        $('pageTitle').textContent = title;
        $('pageSubtitle').textContent = subtitle || '';
        document.title = title + ' · 大学生成绩管理系统';
    }

    function setActiveNav(key) {
        document.querySelectorAll('#nav .nav-item').forEach(function (item) {
            item.classList.toggle('active', item.getAttribute('data-nav') === key);
        });
    }

    function findCurrentSemester() {
        for (var i = 0; i < state.semesters.length; i++) {
            if (Number(state.semesters[i].isCurrent) === 1) return state.semesters[i];
        }
        return null;
    }

    function updateSemesterPill() {
        var text = state.currentSemester ? state.currentSemester.semesterName : '未设置当前学期';
        $('semesterPillText').textContent = text;
    }

    function currentSemesterId() {
        return state.currentSemester ? state.currentSemester.id : '';
    }

    async function refreshSemesters() {
        try {
            state.semesters = await API.get('/semesters') || [];
            state.currentSemester = findCurrentSemester();
            updateSemesterPill();
        } catch (err) {
            // 顶部当前学期展示失败不影响当前页面主体
        }
    }

    function greet() {
        var hour = new Date().getHours();
        if (hour < 6) return '夜深了';
        if (hour < 12) return '上午好';
        if (hour < 14) return '中午好';
        if (hour < 18) return '下午好';
        return '晚上好';
    }

    function todayText() {
        try {
            return new Date().toLocaleDateString('zh-CN', {
                year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
            });
        } catch (err) {
            return '';
        }
    }

    /* ---------------- Form helpers ---------------- */

    function selectedAttr(value, selected) {
        return String(value) === String(selected) ? ' selected' : '';
    }

    function optionsFrom(items, valueKey, labelFn, selected, placeholder) {
        var html = '';
        if (placeholder !== undefined && placeholder !== null) {
            html += '<option value="">' + esc(placeholder) + '</option>';
        }
        (items || []).forEach(function (item) {
            var value = item[valueKey];
            var label = typeof labelFn === 'function' ? labelFn(item) : item[labelFn];
            html += '<option value="' + esc(value) + '"' + selectedAttr(value, selected) + '>' + esc(label) + '</option>';
        });
        return html;
    }

    function inputControl(name, value, attrs, type) {
        var text = value === null || value === undefined ? '' : value;
        return '<input type="' + (type || 'text') + '" name="' + esc(name) + '" value="' + esc(text) + '" ' + (attrs || '') + '>';
    }

    function selectControl(name, optionsHtml, attrs) {
        return '<select name="' + esc(name) + '" ' + (attrs || '') + '>' + optionsHtml + '</select>';
    }

    function formField(label, controlHtml, options) {
        options = options || {};
        return '<label class="field' + (options.full ? ' full' : '') + '">' +
            '<span class="field-label">' + esc(label) + (options.required ? '<span class="req">*</span>' : '') + '</span>' +
            controlHtml +
            (options.hint ? '<span class="hint">' + esc(options.hint) + '</span>' : '') +
            '</label>';
    }

    function formNote(text) {
        return '<div class="form-note full">' + icon('info', 15) + '<span>' + esc(text) + '</span></div>';
    }

    function readForm(form) {
        var result = {};
        new FormData(form).forEach(function (value, key) {
            if (typeof value === 'string') {
                value = value.trim();
                if (value === '') value = null;
            }
            result[key] = value;
        });
        return result;
    }

    function statusOptions(selected) {
        return '<option value="1"' + selectedAttr(1, selected === undefined ? 1 : selected) + '>启用</option>' +
            '<option value="0"' + selectedAttr(0, selected === undefined ? 1 : selected) + '>停用</option>';
    }

    function studentFormFields(student) {
        var classes = state.studentClasses || [];
        var classOptions = optionsFrom(classes, 'id', function (item) {
            return item.className + '（' + item.majorName + '）';
        }, student ? student.classId : '', '请选择班级');
        return '' +
            formField('学号', inputControl('studentNo', student ? student.studentNo : '', 'required maxlength="20" pattern="[A-Za-z0-9]{4,20}" placeholder="例如 2023010101" autofocus', 'text'), { required: true, hint: '学号同时作为登录账号' }) +
            formField('姓名', inputControl('realName', student ? student.realName : '', 'required maxlength="40" placeholder="请输入学生姓名"', 'text'), { required: true }) +
            formField('性别', selectControl('gender', optionsFrom([
                { value: '男', label: '男' }, { value: '女', label: '女' }
            ], 'value', 'label', student ? student.gender : '', '请选择性别'), 'required'), { required: true }) +
            formField('班级', selectControl('classId', classOptions, 'required'), { required: true }) +
            formField('手机号', inputControl('phone', student ? student.phone : '', 'maxlength="20" placeholder="选填"', 'text'), { hint: '选填，用于联系学生' }) +
            formField('账号状态', selectControl('status', statusOptions(student ? student.status : 1), 'required'), { required: true }) +
            formNote('新建学生时登录账号为学号，默认密码 123456。学生将自动加入当前学期本班级已开设的教学班。');
    }

    function teacherFormFields(teacher) {
        var titleOptions = optionsFrom([
            { value: '教授', label: '教授' },
            { value: '副教授', label: '副教授' },
            { value: '讲师', label: '讲师' },
            { value: '助教', label: '助教' }
        ], 'value', 'label', teacher && teacher.title && ['教授', '副教授', '讲师', '助教'].indexOf(teacher.title) === -1 ? '' : (teacher ? teacher.title : ''), '请选择职称');
        return '' +
            formField('工号', inputControl('teacherNo', teacher ? teacher.teacherNo : '', 'required maxlength="20" pattern="[A-Za-z0-9]{3,20}" placeholder="例如 T1001" autofocus', 'text'), { required: true, hint: '工号同时作为登录账号' }) +
            formField('姓名', inputControl('realName', teacher ? teacher.realName : '', 'required maxlength="40" placeholder="请输入教师姓名"', 'text'), { required: true }) +
            formField('职称', selectControl('title', teacher && teacher.title && ['教授', '副教授', '讲师', '助教'].indexOf(teacher.title) === -1 ? '<option value="' + esc(teacher.title) + '" selected>' + esc(teacher.title) + '</option>' + titleOptions : titleOptions, 'required'), { required: true }) +
            formField('所属学院', inputControl('collegeName', teacher ? teacher.collegeName : '计算机学院', 'required maxlength="50" placeholder="例如 计算机学院"', 'text'), { required: true }) +
            formField('手机号', inputControl('phone', teacher ? teacher.phone : '', 'maxlength="20" placeholder="选填"', 'text'), { hint: '选填' }) +
            formField('账号状态', selectControl('status', statusOptions(teacher ? teacher.status : 1), 'required'), { required: true }) +
            formNote('新建教师时登录账号为工号，默认密码 123456。教师登录后可查看并录入自己的教学班成绩。');
    }

    function openStudentModal(student) {
        UI.formModal({
            title: student ? '编辑学生' : '新增学生',
            size: 'modal-lg',
            fields: studentFormFields(student),
            submitText: student ? '保存修改' : '创建学生',
            onSubmit: async function (form) {
                var values = readForm(form);
                var payload = {
                    studentNo: values.studentNo,
                    realName: values.realName,
                    gender: values.gender,
                    classId: Number(values.classId),
                    phone: values.phone,
                    status: Number(values.status)
                };
                if (student) {
                    await API.put('/students/' + student.id, payload);
                    UI.toast('学生信息已更新', 'success');
                } else {
                    await API.post('/students', payload);
                    UI.toast('学生已创建，默认密码为 123456', 'success');
                }
                renderStudents();
            }
        });
    }

    function openTeacherModal(teacher) {
        UI.formModal({
            title: teacher ? '编辑教师' : '新增教师',
            size: 'modal-lg',
            fields: teacherFormFields(teacher),
            submitText: teacher ? '保存修改' : '创建教师',
            onSubmit: async function (form) {
                var values = readForm(form);
                var payload = {
                    teacherNo: values.teacherNo,
                    realName: values.realName,
                    title: values.title,
                    collegeName: values.collegeName,
                    phone: values.phone,
                    status: Number(values.status)
                };
                if (teacher) {
                    await API.put('/teachers/' + teacher.id, payload);
                    UI.toast('教师信息已更新', 'success');
                } else {
                    await API.post('/teachers', payload);
                    UI.toast('教师已创建，默认密码为 123456', 'success');
                }
                renderTeachers();
            }
        });
    }

    /* ---------------- Shell ---------------- */

    function bindShell() {
        $('menuToggle').addEventListener('click', function () {
            document.body.classList.toggle('sidebar-open');
        });
        $('sidebarMask').addEventListener('click', closeSidebar);
        $('nav').addEventListener('click', function (event) {
            if (event.target.closest('.nav-item')) closeSidebar();
        });
        $('logoutBtn').addEventListener('click', async function () {
            var ok = await UI.confirm({
                title: '退出登录',
                message: '确定要退出当前账号吗？',
                confirmText: '退出登录'
            });
            if (!ok) return;
            try {
                await API.post('/auth/logout');
            } catch (err) {
                // 即使请求失败，前端也回到登录页
            }
            window.location.replace('login.html');
        });
        window.addEventListener('hashchange', route);
        window.addEventListener('resize', function () {
            if (window.innerWidth > 960) closeSidebar();
        });
    }

    function renderNav() {
        var items = menuByRole[state.user.role] || [];
        $('nav').innerHTML = items.map(function (item) {
            return '<a class="nav-item" data-nav="' + item.key + '" href="' + item.path + '">' +
                '<span class="nav-icon">' + icon(item.icon) + '</span>' +
                '<span class="nav-text">' + esc(item.label) + '</span></a>';
        }).join('');
    }

    function fillUserShell() {
        var user = state.user;
        var name = user.realName || user.username || '用户';
        $('userAvatar').textContent = Array.from(name)[0] || '?';
        $('userName').textContent = name;
        var roleText = UI.roleLabel(user.role);
        if (user.role === 'STUDENT' && user.className) roleText += ' · ' + user.className;
        $('userRole').textContent = roleText;

        var sideLabel = document.querySelector('.side-nav-label');
        if (sideLabel) {
            sideLabel.textContent = user.role === 'STUDENT' ? '学生中心' : (user.role === 'TEACHER' ? '教师工作台' : '教务工作台');
        }
        var sideFoot = document.querySelector('.sidebar-foot');
        if (sideFoot) {
            if (user.role === 'STUDENT') {
                sideFoot.innerHTML = '<strong>成绩查询 · 仅看已发布</strong>未发布的草稿成绩不会显示，如有疑问请联系任课教师或教务管理员。';
            } else if (user.role === 'TEACHER') {
                sideFoot.innerHTML = '<strong>教学进度 · 成绩发布</strong>成绩发布前可反复修改草稿，发布后学生可查询。';
            }
        }
    }

    function showPageError(err, retry) {
        var message = err && err.message ? err.message : '页面加载失败，请稍后重试';
        view.innerHTML = '<div class="page-enter">' +
            '<div class="error-box">' +
            '<strong>加载失败</strong><br>' + esc(message) +
            '<div style="margin-top:14px"><button class="btn ghost" id="retryPageBtn">' + icon('refresh') + '重新加载</button></div>' +
            '</div></div>';
        var button = $('retryPageBtn');
        if (button) {
            button.addEventListener('click', function () {
                if (retry) retry();
            });
        }
    }

    function replaceRoute(hash) {
        if (location.hash !== hash) {
            history.replaceState(null, '', hash);
        }
        route();
    }

    function route() {
        if (!state.user) return;
        var hash = location.hash || defaultRoute();
        var path = hash.split('?')[0];
        var clean = path.replace(/^#\/?/, '');
        var parts = clean.split('/').filter(Boolean);
        var page = parts[0];
        var role = state.user.role;
        closeSidebar();

        if (!page) {
            replaceRoute(defaultRoute());
            return;
        }

        if (page === 'dashboard') {
            if (role === 'STUDENT') {
                replaceRoute(defaultRoute());
                return;
            }
            renderDashboard();
            return;
        }
        if (page === 'students') {
            if (role !== 'ADMIN') {
                replaceRoute(defaultRoute());
                return;
            }
            renderStudents();
            return;
        }
        if (page === 'teachers') {
            if (role !== 'ADMIN') {
                replaceRoute(defaultRoute());
                return;
            }
            renderTeachers();
            return;
        }
        if (page === 'base') {
            if (role !== 'ADMIN') {
                replaceRoute(defaultRoute());
                return;
            }
            renderBase();
            return;
        }
        if (page === 'offerings') {
            if (role === 'STUDENT') {
                replaceRoute(defaultRoute());
                return;
            }
            renderOfferings();
            return;
        }
        if (page === 'grades') {
            if (role === 'STUDENT') {
                replaceRoute(defaultRoute());
                return;
            }
            var offeringId = Number(parts[1]);
            if (!offeringId) {
                replaceRoute('#/offerings');
                return;
            }
            renderGradeEntry(offeringId);
            return;
        }
        if (page === 'my-grades') {
            if (role !== 'STUDENT') {
                replaceRoute(defaultRoute());
                return;
            }
            renderMyGrades();
            return;
        }
        replaceRoute(defaultRoute());
    }

    /* ---------------- Shared display helpers ---------------- */

    function statCard(iconName, tone, label, value, note) {
        return '<div class="stat-card">' +
            '<div class="stat-top"><span class="stat-label">' + esc(label) + '</span>' +
            '<span class="stat-icon ' + tone + '">' + icon(iconName, 19) + '</span></div>' +
            '<div class="stat-value">' + esc(value) + '</div>' +
            '<div class="stat-note">' + esc(note) + '</div>' +
            '</div>';
    }

    function progressHtml(offering) {
        var total = Number(offering.totalStudents || 0);
        var graded = Number(offering.gradedCount || 0);
        var percent = total > 0 ? Math.min(100, Math.round(graded * 100 / total)) : 0;
        var tone = offering.gradeStatus === 'PUBLISHED' ? 'published' : (total === 0 ? 'empty' : '');
        return '<div class="progress-cell">' +
            '<div class="progress-track"><div class="progress-fill ' + tone + '" style="width:' + percent + '%"></div></div>' +
            '<span class="progress-text">' + graded + '/' + total + '</span>' +
            '</div>';
    }

    function gradeStatusBadge(status) {
        return UI.offeringStatusBadge(status);
    }

    /* ---------------- Dashboard ---------------- */

    async function renderDashboard() {
        setPageMeta('教务工作台', '工作台', '正在加载当前学期的教学运行概况');
        setActiveNav('dashboard');
        view.innerHTML = UI.loadingState('正在加载工作台数据…');

        try {
            var data = await API.get('/dashboard/summary');
            var user = state.user;
            var admin = user.role === 'ADMIN';
            setPageMeta(admin ? '教务工作台' : '教师工作台', '工作台',
                admin ? '查看当前学期教学运行与成绩发布概况' : '查看我负责教学班的成绩录入情况');
            var counts = data.counts || {};
            var stats = data.gradeStats || {};
            var distribution = stats.distribution || [];
            var sem = data.currentSemester;
            if (sem) {
                state.currentSemester = sem;
                updateSemesterPill();
            }

            var cards;
            if (admin) {
                cards = statCard('users', 'blue', '学生总数', counts.studentCount || 0, '分布在 ' + (counts.classCount || 0) + ' 个班级') +
                    statCard('teacher', 'green', '任课教师', counts.teacherCount || 0, (counts.majorCount || 0) + ' 个专业协同教学') +
                    statCard('book', 'amber', '教学班总数', counts.offeringCount || 0, (counts.courseCount || 0) + ' 门课程 · 当前学期 ' + (counts.currentOfferingCount || 0) + ' 个') +
                    statCard('award', 'violet', '已发布成绩', stats.publishedCount || 0, '学生已可查询');
            } else {
                cards = statCard('book', 'blue', '我的教学班', counts.offeringCount || 0, '当前学期 ' + (counts.currentOfferingCount || 0) + ' 个') +
                    statCard('users', 'green', '覆盖学生', counts.studentCount || 0, '去重统计所带教学班') +
                    statCard('calendar', 'amber', '当前学期教学班', counts.currentOfferingCount || 0, '按学期查看与录入') +
                    statCard('award', 'violet', '已发布成绩', stats.publishedCount || 0, '平均分 ' + UI.scoreText(stats.avgScore) + ' 分');
            }

            var bars = distribution.map(function (item) {
                var count = Number(item.count || 0);
                return { label: item.label, count: count };
            });
            var maxCount = Math.max.apply(null, bars.map(function (item) { return item.count; }).concat([1]));
            var barsHtml = bars.map(function (item) {
                var width = Math.round(item.count * 100 / maxCount);
                return '<div class="bar-row">' +
                    '<span class="bar-label">' + esc(item.label) + '</span>' +
                    '<div class="bar-track"><div class="bar-fill" style="width:' + (item.count === 0 ? 0 : width) + '%;' + (item.count === 0 ? 'min-width:0;' : '') + '"></div></div>' +
                    '<span class="bar-count">' + item.count + '</span>' +
                    '</div>';
            }).join('');

            var adminMini = '';
            if (admin) {
                adminMini = '<div class="mini-counts" style="padding:0 0 15px">' +
                    '<span class="mini-count"><strong>' + (counts.majorCount || 0) + '</strong> 个专业</span>' +
                    '<span class="mini-count"><strong>' + (counts.classCount || 0) + '</strong> 个班级</span>' +
                    '<span class="mini-count"><strong>' + (counts.courseCount || 0) + '</strong> 门课程</span>' +
                    '<span class="mini-count"><strong>' + (counts.currentOfferingCount || 0) + '</strong> 个当前学期教学班</span>' +
                    '</div>';
            }

            var semCard;
            if (sem) {
                semCard = '<section class="semester-card">' +
                    '<div class="semester-label">CURRENT SEMESTER</div>' +
                    '<div class="semester-name">' + esc(sem.semesterName) + '</div>' +
                    '<div class="semester-dates">' + icon('calendar', 15) + '<span>' + UI.fmtDate(sem.startDate) + ' — ' + UI.fmtDate(sem.endDate) + '</span></div>' +
                    '<div class="semester-meta">' +
                    '<div class="semester-meta-text"><strong>' + (counts.currentOfferingCount || 0) + '</strong> 个教学班<br>' +
                    (admin ? '覆盖全部专业与班级' : '查看我的当前教学班') + '</div>' +
                    '<a class="btn sm" href="#/offerings">' + (admin ? '管理教学班' : '查看教学班') + '</a>' +
                    '</div></section>';
            } else {
                semCard = '<section class="semester-card">' +
                    '<div class="semester-label">CURRENT SEMESTER</div>' +
                    '<div class="semester-name">暂未设置当前学期</div>' +
                    '<div class="semester-dates">' + icon('calendar', 15) + '<span>当前学期用于自动加入新学生与教学班</span></div>' +
                    '<div class="semester-meta">' +
                    '<div class="semester-meta-text">' + (admin ? '请前往基础数据设置当前学期' : '请联系管理员设置当前学期') + '</div>' +
                    (admin ? '<a class="btn sm" href="#/base">去设置</a>' : '') +
                    '</div></section>';
            }

            var offerings = data.currentOfferings || [];
            var offerRows;
            if (offerings.length === 0) {
                offerRows = '<tr><td colspan="6" class="table-empty">' +
                    UI.emptyState('book', '暂无当前学期教学班', admin ? '可以先在“教学班与成绩”中创建教学班。' : '当前学期还没有分配给您的教学班。', '') +
                    '</td></tr>';
            } else {
                offerRows = offerings.map(function (offering) {
                    return '<tr>' +
                        '<td><span class="cell-main">' + esc(offering.courseName) + '</span><span class="cell-sub">' + esc(offering.courseCode) + ' · ' + UI.creditText(offering.credit) + ' 学分</span></td>' +
                        '<td><span class="cell-main">' + esc(offering.className) + '</span><span class="cell-sub">' + esc(offering.classCode) + '</span></td>' +
                        '<td>' + esc(offering.teacherName) + '</td>' +
                        '<td>' + progressHtml(offering) + '</td>' +
                        '<td>' + gradeStatusBadge(offering.gradeStatus) + '</td>' +
                        '<td class="align-right"><a class="link-btn" href="#/grades/' + offering.id + '">' +
                        (offering.gradeStatus === 'PUBLISHED' ? '查看成绩' : '录入成绩') + icon('chevronRight', 14) + '</a></td>' +
                        '</tr>';
                }).join('');
            }

            view.innerHTML = '<div class="page-enter">' +
                '<div class="dash-greeting">' +
                '<div><h2>' + greet() + '，' + esc(user.realName) + '</h2>' +
                '<p>' + (admin ? '今天也把教务数据梳理得井井有条。' : '课程进度与成绩录入情况一目了然。') + '</p></div>' +
                '<div class="dash-greeting-right">' + icon('calendar', 15) + '<span>' + esc(todayText()) + '</span></div>' +
                '</div>' +
                adminMini +
                '<div class="stats-grid">' + cards + '</div>' +
                '<div class="dash-grid">' +
                '<section class="card">' +
                '<div class="card-head"><div><h3 class="card-title">成绩分布</h3>' +
                '<p class="card-subtitle">' + (admin ? '全校已发布成绩的总评分布' : '我的教学班已发布成绩的总评分布') + '</p></div>' +
                '<span class="section-note">' + icon('barChart', 14) + '已发布</span></div>' +
                '<div class="grade-summary-row">' +
                '<div class="summary-metric"><div class="summary-metric-label">平均分</div><div class="summary-metric-value">' + UI.scoreText(stats.avgScore) + '</div></div>' +
                '<div class="summary-divider"></div>' +
                '<div class="summary-metric"><div class="summary-metric-label">及格率</div><div class="summary-metric-value">' + UI.scoreText(stats.passRate) + '<small>%</small></div></div>' +
                '<div class="summary-divider"></div>' +
                '<div class="summary-metric"><div class="summary-metric-label">已发布记录</div><div class="summary-metric-value">' + (stats.publishedCount || 0) + '</div></div>' +
                '</div>' +
                '<div class="distribution">' + barsHtml + '</div>' +
                '</section>' +
                semCard +
                '</div>' +
                '<section class="card">' +
                '<div class="card-head"><div><h3 class="card-title">当前学期教学班</h3>' +
                '<p class="card-subtitle">' + (admin ? '按课程与班级查看成绩录入进度' : '仅展示分配给您的教学班') + '</p></div>' +
                '<div class="card-head-actions"><a class="link-btn" href="#/offerings">查看全部' + icon('chevronRight', 14) + '</a></div></div>' +
                '<div class="table-wrap card-table"><table class="table">' +
                '<thead><tr><th>课程</th><th>班级</th><th>任课教师</th><th>录入进度</th><th>状态</th><th class="align-right">操作</th></tr></thead>' +
                '<tbody>' + offerRows + '</tbody></table></div>' +
                '</section>' +
                '</div>';
        } catch (err) {
            showPageError(err, renderDashboard);
        }
    }

    /* ---------------- Students ---------------- */

    async function renderStudents() {
        setPageMeta('学籍管理', '学生管理', '维护学生账号、所在班级与学籍状态');
        setActiveNav('students');
        view.innerHTML = UI.loadingState('正在加载学生信息…');
        try {
            var results = await Promise.all([
                API.get('/students', { keyword: filters.studentKeyword, classId: filters.studentClassId }),
                API.get('/classes')
            ]);
            state.students = results[0] || [];
            state.studentClasses = results[1] || [];
            var classOptions = optionsFrom(state.studentClasses, 'id', function (item) {
                return item.className + '（' + item.majorName + '）';
            }, filters.studentClassId, '全部班级');
            var rows = state.students.map(function (student) {
                return '<tr>' +
                    '<td><span class="cell-code">' + esc(student.studentNo) + '</span></td>' +
                    '<td><span class="cell-main">' + esc(student.realName) + '</span><span class="cell-sub">' + esc(student.gender) + '</span></td>' +
                    '<td><span class="cell-main">' + esc(student.className) + '</span><span class="cell-sub">' + esc(student.majorName) + ' · ' + (student.gradeYear || '') + ' 级</span></td>' +
                    '<td class="cell-muted">' + esc(student.phone || '—') + '</td>' +
                    '<td>' + UI.userStatusBadge(student.status) + '</td>' +
                    '<td><div class="table-actions">' +
                    '<button class="btn sm ghost icon-only" data-action="edit" data-id="' + student.id + '" title="编辑学生" aria-label="编辑学生">' + icon('edit', 15) + '</button>' +
                    '<button class="btn sm ghost icon-only" data-action="reset" data-id="' + student.id + '" title="重置密码为 123456" aria-label="重置密码">' + icon('refresh', 15) + '</button>' +
                    '<button class="btn sm ghost icon-only" data-action="delete" data-id="' + student.id + '" title="删除学生" aria-label="删除学生">' + icon('trash', 15) + '</button>' +
                    '</div></td></tr>';
            }).join('');

            view.innerHTML = '<div class="page-enter">' +
                '<div class="toolbar">' +
                '<div class="search-box">' + icon('search') + '<input class="input" id="studentSearch" type="text" placeholder="按学号或姓名搜索" value="' + esc(filters.studentKeyword) + '"></div>' +
                '<select class="select" id="studentClassFilter" aria-label="按班级筛选">' + classOptions + '</select>' +
                '<button class="btn ghost" id="studentSearchBtn">' + icon('search', 16) + '查询</button>' +
                '<button class="btn ghost" id="studentResetBtn">重置</button>' +
                '<div class="toolbar-right"><button class="btn primary" id="studentAddBtn">' + icon('plus', 16) + '新增学生</button></div>' +
                '</div>' +
                '<section class="card"><div class="card-head"><div><h3 class="card-title">学生名单</h3>' +
                '<p class="card-subtitle">共 <strong id="studentCount">' + state.students.length + '</strong> 名学生 · 学号即登录账号</p></div>' +
                '<div class="card-head-actions"><span class="section-note">' + icon('shield', 14) + '默认密码 123456</span></div></div>' +
                '<div class="table-wrap card-table"><table class="table">' +
                '<thead><tr><th>学号</th><th>姓名</th><th>班级 / 专业</th><th>手机号</th><th>状态</th><th class="align-right">操作</th></tr></thead>' +
                '<tbody id="studentTbody">' + (rows || '<tr><td colspan="6" class="table-empty">' +
                    UI.emptyState('users', filters.studentKeyword || filters.studentClassId ? '没有匹配的学生' : '还没有学生', '可以点击右上角“新增学生”添加第一条记录。', '') + '</td></tr>') + '</tbody>' +
                '</table></div></section>' +
                '<p class="page-footnote">删除学生前需先确认其没有已发布成绩；删除后会同时移除该学生的未发布成绩记录。</p>' +
                '</div>';

            bindStudentEvents();
        } catch (err) {
            showPageError(err, renderStudents);
        }
    }

    function bindStudentEvents() {
        $('studentSearchBtn').addEventListener('click', function () {
            filters.studentKeyword = $('studentSearch').value.trim();
            renderStudents();
        });
        $('studentSearch').addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                filters.studentKeyword = $('studentSearch').value.trim();
                renderStudents();
            }
        });
        $('studentClassFilter').addEventListener('change', function () {
            filters.studentClassId = this.value;
            renderStudents();
        });
        $('studentResetBtn').addEventListener('click', function () {
            filters.studentKeyword = '';
            filters.studentClassId = '';
            renderStudents();
        });
        $('studentAddBtn').addEventListener('click', function () {
            openStudentModal(null);
        });
        $('studentTbody').addEventListener('click', async function (event) {
            var button = event.target.closest('button[data-action]');
            if (!button) return;
            var id = Number(button.getAttribute('data-id'));
            var student = state.students.filter(function (item) { return Number(item.id) === id; })[0];
            if (!student) return;
            var action = button.getAttribute('data-action');
            if (action === 'edit') {
                openStudentModal(student);
            } else if (action === 'reset') {
                var resetOk = await UI.confirm({
                    title: '重置密码',
                    message: '确定将“' + student.realName + '”的密码重置为 123456 吗？',
                    detail: '学生下次登录时需要使用新密码。'
                });
                if (!resetOk) return;
                try {
                    await API.post('/students/' + id + '/reset-password');
                    UI.toast('密码已重置为 123456', 'success');
                } catch (err) {
                    UI.toast(err.message, 'error');
                }
            } else if (action === 'delete') {
                var deleteOk = await UI.confirm({
                    title: '删除学生',
                    message: '确定删除学生“' + student.realName + '（' + student.studentNo + '）”吗？',
                    detail: '将同时移除账号、未发布成绩和当前学期选课记录，操作不可恢复。',
                    confirmText: '确认删除',
                    danger: true
                });
                if (!deleteOk) return;
                try {
                    await API.del('/students/' + id);
                    UI.toast('学生已删除', 'success');
                    renderStudents();
                } catch (err) {
                    UI.toast(err.message, 'error');
                }
            }
        });
    }

    /* ---------------- Teachers ---------------- */

    async function renderTeachers() {
        setPageMeta('师资管理', '教师管理', '维护教师账号、职称与所属学院');
        setActiveNav('teachers');
        view.innerHTML = UI.loadingState('正在加载教师信息…');
        try {
            state.teachers = await API.get('/teachers', { keyword: filters.teacherKeyword }) || [];
            var rows = state.teachers.map(function (teacher) {
                return '<tr>' +
                    '<td><span class="cell-code">' + esc(teacher.teacherNo) + '</span></td>' +
                    '<td><span class="cell-main">' + esc(teacher.realName) + '</span></td>' +
                    '<td>' + esc(teacher.title) + '</td>' +
                    '<td>' + esc(teacher.collegeName) + '</td>' +
                    '<td class="cell-muted">' + esc(teacher.phone || '—') + '</td>' +
                    '<td>' + (teacher.offeringCount || 0) + ' 个</td>' +
                    '<td>' + UI.userStatusBadge(teacher.status) + '</td>' +
                    '<td><div class="table-actions">' +
                    '<button class="btn sm ghost icon-only" data-action="edit" data-id="' + teacher.id + '" title="编辑教师" aria-label="编辑教师">' + icon('edit', 15) + '</button>' +
                    '<button class="btn sm ghost icon-only" data-action="reset" data-id="' + teacher.id + '" title="重置密码为 123456" aria-label="重置密码">' + icon('refresh', 15) + '</button>' +
                    '<button class="btn sm ghost icon-only" data-action="delete" data-id="' + teacher.id + '" title="删除教师" aria-label="删除教师">' + icon('trash', 15) + '</button>' +
                    '</div></td></tr>';
            }).join('');

            view.innerHTML = '<div class="page-enter">' +
                '<div class="toolbar">' +
                '<div class="search-box">' + icon('search') + '<input class="input" id="teacherSearch" type="text" placeholder="按工号或姓名搜索" value="' + esc(filters.teacherKeyword) + '"></div>' +
                '<button class="btn ghost" id="teacherSearchBtn">' + icon('search', 16) + '查询</button>' +
                '<button class="btn ghost" id="teacherResetBtn">重置</button>' +
                '<div class="toolbar-right"><button class="btn primary" id="teacherAddBtn">' + icon('plus', 16) + '新增教师</button></div>' +
                '</div>' +
                '<section class="card"><div class="card-head"><div><h3 class="card-title">教师名单</h3>' +
                '<p class="card-subtitle">共 ' + state.teachers.length + ' 名教师 · 工号即登录账号</p></div>' +
                '<div class="card-head-actions"><span class="section-note">' + icon('teacher', 14) + '负责教学班与成绩录入</span></div></div>' +
                '<div class="table-wrap card-table"><table class="table">' +
                '<thead><tr><th>工号</th><th>姓名</th><th>职称</th><th>所属学院</th><th>手机号</th><th>教学班</th><th>状态</th><th class="align-right">操作</th></tr></thead>' +
                '<tbody id="teacherTbody">' + (rows || '<tr><td colspan="8" class="table-empty">' +
                    UI.emptyState('teacher', filters.teacherKeyword ? '没有匹配的教师' : '还没有教师', '点击“新增教师”创建教师账号，之后可为教师分配教学班。', '') + '</td></tr>') + '</tbody>' +
                '</table></div></section>' +
                '</div>';

            bindTeacherEvents();
        } catch (err) {
            showPageError(err, renderTeachers);
        }
    }

    function bindTeacherEvents() {
        $('teacherSearchBtn').addEventListener('click', function () {
            filters.teacherKeyword = $('teacherSearch').value.trim();
            renderTeachers();
        });
        $('teacherSearch').addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                filters.teacherKeyword = $('teacherSearch').value.trim();
                renderTeachers();
            }
        });
        $('teacherResetBtn').addEventListener('click', function () {
            filters.teacherKeyword = '';
            renderTeachers();
        });
        $('teacherAddBtn').addEventListener('click', function () {
            openTeacherModal(null);
        });
        $('teacherTbody').addEventListener('click', async function (event) {
            var button = event.target.closest('button[data-action]');
            if (!button) return;
            var id = Number(button.getAttribute('data-id'));
            var teacher = state.teachers.filter(function (item) { return Number(item.id) === id; })[0];
            if (!teacher) return;
            var action = button.getAttribute('data-action');
            if (action === 'edit') {
                openTeacherModal(teacher);
            } else if (action === 'reset') {
                var resetOk = await UI.confirm({
                    title: '重置密码',
                    message: '确定将“' + teacher.realName + '”的密码重置为 123456 吗？',
                    detail: '教师下次登录时需要使用新密码。'
                });
                if (!resetOk) return;
                try {
                    await API.post('/teachers/' + id + '/reset-password');
                    UI.toast('密码已重置为 123456', 'success');
                } catch (err) {
                    UI.toast(err.message, 'error');
                }
            } else if (action === 'delete') {
                var deleteOk = await UI.confirm({
                    title: '删除教师',
                    message: '确定删除教师“' + teacher.realName + '（' + teacher.teacherNo + '）”吗？',
                    detail: '如果教师还有教学班，需要先处理教学班后才能删除。',
                    confirmText: '确认删除',
                    danger: true
                });
                if (!deleteOk) return;
                try {
                    await API.del('/teachers/' + id);
                    UI.toast('教师已删除', 'success');
                    renderTeachers();
                } catch (err) {
                    UI.toast(err.message, 'error');
                }
            }
        });
    }

    /* ---------------- Base data ---------------- */

    async function renderBase() {
        setPageMeta('教务设置', '基础数据', '维护专业、班级、学期与课程等基础信息');
        setActiveNav('base');
        view.innerHTML = UI.loadingState('正在加载基础数据…');
        try {
            var results = await Promise.all([
                API.get('/majors'),
                API.get('/classes'),
                API.get('/semesters'),
                API.get('/courses')
            ]);
            state.baseData = {
                majors: results[0] || [],
                classes: results[1] || [],
                semesters: results[2] || [],
                courses: results[3] || []
            };
            state.semesters = state.baseData.semesters;
            state.currentSemester = findCurrentSemester();
            updateSemesterPill();
            renderBaseShell();
        } catch (err) {
            showPageError(err, renderBase);
        }
    }

    function baseTabCount(key) {
        if (!state.baseData) return 0;
        if (key === 'majors') return state.baseData.majors.length;
        if (key === 'classes') return state.baseData.classes.length;
        if (key === 'semesters') return state.baseData.semesters.length;
        if (key === 'courses') return state.baseData.courses.length;
        return 0;
    }

    function renderBaseShell() {
        if (!state.baseData) return;
        var data = state.baseData;
        var tab = state.baseTab;
        var tabsHtml = baseTabs.map(function (item) {
            return '<button type="button" class="tab-btn' + (item.key === tab ? ' active' : '') + '" data-base-tab="' + item.key + '">' +
                icon(item.icon, 15) + esc(item.label) + '<span class="tab-count">' + baseTabCount(item.key) + '</span></button>';
        }).join('');
        var addLabel = { majors: '新增专业', classes: '新增班级', semesters: '新增学期', courses: '新增课程' }[tab];
        var tableHtml;
        if (tab === 'majors') {
            var majorRows = data.majors.map(function (item) {
                return '<tr><td><span class="cell-code">' + esc(item.majorCode) + '</span></td>' +
                    '<td><span class="cell-main">' + esc(item.majorName) + '</span></td>' +
                    '<td>' + esc(item.collegeName) + '</td>' +
                    '<td>' + item.durationYears + ' 年</td>' +
                    '<td>' + (item.classCount || 0) + ' 个</td>' +
                    '<td><div class="table-actions">' +
                    baseActionButtons('major', item.id, false) +
                    '</div></td></tr>';
            }).join('');
            tableHtml = '<table class="table"><thead><tr><th>专业代码</th><th>专业名称</th><th>所属学院</th><th>学制</th><th>班级数</th><th class="align-right">操作</th></tr></thead><tbody id="baseTbody">' +
                (majorRows || baseEmptyRow(6, '还没有专业', '新增专业后即可继续创建班级与课程。')) + '</tbody></table>';
        } else if (tab === 'classes') {
            var classRows = data.classes.map(function (item) {
                return '<tr><td><span class="cell-code">' + esc(item.classCode) + '</span></td>' +
                    '<td><span class="cell-main">' + esc(item.className) + '</span></td>' +
                    '<td>' + esc(item.majorName) + '</td>' +
                    '<td>' + item.gradeYear + ' 级</td>' +
                    '<td>' + esc(item.advisor || '—') + '</td>' +
                    '<td>' + (item.studentCount || 0) + ' 人</td>' +
                    '<td><div class="table-actions">' +
                    baseActionButtons('class', item.id, false) +
                    '</div></td></tr>';
            }).join('');
            tableHtml = '<table class="table"><thead><tr><th>班级代码</th><th>班级名称</th><th>所属专业</th><th>入学年级</th><th>辅导员</th><th>学生数</th><th class="align-right">操作</th></tr></thead><tbody id="baseTbody">' +
                (classRows || baseEmptyRow(7, '还没有班级', '先在“专业”页签中创建专业，再返回这里新增班级。')) + '</tbody></table>';
        } else if (tab === 'semesters') {
            var semRows = data.semesters.map(function (item) {
                var isCurrent = Number(item.isCurrent) === 1;
                return '<tr><td><span class="cell-code">' + esc(item.semesterCode) + '</span></td>' +
                    '<td><span class="cell-main">' + esc(item.semesterName) + '</span>' + (isCurrent ? ' ' + UI.badge('当前学期', 'green') : '') + '</td>' +
                    '<td>' + UI.fmtDate(item.startDate) + ' — ' + UI.fmtDate(item.endDate) + '</td>' +
                    '<td>' + (isCurrent ? UI.badge('当前', 'green') : UI.badge('历史', 'gray')) + '</td>' +
                    '<td>' + (item.offeringCount || 0) + ' 个</td>' +
                    '<td><div class="table-actions">' +
                    baseActionButtons('semester', item.id, isCurrent) +
                    '</div></td></tr>';
            }).join('');
            tableHtml = '<table class="table"><thead><tr><th>学期代码</th><th>学期名称</th><th>起止日期</th><th>状态</th><th>教学班数</th><th class="align-right">操作</th></tr></thead><tbody id="baseTbody">' +
                (semRows || baseEmptyRow(6, '还没有学期', '新增学期后，管理员可以在教学班中选择开课学期。')) + '</tbody></table>';
        } else {
            var courseRows = data.courses.map(function (item) {
                return '<tr><td><span class="cell-code">' + esc(item.courseCode) + '</span></td>' +
                    '<td><span class="cell-main">' + esc(item.courseName) + '</span></td>' +
                    '<td>' + UI.creditText(item.credit) + '</td>' +
                    '<td>' + item.totalHours + ' 学时</td>' +
                    '<td>' + esc(item.courseType) + '</td>' +
                    '<td>' + esc(item.collegeName) + '</td>' +
                    '<td>' + (item.offeringCount || 0) + ' 个</td>' +
                    '<td><div class="table-actions">' +
                    baseActionButtons('course', item.id, false) +
                    '</div></td></tr>';
            }).join('');
            tableHtml = '<table class="table"><thead><tr><th>课程代码</th><th>课程名称</th><th>学分</th><th>学时</th><th>课程性质</th><th>开课学院</th><th>教学班数</th><th class="align-right">操作</th></tr></thead><tbody id="baseTbody">' +
                (courseRows || baseEmptyRow(8, '还没有课程', '新增课程后，可以将其安排到教学班中。')) + '</tbody></table>';
        }

        var subtitles = {
            majors: '专业是班级、学生与课程体系的归属基础。',
            classes: '班级用于组织学生，教学班按班级批量生成成绩记录。',
            semesters: '当前学期用于自动加入新学生与教学班，同一时间仅有一个当前学期。',
            courses: '课程维护学分、学时与课程性质，开课时会在教学班中引用。'
        };

        view.innerHTML = '<div class="page-enter">' +
            '<div class="tab-bar">' + tabsHtml + '</div>' +
            '<section class="card"><div class="card-head"><div><h3 class="card-title">' + esc(addLabel.replace('新增', '')) + '列表</h3>' +
            '<p class="card-subtitle">' + esc(subtitles[tab]) + '</p></div>' +
            '<div class="card-head-actions"><button class="btn primary" id="baseAddBtn">' + icon('plus', 16) + esc(addLabel) + '</button></div></div>' +
            '<div class="table-wrap card-table">' + tableHtml + '</div></section>' +
            '</div>';
        bindBaseEvents();
    }

    function baseActionButtons(type, id, isCurrentSemester) {
        var deleteTitle = isCurrentSemester ? '当前学期不能删除' : '删除';
        return '<button class="btn sm ghost icon-only" data-action="edit" data-type="' + type + '" data-id="' + id + '" title="编辑" aria-label="编辑">' + icon('edit', 15) + '</button>' +
            '<button class="btn sm ghost icon-only" data-action="delete" data-type="' + type + '" data-id="' + id + '" title="' + deleteTitle + '"' + (isCurrentSemester ? ' disabled' : '') + ' aria-label="删除">' + icon('trash', 15) + '</button>';
    }

    function baseEmptyRow(colspan, title, text) {
        return '<tr><td colspan="' + colspan + '" class="table-empty">' +
            UI.emptyState('empty', title, text, '') + '</td></tr>';
    }

    function bindBaseEvents() {
        document.querySelectorAll('[data-base-tab]').forEach(function (button) {
            button.addEventListener('click', function () {
                state.baseTab = button.getAttribute('data-base-tab');
                renderBaseShell();
            });
        });
        $('baseAddBtn').addEventListener('click', function () {
            openBaseCreateModal(state.baseTab);
        });
        $('baseTbody').addEventListener('click', async function (event) {
            var button = event.target.closest('button[data-action]');
            if (!button || button.disabled) return;
            var type = button.getAttribute('data-type');
            var id = Number(button.getAttribute('data-id'));
            var action = button.getAttribute('data-action');
            if (action === 'edit') {
                openBaseEditModal(type, id);
                return;
            }
            var nameMap = { major: '专业', class: '班级', semester: '学期', course: '课程' };
            var item = findBaseItem(type, id);
            if (!item) return;
            var displayName = item.majorName || item.className || item.semesterName || item.courseName;
            var ok = await UI.confirm({
                title: '删除' + nameMap[type],
                message: '确定删除' + nameMap[type] + '“' + displayName + '”吗？',
                detail: '存在关联数据时系统会阻止删除，以免破坏已有教学记录。',
                confirmText: '确认删除',
                danger: true
            });
            if (!ok) return;
            try {
                await API.del('/' + baseApiPath(type) + '/' + id);
                UI.toast(nameMap[type] + '已删除', 'success');
                renderBase();
            } catch (err) {
                UI.toast(err.message, 'error');
            }
        });
    }

    function baseApiPath(type) {
        if (type === 'major') return 'majors';
        if (type === 'class') return 'classes';
        if (type === 'semester') return 'semesters';
        return 'courses';
    }

    function findBaseItem(type, id) {
        var data = state.baseData;
        var list = type === 'major' ? data.majors : (type === 'class' ? data.classes : (type === 'semester' ? data.semesters : data.courses));
        return list.filter(function (item) { return Number(item.id) === Number(id); })[0];
    }

    function openBaseCreateModal(type) {
        var singleType = { majors: 'major', classes: 'class', semesters: 'semester', courses: 'course' };
        openBaseModal(singleType[type], null);
    }

    function openBaseEditModal(type, id) {
        var item = findBaseItem(type, id);
        if (item) openBaseModal(type, item);
    }

    function openBaseModal(type, item) {
        var isEdit = !!item;
        var titleMap = { major: '专业', class: '班级', semester: '学期', course: '课程' };
        var fields = '';
        if (type === 'major') {
            fields = formField('专业代码', inputControl('majorCode', item ? item.majorCode : '', 'required maxlength="20" placeholder="例如 CS" autofocus', 'text'), { required: true }) +
                formField('专业名称', inputControl('majorName', item ? item.majorName : '', 'required maxlength="50" placeholder="例如 计算机科学与技术"', 'text'), { required: true }) +
                formField('所属学院', inputControl('collegeName', item ? item.collegeName : '', 'required maxlength="50" placeholder="例如 计算机学院"', 'text'), { required: true }) +
                formField('学制（年）', inputControl('durationYears', item ? item.durationYears : 4, 'required min="2" max="8" step="1"', 'number'), { required: true });
        } else if (type === 'class') {
            var majorOptions = optionsFrom(state.baseData.majors, 'id', 'majorName', item ? item.majorId : '', '请选择专业');
            fields = formField('班级代码', inputControl('classCode', item ? item.classCode : '', 'required maxlength="20" placeholder="例如 CS2301" autofocus', 'text'), { required: true }) +
                formField('班级名称', inputControl('className', item ? item.className : '', 'required maxlength="50" placeholder="例如 计算机2301班"', 'text'), { required: true }) +
                formField('所属专业', selectControl('majorId', majorOptions, 'required'), { required: true }) +
                formField('入学年份', inputControl('gradeYear', item ? item.gradeYear : new Date().getFullYear(), 'required min="2000" max="2100" step="1"', 'number'), { required: true }) +
                formField('辅导员', inputControl('advisor', item ? item.advisor : '', 'maxlength="40" placeholder="选填"', 'text'), { full: true, hint: '选填，用于班级日常管理' });
        } else if (type === 'semester') {
            var currentDisable = item && Number(item.isCurrent) === 1;
            var checked = currentDisable || (!isEdit && !state.currentSemester);
            fields = formField('学期代码', inputControl('semesterCode', item ? item.semesterCode : '', 'required maxlength="20" placeholder="例如 2026-2027-1" autofocus', 'text'), { required: true }) +
                formField('学期名称', inputControl('semesterName', item ? item.semesterName : '', 'required maxlength="50" placeholder="例如 2026-2027学年第一学期"', 'text'), { required: true }) +
                formField('开始日期', inputControl('startDate', item ? item.startDate : '', 'required', 'date'), { required: true }) +
                formField('结束日期', inputControl('endDate', item ? item.endDate : '', 'required', 'date'), { required: true }) +
                '<div class="check-field full"><label><input type="checkbox" name="isCurrent"' + (checked ? ' checked' : '') + (currentDisable ? ' disabled' : '') + '>' +
                '<span><strong>设为当前学期</strong><small>' + (currentDisable ? '当前学期不能直接取消，请先将其他学期设为当前学期。' : '同一时间仅保留一个当前学期，选择后其他学期会自动取消当前标记。') + '</small></span></label></div>';
        } else {
            var typeOptions = optionsFrom([
                { value: '专业必修', label: '专业必修' },
                { value: '专业选修', label: '专业选修' },
                { value: '公共必修', label: '公共必修' },
                { value: '公共选修', label: '公共选修' },
                { value: '实践环节', label: '实践环节' }
            ], 'value', 'label', item && item.courseType && ['专业必修', '专业选修', '公共必修', '公共选修', '实践环节'].indexOf(item.courseType) === -1 ? '' : (item ? item.courseType : ''), '请选择课程性质');
            if (item && item.courseType && ['专业必修', '专业选修', '公共必修', '公共选修', '实践环节'].indexOf(item.courseType) === -1) {
                typeOptions = '<option value="' + esc(item.courseType) + '" selected>' + esc(item.courseType) + '</option>' + typeOptions;
            }
            fields = formField('课程代码', inputControl('courseCode', item ? item.courseCode : '', 'required maxlength="20" placeholder="例如 CS101" autofocus', 'text'), { required: true }) +
                formField('课程名称', inputControl('courseName', item ? item.courseName : '', 'required maxlength="60" placeholder="例如 Java Web应用开发"', 'text'), { required: true }) +
                formField('学分', inputControl('credit', item ? item.credit : '3.0', 'required min="0.5" max="20" step="0.5"', 'number'), { required: true }) +
                formField('学时', inputControl('totalHours', item ? item.totalHours : 48, 'required min="4" max="300" step="1"', 'number'), { required: true }) +
                formField('课程性质', selectControl('courseType', typeOptions, 'required'), { required: true }) +
                formField('开课学院', inputControl('collegeName', item ? item.collegeName : '计算机学院', 'required maxlength="50" placeholder="例如 计算机学院"', 'text'), { required: true });
        }

        UI.formModal({
            title: (isEdit ? '编辑' : '新增') + titleMap[type],
            size: 'modal-lg',
            fields: fields,
            submitText: isEdit ? '保存修改' : '创建' + titleMap[type],
            onSubmit: async function (form) {
                var values = readForm(form);
                var payload;
                if (type === 'major') {
                    payload = {
                        majorCode: values.majorCode,
                        majorName: values.majorName,
                        collegeName: values.collegeName,
                        durationYears: Number(values.durationYears)
                    };
                } else if (type === 'class') {
                    payload = {
                        classCode: values.classCode,
                        className: values.className,
                        majorId: Number(values.majorId),
                        gradeYear: Number(values.gradeYear),
                        advisor: values.advisor
                    };
                } else if (type === 'semester') {
                    var checkbox = form.querySelector('input[name="isCurrent"]');
                    var isCurrent = checkbox ? (checkbox.checked ? 1 : 0) : (item && Number(item.isCurrent) === 1 ? 1 : 0);
                    payload = {
                        semesterCode: values.semesterCode,
                        semesterName: values.semesterName,
                        startDate: values.startDate,
                        endDate: values.endDate,
                        isCurrent: isCurrent
                    };
                } else {
                    payload = {
                        courseCode: values.courseCode,
                        courseName: values.courseName,
                        credit: Number(values.credit),
                        totalHours: Number(values.totalHours),
                        courseType: values.courseType,
                        collegeName: values.collegeName
                    };
                }
                var url = '/' + baseApiPath(type) + (item ? '/' + item.id : '');
                if (item) {
                    await API.put(url, payload);
                } else {
                    await API.post(url, payload);
                }
                UI.toast((isEdit ? '修改' : '创建') + '成功', 'success');
                renderBase();
            }
        });
    }

    /* ---------------- Offerings ---------------- */

    async function renderOfferings() {
        var admin = state.user.role === 'ADMIN';
        setPageMeta('成绩管理', admin ? '教学班与成绩' : '我的教学班', admin ? '维护教学班，查看成绩录入与发布进度' : '查看并录入我负责的教学班成绩');
        setActiveNav('offerings');
        view.innerHTML = UI.loadingState('正在加载教学班数据…');
        try {
            var tasks = [
                API.get('/semesters'),
                API.get('/offerings', { semesterId: filters.offeringSemesterId, keyword: filters.offeringKeyword })
            ];
            if (admin) {
                tasks.push(API.get('/courses'));
                tasks.push(API.get('/teachers'));
                tasks.push(API.get('/classes'));
            }
            var results = await Promise.all(tasks);
            state.offeringSemesters = results[0] || [];
            state.semesters = state.offeringSemesters;
            state.currentSemester = findCurrentSemester();
            updateSemesterPill();
            if (filters.offeringSemesterId && !state.offeringSemesters.some(function (item) { return String(item.id) === String(filters.offeringSemesterId); })) {
                filters.offeringSemesterId = '';
            }
            var offerings = results[1] || [];
            state.offeringList = offerings;
            if (admin) {
                state.offeringDeps = {
                    courses: results[2] || [],
                    teachers: results[3] || [],
                    classes: results[4] || []
                };
            } else {
                state.offeringDeps = null;
            }
            var semesterOptions = optionsFrom(state.offeringSemesters, 'id', function (item) {
                return item.semesterName + (Number(item.isCurrent) === 1 ? '（当前）' : '');
            }, filters.offeringSemesterId, '全部学期');
            var rows = offerings.map(function (offering) {
                var published = offering.gradeStatus === 'PUBLISHED';
                var adminActions = admin
                    ? '<button class="btn sm ghost icon-only" data-action="edit" data-id="' + offering.id + '" title="' + (published ? '已发布成绩不可修改' : '编辑教学班') + '" aria-label="编辑教学班"' + (published ? ' disabled' : '') + '>' + icon('edit', 15) + '</button>' +
                    '<button class="btn sm ghost icon-only" data-action="delete" data-id="' + offering.id + '" title="' + (published ? '已发布成绩不可删除' : '删除教学班') + '" aria-label="删除教学班"' + (published ? ' disabled' : '') + '>' + icon('trash', 15) + '</button>'
                    : '';
                return '<tr>' +
                    '<td><span class="cell-main">' + esc(offering.courseName) + '</span><span class="cell-sub">' + esc(offering.courseCode) + ' · ' + UI.creditText(offering.credit) + ' 学分 · ' + esc(offering.teacherName) + '</span></td>' +
                    '<td><span class="cell-main">' + esc(offering.className) + '</span><span class="cell-sub">' + esc(offering.classCode) + ' · ' + esc(offering.majorName) + '</span></td>' +
                    '<td title="' + esc(offering.semesterName) + '"><span class="cell-main">' + esc(offering.semesterCode || offering.semesterName) + '</span>' + (Number(offering.semesterCurrent) === 1 ? ' ' + UI.badge('当前', 'green') : '') + '</td>' +
                    '<td>' + UI.creditText(offering.usualRatio) + '% / ' + UI.creditText(offering.examRatio) + '%</td>' +
                    '<td>' + progressHtml(offering) + '</td>' +
                    '<td>' + gradeStatusBadge(offering.gradeStatus) + '</td>' +
                    '<td class="cell-score">' + UI.scoreText(offering.avgScore) + '</td>' +
                    '<td><div class="table-actions">' +
                    '<a class="btn sm soft" href="#/grades/' + offering.id + '">' + (published ? '查看成绩' : '录入成绩') + '</a>' +
                    adminActions +
                    '</div></td></tr>';
            }).join('');

            view.innerHTML = '<div class="page-enter">' +
                '<div class="toolbar">' +
                '<div class="search-box">' + icon('search') + '<input class="input" id="offeringSearch" type="text" placeholder="搜索课程、班级或教师" value="' + esc(filters.offeringKeyword) + '"></div>' +
                '<select class="select" id="offeringSemesterFilter" aria-label="按学期筛选">' + semesterOptions + '</select>' +
                '<button class="btn ghost" id="offeringSearchBtn">' + icon('search', 16) + '查询</button>' +
                '<button class="btn ghost" id="offeringResetBtn">重置</button>' +
                (admin ? '<div class="toolbar-right"><button class="btn primary" id="offeringAddBtn">' + icon('plus', 16) + '新增教学班</button></div>' : '') +
                '</div>' +
                '<section class="card"><div class="card-head"><div><h3 class="card-title">' + (admin ? '教学班列表' : '我负责的教学班') + '</h3>' +
                '<p class="card-subtitle">共 ' + offerings.length + ' 个教学班 · 成绩按“平时 × 比例 + 期末 × 比例”自动计算</p></div>' +
                '<div class="card-head-actions"><span class="section-note">' + icon('lock', 14) + '发布后学生可查询</span></div></div>' +
                '<div class="table-wrap card-table"><table class="table offering-table">' +
                '<thead><tr><th>课程</th><th>班级</th><th>学期</th><th>成绩比例</th><th>录入进度</th><th>状态</th><th>平均分</th><th class="align-right">操作</th></tr></thead>' +
                '<tbody id="offeringTbody">' + (rows || '<tr><td colspan="8" class="table-empty">' +
                    UI.emptyState('book', '没有匹配的教学班', admin ? '调整筛选条件，或点击“新增教学班”开始安排课程。' : '当前筛选条件下没有分配给您的教学班。', '') + '</td></tr>') + '</tbody>' +
                '</table></div></section>' +
                '<p class="page-footnote">教学班由课程、班级、教师与学期唯一确定；同一班级在同一学期不能重复开设同一门课程。</p>' +
                '</div>';
            bindOfferingEvents();
        } catch (err) {
            showPageError(err, renderOfferings);
        }
    }

    function bindOfferingEvents() {
        $('offeringSearchBtn').addEventListener('click', function () {
            filters.offeringKeyword = $('offeringSearch').value.trim();
            renderOfferings();
        });
        $('offeringSearch').addEventListener('keydown', function (event) {
            if (event.key === 'Enter') {
                event.preventDefault();
                filters.offeringKeyword = $('offeringSearch').value.trim();
                renderOfferings();
            }
        });
        $('offeringSemesterFilter').addEventListener('change', function () {
            filters.offeringSemesterId = this.value;
            renderOfferings();
        });
        $('offeringResetBtn').addEventListener('click', function () {
            filters.offeringKeyword = '';
            filters.offeringSemesterId = '';
            renderOfferings();
        });
        var addButton = $('offeringAddBtn');
        if (addButton) {
            addButton.addEventListener('click', function () {
                openOfferingModal(null);
            });
        }
        $('offeringTbody').addEventListener('click', async function (event) {
            var button = event.target.closest('button[data-action]');
            if (!button || button.disabled) return;
            var id = Number(button.getAttribute('data-id'));
            var offering = (state.offeringList || []).filter(function (item) { return Number(item.id) === id; })[0];
            if (!offering) return;
            var action = button.getAttribute('data-action');
            if (action === 'edit') {
                openOfferingModal(offering);
            } else if (action === 'delete') {
                var ok = await UI.confirm({
                    title: '删除教学班',
                    message: '确定删除“' + offering.courseName + ' · ' + offering.className + '”教学班吗？',
                    detail: '将同时删除该教学班尚未发布的成绩记录，操作不可恢复。',
                    confirmText: '确认删除',
                    danger: true
                });
                if (!ok) return;
                try {
                    await API.del('/offerings/' + id);
                    UI.toast('教学班已删除', 'success');
                    renderOfferings();
                } catch (err) {
                    UI.toast(err.message, 'error');
                }
            }
        });
    }

    function offeringCreateFields(item) {
        var deps = state.offeringDeps || { courses: [], teachers: [], classes: [] };
        if (item) {
            return '' +
                formField('课程', '<input type="text" value="' + esc(item.courseName + '（' + item.courseCode + '）') + '" disabled>', { required: true, hint: '教学班的课程创建后不可更换' }) +
                formField('班级', '<input type="text" value="' + esc(item.className + '（' + item.classCode + '）') + '" disabled>', { required: true, hint: '教学班的班级创建后不可更换' }) +
                formField('学期', '<input type="text" value="' + esc(item.semesterName) + '" disabled>', { required: true, hint: '教学班的学期创建后不可更换' }) +
                formField('任课教师', selectControl('teacherId', optionsFrom(deps.teachers, 'id', function (teacher) {
                    return teacher.realName + '（' + teacher.teacherNo + '）';
                }, item.teacherId, '请选择教师'), 'required'), { required: true }) +
                formField('平时成绩比例（%）', inputControl('usualRatio', item.usualRatio, 'required min="1" max="99" step="0.5" autofocus', 'number'), { required: true }) +
                formField('期末成绩比例（%）', inputControl('examRatio', item.examRatio, 'required min="1" max="99" step="0.5"', 'number'), { required: true }) +
                '<input type="hidden" name="courseId" value="' + item.courseId + '">' +
                '<input type="hidden" name="classId" value="' + item.classId + '">' +
                '<input type="hidden" name="semesterId" value="' + item.semesterId + '">' +
                formNote('已有成绩录入时不能修改成绩比例；若成绩已发布，需要管理员先撤回发布后才能修改。');
        }
        var defaultSemester = currentSemesterId();
        var courseOptions = optionsFrom(deps.courses, 'id', function (course) {
            return course.courseName + '（' + course.courseCode + '）';
        }, '', '请选择课程');
        var teacherOptions = optionsFrom(deps.teachers, 'id', function (teacher) {
            return teacher.realName + '（' + teacher.teacherNo + '）';
        }, '', '请选择教师');
        var classOptions = optionsFrom(deps.classes, 'id', function (cls) {
            return cls.className + '（' + cls.majorName + '）';
        }, '', '请选择班级');
        var semesterOptions = optionsFrom(state.offeringSemesters, 'id', 'semesterName', defaultSemester, '请选择学期');
        return '' +
            formField('学期', selectControl('semesterId', semesterOptions, 'required'), { required: true }) +
            formField('课程', selectControl('courseId', courseOptions, 'required'), { required: true }) +
            formField('任课教师', selectControl('teacherId', teacherOptions, 'required'), { required: true }) +
            formField('班级', selectControl('classId', classOptions, 'required'), { required: true }) +
            formField('平时成绩比例（%）', inputControl('usualRatio', '30', 'required min="1" max="99" step="0.5" autofocus', 'number'), { required: true }) +
            formField('期末成绩比例（%）', inputControl('examRatio', '70', 'required min="1" max="99" step="0.5"', 'number'), { required: true }) +
            formNote('保存后将为该班级全部学生生成成绩记录；平时与期末比例合计必须为 100%。');
    }

    function openOfferingModal(item) {
        UI.formModal({
            title: item ? '编辑教学班' : '新增教学班',
            size: 'modal-lg',
            fields: offeringCreateFields(item),
            submitText: item ? '保存修改' : '创建教学班',
            onSubmit: async function (form) {
                var values = readForm(form);
                var payload = {
                    courseId: Number(item ? item.courseId : values.courseId),
                    teacherId: Number(values.teacherId),
                    classId: Number(item ? item.classId : values.classId),
                    semesterId: Number(item ? item.semesterId : values.semesterId),
                    usualRatio: Number(values.usualRatio),
                    examRatio: Number(values.examRatio)
                };
                if (item) {
                    await API.put('/offerings/' + item.id, payload);
                    UI.toast('教学班已更新', 'success');
                } else {
                    await API.post('/offerings', payload);
                    UI.toast('教学班已创建，学生成绩记录已生成', 'success');
                }
                renderOfferings();
            },
            onMount: function (modalEl, form) {
                var usual = form.querySelector('input[name="usualRatio"]');
                var exam = form.querySelector('input[name="examRatio"]');
                if (usual && exam) {
                    usual.addEventListener('input', function () {
                        if (usual.value === '') return;
                        var value = Number(usual.value);
                        if (!isNaN(value) && value >= 0 && value <= 100) {
                            exam.value = String(Math.round((100 - value) * 10) / 10);
                        }
                    });
                }
            }
        });
    }

    /* ---------------- Grade entry ---------------- */

    function parseScore(raw, label) {
        if (raw === null || raw === undefined) return null;
        var text = String(raw).trim();
        if (text === '') return null;
        var value = Number(text);
        if (isNaN(value) || !isFinite(value) || value < 0 || value > 100) {
            throw new Error(label + '必须是 0 到 100 之间的数字');
        }
        return Math.round(value * 100) / 100;
    }

    function parseScoreLoose(raw) {
        try {
            return parseScore(raw, '成绩');
        } catch (err) {
            return null;
        }
    }

    function calcPreview(usual, exam, usualRatio, examRatio) {
        if (usual === null || exam === null) return null;
        var total = Math.round(((usual * usualRatio + exam * examRatio) / 100 + 1e-9) * 10) / 10;
        var value = total;
        var gradePoint;
        if (value >= 90) gradePoint = 4.0;
        else if (value >= 85) gradePoint = 3.7;
        else if (value >= 82) gradePoint = 3.3;
        else if (value >= 78) gradePoint = 3.0;
        else if (value >= 75) gradePoint = 2.7;
        else if (value >= 72) gradePoint = 2.3;
        else if (value >= 68) gradePoint = 2.0;
        else if (value >= 64) gradePoint = 1.5;
        else if (value >= 60) gradePoint = 1.0;
        else gradePoint = 0.0;
        var letter = value >= 90 ? 'A' : (value >= 80 ? 'B' : (value >= 70 ? 'C' : (value >= 60 ? 'D' : 'F')));
        return { total: total, gradePoint: gradePoint, letter: letter };
    }

    async function renderGradeEntry(offeringId) {
        setPageMeta('成绩管理', '成绩录入', '正在加载教学班成绩单…');
        setActiveNav('offerings');
        view.innerHTML = UI.loadingState('正在加载成绩单…');
        try {
            var data = await API.get('/offerings/' + offeringId + '/grades');
            var offering = data.offering;
            var grades = data.grades || [];
            var locked = grades.some(function (row) { return row.status === 'PUBLISHED'; });
            var canEdit = !locked && grades.length > 0;
            var admin = state.user.role === 'ADMIN';
            var title = locked ? '成绩详情' : '成绩录入';
            setPageMeta('成绩管理', title, offering.courseName + ' · ' + offering.className);

            var rowsHtml = grades.map(function (row, index) {
                var disabled = locked || row.status === 'PUBLISHED' ? ' disabled' : '';
                return '<tr data-grade-id="' + row.id + '">' +
                    '<td class="cell-muted">' + (index + 1) + '</td>' +
                    '<td><span class="cell-code">' + esc(row.studentNo) + '</span></td>' +
                    '<td><span class="cell-main">' + esc(row.studentName) + '</span></td>' +
                    '<td><input class="score-input" type="number" min="0" max="100" step="0.1" data-field="usual" value="' + (row.usualScore === null ? '' : esc(row.usualScore)) + '" aria-label="' + esc(row.studentName) + '平时成绩"' + disabled + '></td>' +
                    '<td><input class="score-input" type="number" min="0" max="100" step="0.1" data-field="exam" value="' + (row.examScore === null ? '' : esc(row.examScore)) + '" aria-label="' + esc(row.studentName) + '期末成绩"' + disabled + '></td>' +
                    '<td><span class="score-total' + (row.totalScore === null || row.totalScore === undefined ? ' pending' : '') + '" data-total>' + UI.scoreText(row.totalScore) + '</span></td>' +
                    '<td><span data-point>' + (row.gradePoint === null || row.gradePoint === undefined ? '—' : UI.scoreText(row.gradePoint, 1)) + '</span></td>' +
                    '<td><span data-letter>' + (row.letterGrade ? UI.badge(row.letterGrade, UI.letterTone(row.letterGrade)) : '—') + '</span></td>' +
                    '<td>' + (row.status === 'PUBLISHED' ? UI.badge('已发布', 'green') : UI.badge('草稿', 'amber')) + '</td>' +
                    '</tr>';
            }).join('');

            var actions = '';
            if (canEdit) {
                actions = '<button class="btn ghost" id="saveDraftBtn">' + icon('save', 16) + '保存草稿</button>' +
                    '<button class="btn primary" id="publishBtn">' + icon('checkCircle', 16) + '发布成绩</button>';
            } else if (locked && admin) {
                actions = '<button class="btn danger-ghost" id="unpublishBtn">' + icon('unlock', 16) + '撤回发布</button>';
            }

            var banner = '';
            if (locked) {
                banner = '<div class="lock-banner">' + icon('lock', 17) + '<span>成绩已发布，学生可在“我的成绩”中查看。' +
                    (admin ? '如需更正，请先撤回发布并重新编辑。' : '如需更正，请联系管理员撤回发布。') + '</span></div>';
            } else if (grades.length === 0) {
                banner = '<div class="lock-banner warning">' + icon('alert', 17) + '<span>该教学班暂无学生，无法录入或发布成绩。请先为该班级添加学生，再返回这里。</span></div>';
            } else {
                banner = '<div class="lock-banner warning">' + icon('info', 17) + '<span>当前为草稿状态，成绩仅教师和管理员可见。请完成全部学生的平时与期末成绩后发布。</span></div>';
            }

            var tableHtml = grades.length === 0
                ? UI.emptyState('users', '暂无学生', '该教学班还没有学生，添加学生后再来录入成绩。', '')
                : '<div class="table-wrap"><table class="table score-table">' +
                '<thead><tr><th>#</th><th>学号</th><th>姓名</th><th>平时成绩</th><th>期末成绩</th><th>总评</th><th>绩点</th><th>等级</th><th>状态</th></tr></thead>' +
                '<tbody id="scoreTbody">' + rowsHtml + '</tbody></table></div>';

            view.innerHTML = '<div class="page-enter">' +
                '<a class="back-link" href="#/offerings">' + icon('arrowLeft', 15) + '返回教学班</a>' +
                '<section class="card">' +
                '<div class="sheet-header">' +
                '<div><div class="page-eyebrow">' + esc(offering.semesterName) + (Number(offering.semesterCurrent) === 1 ? ' · 当前学期' : '') + '</div>' +
                '<h2 class="sheet-title">' + esc(offering.courseName) + '</h2>' +
                '<p class="sheet-subtitle">' + esc(offering.className) + ' · ' + esc(offering.majorName) + ' · ' + esc(offering.teacherName) + '</p></div>' +
                '<div class="sheet-actions">' + gradeStatusBadge(offering.gradeStatus) + actions + '</div>' +
                '</div>' +
                '<div class="info-grid">' +
                '<div class="info-item"><div class="info-label">课程代码</div><div class="info-value">' + esc(offering.courseCode) + '</div></div>' +
                '<div class="info-item"><div class="info-label">班级</div><div class="info-value">' + esc(offering.classCode) + ' · ' + esc(offering.className) + '</div></div>' +
                '<div class="info-item"><div class="info-label">成绩比例</div><div class="info-value">平时 ' + UI.creditText(offering.usualRatio) + '% / 期末 ' + UI.creditText(offering.examRatio) + '%</div></div>' +
                '<div class="info-item"><div class="info-label">学分</div><div class="info-value">' + UI.creditText(offering.credit) + ' 学分</div></div>' +
                '</div>' +
                banner +
                tableHtml +
                (grades.length > 0 ? '<div class="sheet-footer"><div class="sheet-footer-note">' + icon('info', 15) +
                    '<span>总评 = 平时 × ' + UI.creditText(offering.usualRatio) + '% + 期末 × ' + UI.creditText(offering.examRatio) +
                    '%，绩点按 4.0 制自动计算。已录入 <strong id="gradedCount">' + grades.filter(function (row) { return row.usualScore !== null && row.examScore !== null; }).length + '</strong> / ' + grades.length + ' 人</span></div>' +
                    '<div class="score-legend">' + icon(locked ? 'lock' : 'save', 14) + (locked ? '成绩已锁定' : '草稿可反复保存') + '</div></div>' : '') +
                '</section></div>';

            bindGradeEntryEvents(offering, grades, locked, canEdit);
            if (canEdit) refreshPublishState(offering, grades.length);
        } catch (err) {
            showPageError(err, function () { renderGradeEntry(offeringId); });
        }
    }

    function bindGradeEntryEvents(offering, grades, locked, canEdit) {
        var tbody = $('scoreTbody');
        if (!tbody) return;

        function rowOf(input) {
            return input.closest('tr');
        }

        function updatePreview(row) {
            var usualInput = row.querySelector('[data-field="usual"]');
            var examInput = row.querySelector('[data-field="exam"]');
            var usual = parseScoreLoose(usualInput.value);
            var exam = parseScoreLoose(examInput.value);
            var result = calcPreview(usual, exam, Number(offering.usualRatio), Number(offering.examRatio));
            var totalEl = row.querySelector('[data-total]');
            var pointEl = row.querySelector('[data-point]');
            var letterEl = row.querySelector('[data-letter]');
            totalEl.textContent = result ? result.total.toFixed(1) : '—';
            totalEl.classList.toggle('pending', !result);
            pointEl.textContent = result ? result.gradePoint.toFixed(1) : '—';
            letterEl.innerHTML = result ? UI.badge(result.letter, UI.letterTone(result.letter)) : '—';
        }

        function collected(throwOnInvalid) {
            var items = [];
            var rows = tbody.querySelectorAll('tr[data-grade-id]');
            rows.forEach(function (row, index) {
                var usualInput = row.querySelector('[data-field="usual"]');
                var examInput = row.querySelector('[data-field="exam"]');
                var usual = null;
                var exam = null;
                try {
                    usual = parseScore(usualInput.value, '第 ' + (index + 1) + ' 行平时成绩');
                    exam = parseScore(examInput.value, '第 ' + (index + 1) + ' 行期末成绩');
                } catch (err) {
                    if (throwOnInvalid) throw err;
                }
                items.push({
                    gradeId: Number(row.getAttribute('data-grade-id')),
                    usualScore: usual,
                    examScore: exam
                });
            });
            return items;
        }

        if (canEdit) {
            tbody.addEventListener('input', function (event) {
                var input = event.target.closest('.score-input');
                if (!input) return;
                updatePreview(rowOf(input));
                refreshPublishState(offering, grades.length);
            });
        }

        var saveButton = $('saveDraftBtn');
        if (saveButton) {
            saveButton.addEventListener('click', async function () {
                var items;
                try {
                    items = collected(true);
                } catch (err) {
                    UI.toast(err.message, 'error');
                    return;
                }
                UI.setBusy(saveButton, true, '保存中…');
                try {
                    await API.put('/offerings/' + offering.id + '/grades', { items: items });
                    UI.toast('草稿已保存', 'success');
                    await renderGradeEntry(offering.id);
                } catch (err) {
                    UI.setBusy(saveButton, false);
                    UI.toast(err.message, 'error');
                }
            });
        }

        var publishButton = $('publishBtn');
        if (publishButton) {
            publishButton.addEventListener('click', async function () {
                var items;
                try {
                    items = collected(true);
                } catch (err) {
                    UI.toast(err.message, 'error');
                    return;
                }
                var incomplete = items.filter(function (item) {
                    return item.usualScore === null || item.examScore === null;
                }).length;
                if (incomplete > 0) {
                    UI.toast('还有 ' + incomplete + ' 名学生的成绩未录入完整，不能发布', 'error');
                    return;
                }
                var ok = await UI.confirm({
                    title: '发布成绩',
                    message: '确定发布“' + offering.courseName + ' · ' + offering.className + '”的成绩吗？',
                    detail: '发布后学生即可在“我的成绩”中查询；如需更正，由管理员撤回发布。'
                });
                if (!ok) return;
                UI.setBusy(publishButton, true, '发布中…');
                try {
                    await API.put('/offerings/' + offering.id + '/grades', { items: items });
                    await API.post('/offerings/' + offering.id + '/grades/publish');
                    UI.toast('成绩已发布，学生现在可以查询', 'success');
                    await renderGradeEntry(offering.id);
                } catch (err) {
                    UI.setBusy(publishButton, false);
                    UI.toast(err.message, 'error');
                }
            });
        }

        var unpublishButton = $('unpublishBtn');
        if (unpublishButton) {
            unpublishButton.addEventListener('click', async function () {
                var ok = await UI.confirm({
                    title: '撤回发布',
                    message: '确定撤回该教学班的已发布成绩吗？',
                    detail: '撤回后学生将无法在“我的成绩”中看到这些成绩，您可以重新编辑并再次发布。',
                    confirmText: '确认撤回',
                    danger: true
                });
                if (!ok) return;
                UI.setBusy(unpublishButton, true, '撤回中…');
                try {
                    await API.post('/offerings/' + offering.id + '/grades/unpublish');
                    UI.toast('已撤回发布，成绩恢复为草稿状态', 'success');
                    await renderGradeEntry(offering.id);
                } catch (err) {
                    UI.setBusy(unpublishButton, false);
                    UI.toast(err.message, 'error');
                }
            });
        }
    }

    function refreshPublishState(offering, totalRows) {
        var tbody = $('scoreTbody');
        if (!tbody) return;
        var rows = tbody.querySelectorAll('tr[data-grade-id]');
        var incomplete = 0;
        var graded = 0;
        rows.forEach(function (row) {
            var usual = parseScoreLoose(row.querySelector('[data-field="usual"]').value);
            var exam = parseScoreLoose(row.querySelector('[data-field="exam"]').value);
            if (usual === null || exam === null) {
                incomplete++;
            } else {
                graded++;
            }
        });
        var publishButton = $('publishBtn');
        if (publishButton) {
            publishButton.disabled = incomplete > 0;
            publishButton.title = incomplete > 0 ? '仍有成绩未录入完整，完成后才能发布' : '';
        }
        var countEl = $('gradedCount');
        if (countEl) countEl.textContent = String(graded);
    }

    /* ---------------- Student grades ---------------- */

    async function renderMyGrades() {
        setPageMeta('学生中心', '我的成绩', '查看当前已发布的课程成绩与绩点');
        setActiveNav('my-grades');
        view.innerHTML = UI.loadingState('正在加载成绩单…');
        try {
            if (!state.semesters.length) {
                state.semesters = await API.get('/semesters') || [];
                state.currentSemester = findCurrentSemester();
                updateSemesterPill();
            }
            if (filters.mySemesterId && !state.semesters.some(function (item) { return String(item.id) === String(filters.mySemesterId); })) {
                filters.mySemesterId = '';
            }
            var data = await API.get('/my/grades', { semesterId: filters.mySemesterId });
            var summary = data.summary || {};
            var grades = data.grades || [];
            var user = state.user;
            var semesterOptions = optionsFrom(state.semesters, 'id', 'semesterName', filters.mySemesterId, '全部学期');

            var rows = grades.map(function (grade) {
                return '<tr>' +
                    '<td><span class="term-tag">' + esc(grade.semesterName) + '</span></td>' +
                    '<td><span class="cell-code">' + esc(grade.courseCode) + '</span></td>' +
                    '<td><span class="cell-main">' + esc(grade.courseName) + '</span></td>' +
                    '<td>' + UI.creditText(grade.credit) + '</td>' +
                    '<td>' + UI.scoreText(grade.usualScore) + '</td>' +
                    '<td>' + UI.scoreText(grade.examScore) + '</td>' +
                    '<td><span class="cell-score">' + UI.scoreText(grade.totalScore) + '</span></td>' +
                    '<td>' + UI.scoreText(grade.gradePoint, 1) + '</td>' +
                    '<td>' + (grade.letterGrade ? UI.badge(grade.letterGrade, UI.letterTone(grade.letterGrade)) : '—') + '</td>' +
                    '<td class="cell-muted">' + esc(grade.teacherName) + '</td>' +
                    '</tr>';
            }).join('');

            var passedCount = Number(summary.passedCount || 0);
            var failedCount = Number(summary.failedCount || 0);

            view.innerHTML = '<div class="page-enter">' +
                '<div class="transcript-head">' +
                '<div><div class="page-eyebrow">STUDENT TRANSCRIPT</div>' +
                '<h2>我的成绩单</h2>' +
                '<p class="transcript-sub">仅展示已发布的课程成绩，未发布或草稿状态的成绩不会出现在这里。</p>' +
                '<div class="student-identity">' +
                '<span class="identity-pill">' + icon('user', 14) + esc(user.realName) + '</span>' +
                '<span class="identity-pill">' + icon('shield', 14) + '学号 ' + esc(user.username) + '</span>' +
                (user.majorName ? '<span class="identity-pill">' + icon('book', 14) + esc(user.majorName) + '</span>' : '') +
                (user.className ? '<span class="identity-pill">' + icon('users', 14) + esc(user.className) + '</span>' : '') +
                '</div></div>' +
                '<div class="toolbar-right no-print" style="margin-left:0">' +
                '<select class="select" id="mySemesterFilter" aria-label="按学期筛选">' + semesterOptions + '</select>' +
                '<button class="btn ghost" id="printGradesBtn">' + icon('printer', 16) + '打印成绩单</button>' +
                '</div></div>' +
                '<div class="summary-cards">' +
                '<div class="summary-card"><div class="summary-card-label">加权平均分</div><div class="summary-card-value">' + UI.scoreText(summary.averageScore, 1) + '</div><div class="summary-card-note">按课程学分加权</div></div>' +
                '<div class="summary-card"><div class="summary-card-label">平均绩点</div><div class="summary-card-value">' + UI.scoreText(summary.gpa, 2) + '<small> / 4.0</small></div><div class="summary-card-note">4.0 制，按学分加权</div></div>' +
                '<div class="summary-card"><div class="summary-card-label">已获学分</div><div class="summary-card-value">' + UI.creditText(summary.passedCredits) + '<small> / ' + UI.creditText(summary.totalCredits) + '</small></div><div class="summary-card-note">已修 ' + UI.creditText(summary.totalCredits) + ' 学分</div></div>' +
                '<div class="summary-card"><div class="summary-card-label">通过课程</div><div class="summary-card-value">' + passedCount + '<small> / ' + (summary.courseCount || 0) + '</small></div><div class="summary-card-note">' + (failedCount > 0 ? '有 ' + failedCount + ' 门课程未通过' : '已发布课程全部通过') + '</div></div>' +
                '</div>' +
                '<section class="card transcript-card"><div class="card-head"><div><h3 class="card-title">课程成绩</h3>' +
                '<p class="card-subtitle">' + (filters.mySemesterId ? '当前筛选学期的已发布成绩' : '全部学期的已发布成绩') + ' · 共 ' + grades.length + ' 门</p></div>' +
                '<div class="card-head-actions no-print"><span class="section-note">' + icon('calendar', 14) + '教务系统已发布</span></div></div>' +
                '<div class="table-wrap card-table"><table class="table">' +
                '<thead><tr><th>学期</th><th>课程代码</th><th>课程名称</th><th>学分</th><th>平时</th><th>期末</th><th>总评</th><th>绩点</th><th>等级</th><th>任课教师</th></tr></thead>' +
                '<tbody>' + (rows || '<tr><td colspan="10" class="table-empty">' +
                    UI.emptyState('award', '暂无已发布成绩', '当前筛选条件下还没有已发布的成绩。可以切换学期，或等待任课教师发布成绩。', '') + '</td></tr>') + '</tbody>' +
                '</table></div>' +
                (grades.length > 0 ? '<div class="card-foot"><span class="section-note">' + icon('info', 14) + '总评 = 平时成绩 × 平时比例 + 期末成绩 × 期末比例；绩点按 4.0 制分段计算。</span></div>' : '') +
                '</section></div>';

            $('mySemesterFilter').addEventListener('change', function () {
                filters.mySemesterId = this.value;
                renderMyGrades();
            });
            $('printGradesBtn').addEventListener('click', function () {
                window.print();
            });
        } catch (err) {
            showPageError(err, renderMyGrades);
        }
    }

    /* ---------------- Init ---------------- */

    async function init() {
        view = $('view');
        UI.hydrateIcons();
        bindShell();
        try {
            state.user = await API.get('/auth/me');
        } catch (err) {
            if (String(err.message || '').indexOf('登录已失效') >= 0) return;
            showPageError(err, function () { window.location.reload(); });
            return;
        }
        if (!state.user) {
            window.location.replace('login.html');
            return;
        }
        fillUserShell();
        renderNav();
        try {
            state.semesters = await API.get('/semesters') || [];
        } catch (err) {
            state.semesters = [];
        }
        state.currentSemester = findCurrentSemester();
        updateSemesterPill();
        if (!location.hash) {
            history.replaceState(null, '', defaultRoute());
        }
        route();
    }

    init();
})();
