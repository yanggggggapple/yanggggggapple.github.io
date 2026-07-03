"use strict";
// ============================================================
//  AI通识·成长营 — 课程详情页 JS
// ============================================================
(function () {
    'use strict';
    const params = new URLSearchParams(window.location.search);
    const courseId = parseInt(params.get('id') || '0', 10);
    const container = document.getElementById('detailContainer');

    function renderError() {
        container.innerHTML = `
            <div class="detail-error">
                <span class="emoji">😅</span>
                <h3>未找到该课程</h3>
                <p>课程 ID 无效或不存在，请返回课程列表重新选择。</p>
                <a href="index.html" class="retry-link">← 返回课程列表</a>
            </div>
        `;
    }

    function renderLoading() {
        container.innerHTML = `
            <div class="detail-loading">
                <span class="emoji">⏳</span>
                <h3>加载中...</h3>
            </div>
        `;
    }

    function renderCourse(course) {
        const ageLabel = getAgeLabel(course.ageGroup);
        const ageCls = getAgeClass(course.ageGroup);
        const careerLabel = getCareerLabel(course.career);
        const careerCls = getCareerClass(course.career);
        const knowledgeHtml = course.knowledge.map(k => '<span class="knowledge-tag">' + k + '</span>').join('');
        let lessonsHtml = '';
        course.lessons.forEach(lesson => {
            const coursewarePath = 'app/' + course.code + '-' + course.title + '/lesson' + lesson.num + '.html';
            lessonsHtml += `
                <div class="detail-lesson-item">
                    <div class="lesson-header">
                        <span class="lesson-num">第${lesson.num}课</span>
                        <span class="lesson-topic">${lesson.topic}</span>
                        <a href="${coursewarePath}" class="lesson-courseware-btn" title="打开课件">📖 课件</a>
                    </div>
                    <div class="lesson-detail">
                        <div><span class="label">🎯 目标</span> ${lesson.goal}</div>
                        <div><span class="label-outcome">📦 成果物</span> ${lesson.outcome}</div>
                    </div>
                </div>
            `;
        });
        container.innerHTML = `
            <div class="detail-main">
                <div class="top-tags">
                    <span class="course-id">${course.code}</span>
                    <span class="age-tag ${ageCls}">${ageLabel}</span>
                    <span class="career-tag ${careerCls}">${careerLabel}</span>
                </div>
                <div class="detail-icon">${course.icon}</div>
                <h1 class="detail-title">${course.title}</h1>
                <div class="detail-meta">
                    <span>📅 ${ageLabel}</span>
                    <span>${careerLabel}</span>
                    <span>⏱ 4小课 × 60分钟</span>
                </div>
                <div class="detail-desc">${course.desc}</div>
                <div class="detail-knowledge">${knowledgeHtml}</div>
                <div class="detail-relation">
                    <strong>🔗 课程关联说明：</strong><br/>
                    ${course.relation}
                </div>
            </div>
            <h2 class="detail-lessons-title">
                📖 小课规划
                <span class="badge">${course.lessons.length}课时 · 每课60分钟</span>
            </h2>
            ${lessonsHtml}
        `;
    }

    // --- 入口 ---
    renderLoading();
    if (isNaN(courseId) || courseId < 1 || courseId > coursesData.length) {
        renderError();
        return;
    }
    const course = coursesData.find(c => c.id === courseId);
    if (!course) {
        renderError();
        return;
    }
    document.title = course.title + ' - AI通识·成长营';
    renderCourse(course);

    // ===== AI 课程助手 =====
    const btnAI = document.getElementById('btnAIAssistant');
    const panel = document.getElementById('aiPanel');
    const btnClose = document.getElementById('btnAIClose');
    const messages = document.getElementById('aiMessages');
    const input = document.getElementById('aiInput');
    const btnSend = document.getElementById('btnAISend');
    let isWaiting = false;

    function buildSystemPrompt() {
        return `你是"AI通识·成长营"的课程助手。
你正在帮助用户了解一门具体的课程。以下是这门课程的完整信息：

【课程信息】
- 课程名称：${course.title}
- 课程编号：${course.code}
- 适用年龄：${getAgeLabel(course.ageGroup)}
- 职业类型：${getCareerLabel(course.career)}
- 课程简介：${course.desc}
- 知识点：${course.knowledge.join('、')}
- 课程关联说明：${course.relation}

【包含 ${course.lessons.length} 个小课】
${course.lessons.map(l => `第${l.num}课：${l.topic}
  目标：${l.goal}
  成果物：${l.outcome}`).join('\n')}

请用亲切、耐心、适合儿童的语气回答用户的问题。
根据上述课程信息回答，如果用户问的问题超出课程范围，可以结合你的知识给出建议。
回答尽量简短清晰，使用emoji让回答更生动。`;
    }

    let systemContext = '';

    function addMessage(text, isUser) {
        const div = document.createElement('div');
        div.className = 'ai-msg ' + (isUser ? 'ai-msg-user' : 'ai-msg-bot');
        div.innerHTML = '<div class="ai-msg-avatar">' + (isUser ? '🧑' : '🤖') + '</div><div class="ai-msg-content">' + text + '</div>';
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    function sendMessage() {
        const text = input.value.trim();
        if (!text || isWaiting) return;
        input.value = '';
        addMessage(text, true);
        isWaiting = true;
        btnSend.disabled = true;
        input.disabled = true;

        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'ai-msg ai-msg-bot';
        loadingDiv.id = 'aiLoading';
        loadingDiv.innerHTML = '<div class="ai-msg-avatar">🤖</div><div class="ai-msg-content">⏳ 思考中...</div>';
        messages.appendChild(loadingDiv);
        messages.scrollTop = messages.scrollHeight;

        fetch('/api/ai/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                messages: [
                    { role: 'user', content: systemContext + '\n\n用户提问：' + text }
                ]
            })
        })
        .then(function(r) { return r.json(); })
        .then(function(data) {
            var loading = document.getElementById('aiLoading');
            if (loading) loading.remove();
            if (data.success && data.reply) {
                addMessage(data.reply, false);
            } else {
                addMessage('😅 我暂时无法回答，请稍后再试。', false);
            }
            isWaiting = false;
            btnSend.disabled = false;
            input.disabled = false;
            input.focus();
        })
        .catch(function() {
            var loading = document.getElementById('aiLoading');
            if (loading) loading.remove();
            addMessage('😅 哎呀，连接出问题了，请稍后再试。', false);
            isWaiting = false;
            btnSend.disabled = false;
            input.disabled = false;
        });
    }

    btnAI.addEventListener('click', function() {
        panel.classList.toggle('hidden');
        if (!panel.classList.contains('hidden') && !systemContext) {
            systemContext = buildSystemPrompt();
            input.focus();
        }
    });
    btnClose.addEventListener('click', function() { panel.classList.add('hidden'); });
    btnSend.addEventListener('click', sendMessage);
    input.addEventListener('keydown', function(e) { if (e.key === 'Enter') sendMessage(); });
})();
