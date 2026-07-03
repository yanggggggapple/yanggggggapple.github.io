"use strict";
/**
 * AI通识·成长营 — 互动游戏引擎
 * 共享游戏函数库，供所有课件使用
 */
var Game = (function () {

    // ===== 计分板 =====
    function ScoreBar(containerId, opts) {
        opts = opts || {};
        var el = document.getElementById(containerId);
        if (!el) return null;
        var total = opts.total || 10;
        var correct = 0, done = 0;
        el.innerHTML = '<div class="game-scorebar">'
            + '<div class="gs-score">⭐ <span id="gsNum">0</span>/<span id="gsTotal">' + total + '</span></div>'
            + '<div class="gs-progress"><div class="gs-fill" id="gsFill" style="width:0%"></div></div>'
            + '<div class="gs-status" id="gsStatus">继续加油！</div>'
            + '</div>';
        var numEl = document.getElementById('gsNum');
        var fillEl = document.getElementById('gsFill');
        var statusEl = document.getElementById('gsStatus');
        return {
            addCorrect: function () { correct++; done++; this.update(); },
            addWrong: function () { done++; this.update(); },
            update: function () {
                if (numEl) numEl.textContent = correct;
                if (fillEl) fillEl.style.width = Math.round(done / total * 100) + '%';
                if (statusEl) {
                    if (done >= total) statusEl.textContent = '🎉 完成！' + correct + '/' + total;
                    else if (correct >= total * 0.8) statusEl.textContent = '🔥 太棒了！';
                    else if (correct >= total * 0.5) statusEl.textContent = '💪 继续加油！';
                    else statusEl.textContent = '🤔 再试试！';
                }
            },
            getCorrect: function () { return correct; },
            getDone: function () { return done; },
            isComplete: function () { return done >= total; },
            reset: function () { correct = 0; done = 0; this.update(); }
        };
    }

    // ===== 快速问答 =====
    function quickQuiz(containerId, questions) {
        var el = document.getElementById(containerId);
        if (!el || !questions || !questions.length) return null;
        var idx = 0, score = 0, answered = false;
        var cfg = {
            onComplete: null,
            onAnswer: null
        };

        function render() {
            if (idx >= questions.length) {
                el.innerHTML = '<div class="game-done"><span class="gd-icon">🎉</span>'
                    + '<div class="gd-title">问答完成！</div>'
                    + '<div class="gd-sub">答对 <b>' + score + '</b>/' + questions.length + ' 题'
                    + (score === questions.length ? ' 🌟 全部正确！' : '') + '</div></div>';
                if (cfg.onComplete) cfg.onComplete(score, questions.length);
                return;
            }
            var q = questions[idx];
            answered = false;
            var html = '<div class="game-scorebar"><div class="gs-score">📝 第' + (idx + 1) + '/' + questions.length + '题</div>'
                + '<div class="gs-status">✅ ' + score + ' 正确</div></div>';
            html += '<div style="font-size:16px;font-weight:700;color:var(--ink);margin-bottom:12px;text-align:center;">' + q.q + '</div>';
            html += '<div class="quiz-grid cols-' + Math.min(q.options.length, 2) + '">';
            for (var i = 0; i < q.options.length; i++) {
                html += '<div class="quiz-card" data-idx="' + i + '">'
                    + (q.icons && q.icons[i] ? '<span class="qc-icon">' + q.icons[i] + '</span>' : '')
                    + '<div class="qc-text">' + q.options[i] + '</div></div>';
            }
            html += '</div><div id="qfb" style="text-align:center;font-weight:700;margin-top:10px;min-height:28px;font-size:14px;"></div>';
            html += '<div style="text-align:center;margin-top:10px;"><button class="btn btn-primary" id="qNextBtn" style="display:none;">下一题 →</button></div>';
            el.innerHTML = html;
            var cards = el.querySelectorAll('.quiz-card');
            for (var j = 0; j < cards.length; j++) {
                cards[j].addEventListener('click', (function (ci) {
                    return function () {
                        if (answered) return;
                        answered = true;
                        var fb = document.getElementById('qfb');
                        var correctIdx = q.answer;
                        // highlight correct/wrong
                        for (var k = 0; k < cards.length; k++) {
                            cards[k].classList.remove('selected');
                            if (k === correctIdx) cards[k].classList.add('correct');
                            else if (k === ci && ci !== correctIdx) cards[k].classList.add('wrong');
                            cards[k].style.pointerEvents = 'none';
                        }
                        if (ci === correctIdx) {
                            score++;
                            fb.innerHTML = '✅ ' + (q.feedback || '正确！');
                            fb.style.color = '#27ae60';
                        } else {
                            fb.innerHTML = '❌ ' + (q.wrongFeedback || '再想想哦！');
                            fb.style.color = '#c0392b';
                        }
                        if (cfg.onAnswer) cfg.onAnswer(ci === correctIdx, q);
                        document.getElementById('qNextBtn').style.display = 'inline-block';
                    };
                })(j));
            }
            document.getElementById('qNextBtn').addEventListener('click', function () { idx++; render(); });
        }

        render();
        return cfg;
    }

    // ===== 拖拽分类 =====
    function cardSort(containerId, config) {
        var el = document.getElementById(containerId);
        if (!el || !config) return null;
        var items = config.items || [];
        var zones = config.zones || [];
        var placed = {}; // itemIndex -> zoneIndex
        var correct = 0;
        var total = items.length;
        var answered = false;

        function render() {
            var html = '<div class="game-scorebar"><div class="gs-score">⭐ <span id="csScore">' + correct + '</span>/' + total + '</div>'
                + '<div class="gs-progress"><div class="gs-fill" id="csFill" style="width:' + Math.round(correct / total * 100) + '%"></div></div>'
                + '<div class="gs-status" id="csStatus">将卡片拖到对应区域</div></div>';
            html += '<div class="sort-game">';
            for (var z = 0; z < zones.length; z++) {
                html += '<div class="sort-zone" data-zone="' + z + '"><div class="sz-title">' + zones[z].icon + ' ' + zones[z].label + '</div>';
                // show items already placed in this zone
                for (var key in placed) {
                    if (placed[key] === z) {
                        var it = items[parseInt(key)];
                        html += '<div class="sort-item placed" data-idx="' + key + '">' + (it.icon || '') + ' ' + it.label + '</div>';
                    }
                }
                html += '</div>';
            }
            html += '</div>';
            // pool of unplaced items
            html += '<div class="sort-pool" id="csPool">';
            for (var i = 0; i < items.length; i++) {
                if (placed[i] === undefined) {
                    html += '<div class="sort-item" data-idx="' + i + '">' + (items[i].icon || '') + ' ' + items[i].label + '</div>';
                }
            }
            html += '</div>';
            html += '<div id="csMsg" style="text-align:center;font-weight:700;font-size:14px;min-height:24px;margin-top:8px;"></div>';
            if (correct >= total) {
                html += '<div style="text-align:center;margin-top:10px;"><button class="btn btn-primary" id="csDoneBtn">🎉 完成！继续 →</button></div>';
            }
            el.innerHTML = html;

            // Pool click → place in first empty zone (auto-assign or let user pick)
            var poolItems = el.querySelectorAll('#csPool .sort-item');
            for (var p = 0; p < poolItems.length; p++) {
                poolItems[p].addEventListener('click', function () {
                    if (answered) return;
                    var idx = parseInt(this.getAttribute('data-idx'));
                    // find zone where this item belongs
                    var correctZone = items[idx].zone;
                    if (correctZone === undefined) return;
                    placed[idx] = correctZone;
                    // check if this placement is correct
                    var fb = document.getElementById('csMsg');
                    if (items[idx].zone === correctZone) {
                        correct++;
                        fb.innerHTML = '✅ 正确！' + (items[idx].feedback || '');
                        fb.style.color = '#27ae60';
                    } else {
                        fb.innerHTML = '❌ ' + (items[idx].wrongFeedback || '不对哦，再试试！');
                        fb.style.color = '#c0392b';
                    }
                    render();
                    if (correct >= total) {
                        var doneBtn = document.getElementById('csDoneBtn');
                        if (doneBtn) doneBtn.addEventListener('click', function () {
                            if (config.onComplete) config.onComplete(correct, total);
                        });
                    }
                });
            }

            // Zone items click → return to pool
            var zoneItems = el.querySelectorAll('.sort-zone .sort-item');
            for (var zi = 0; zi < zoneItems.length; zi++) {
                zoneItems[zi].addEventListener('click', function () {
                    var idx = parseInt(this.getAttribute('data-idx'));
                    if (placed[idx] !== undefined) {
                        // only allow removing wrong placements
                        var zoneIdx = placed[idx];
                        if (items[idx].zone !== zoneIdx) {
                            delete placed[idx];
                            render();
                        }
                    }
                });
            }
        }

        render();
        return { reset: function () { placed = {}; correct = 0; render(); } };
    }

    // ===== 翻翻卡记忆 =====
    function flipCard(containerId, cards) {
        var el = document.getElementById(containerId);
        if (!el || !cards || !cards.length) return null;
        var flipped = {}, matched = {}, lock = false, pairs = Math.floor(cards.length / 2);
        var first = null, found = 0;

        // shuffle cards
        var deck = cards.slice();
        for (var i = deck.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp;
        }

        function render() {
            var cols = deck.length <= 8 ? 4 : (deck.length <= 12 ? 4 : 6);
            var html = '<div class="flip-grid cols-' + Math.min(cols, 4) + '">';
            for (var i = 0; i < deck.length; i++) {
                var isFlipped = flipped[i] || matched[i];
                html += '<div class="flip-card' + (isFlipped ? ' flipped' : '') + (matched[i] ? ' matched' : '') + '" data-idx="' + i + '">';
                html += '<div class="fc-inner">';
                html += '<div class="fc-front">❓</div>';
                html += '<div class="fc-back">';
                if (deck[i].icon) html += '<span class="fb-icon">' + deck[i].icon + '</span>';
                if (deck[i].label) html += '<span class="fb-label">' + deck[i].label + '</span>';
                html += '</div></div></div>';
            }
            html += '</div>';
            html += '<div style="text-align:center;font-size:14px;font-weight:600;color:var(--ink3);margin-top:8px;">已配对：' + found + '/' + pairs + '</div>';
            if (found >= pairs) {
                html += '<div class="game-done"><span class="gd-icon">🎉</span><div class="gd-title">全部找到！</div></div>';
            }
            el.innerHTML = html;

            var cardsEl = el.querySelectorAll('.flip-card');
            for (var c = 0; c < cardsEl.length; c++) {
                cardsEl[c].addEventListener('click', function () {
                    if (lock) return;
                    var idx = parseInt(this.getAttribute('data-idx'));
                    if (flipped[idx] || matched[idx]) return;
                    flipped[idx] = true;
                    this.classList.add('flipped');
                    if (first === null) {
                        first = idx;
                    } else {
                        lock = true;
                        if (deck[first].pair === deck[idx].pair) {
                            matched[first] = true;
                            matched[idx] = true;
                            found++;
                            first = null;
                            lock = false;
                            setTimeout(render, 300);
                        } else {
                            var f = first;
                            setTimeout(function () {
                                flipped[f] = false;
                                flipped[idx] = false;
                                render();
                                first = null;
                                lock = false;
                            }, 800);
                        }
                    }
                });
            }
        }

        render();
        return { reset: function () { flipped = {}; matched = {}; first = null; lock = false; found = 0; render(); } };
    }

    // ===== 排序挑战 =====
    function orderChallenge(containerId, items) {
        var el = document.getElementById(containerId);
        if (!el || !items || !items.length) return null;
        var order = [], answered = false;
        // shuffle
        for (var i = 0; i < items.length; i++) order.push(i);
        for (var s = order.length - 1; s > 0; s--) {
            var r = Math.floor(Math.random() * (s + 1));
            var t = order[s]; order[s] = order[r]; order[r] = t;
        }

        function render() {
            var html = '<div class="order-zone">';
            for (var i = 0; i < order.length; i++) {
                var idx = order[i];
                html += '<div class="order-item" data-pos="' + i + '" data-idx="' + idx + '">'
                    + '<span class="oi-num">' + (i + 1) + '</span>'
                    + (items[idx].icon || '') + ' ' + items[idx].label + '</div>';
            }
            html += '</div>';
            html += '<div style="display:flex;gap:8px;justify-content:center;margin-top:10px;flex-wrap:wrap;">';
            html += '<button class="btn btn-primary" id="ocCheckBtn">✅ 检查排序</button>';
            html += '<button class="btn btn-secondary" id="ocResetBtn">🔄 重新打乱</button>';
            html += '</div><div id="ocMsg" style="text-align:center;font-weight:700;font-size:14px;min-height:24px;margin-top:8px;"></div>';
            el.innerHTML = html;

            // Click to swap with next
            var itemsEl = el.querySelectorAll('.order-item');
            for (var j = 0; j < itemsEl.length; j++) {
                itemsEl[j].addEventListener('click', function () {
                    if (answered) return;
                    var pos = parseInt(this.getAttribute('data-pos'));
                    if (pos < items.length - 1) {
                        var tmp = order[pos];
                        order[pos] = order[pos + 1];
                        order[pos + 1] = tmp;
                        render();
                    }
                });
            }

            document.getElementById('ocCheckBtn').addEventListener('click', function () {
                answered = true;
                var correct = 0;
                for (var k = 0; k < order.length; k++) {
                    if (order[k] === k) correct++;
                }
                var itemsEl2 = el.querySelectorAll('.order-item');
                for (var m = 0; m < itemsEl2.length; m++) {
                    var idx = parseInt(itemsEl2[m].getAttribute('data-idx'));
                    itemsEl2[m].classList.add(idx === m ? 'correct' : 'wrong');
                }
                var fb = document.getElementById('ocMsg');
                if (correct === items.length) {
                    fb.innerHTML = '🎉 全部正确！太棒了！';
                    fb.style.color = '#27ae60';
                } else {
                    fb.innerHTML = '💪 对了 ' + correct + '/' + items.length + ' 个，点击卡片交换位置再试！';
                    fb.style.color = '#c0392b';
                    setTimeout(function () { answered = false; }, 1000);
                }
            });

            document.getElementById('ocResetBtn').addEventListener('click', function () {
                for (var r = order.length - 1; r > 0; r--) {
                    var r2 = Math.floor(Math.random() * (r + 1));
                    var t2 = order[r]; order[r] = order[r2]; order[r2] = t2;
                }
                answered = false;
                render();
            });
        }

        render();
    }

    // ===== 知识闯关（总结页用） =====
    function summaryQuiz(containerId, questions, onComplete) {
        var q = questions.slice();
        // shuffle
        for (var i = q.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = q[i]; q[i] = q[j]; q[j] = tmp;
        }
        // pick first 3-4
        var count = Math.min(q.length, 4);
        q = q.slice(0, count);
        var quiz = quickQuiz(containerId, q);
        if (quiz) quiz.onComplete = onComplete;
        return quiz;
    }

    return {
        ScoreBar: ScoreBar,
        quickQuiz: quickQuiz,
        cardSort: cardSort,
        flipCard: flipCard,
        orderChallenge: orderChallenge,
        summaryQuiz: summaryQuiz
    };
})();
