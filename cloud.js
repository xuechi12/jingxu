/* 镜叙 · 云端账号（可选模块）
 *
 * 没配服务器时，这个文件什么都不做，软件完全离线可用。
 * 配了服务器、并且登录了云端账号，才会把「衣橱 / 记录 / 宠物 / 族群 / 会员」同步上去。
 *
 * 换手机：登录同一个号 → 点「从云端恢复」→ 数据回来。
 */
(function () {
  'use strict';

  var BASE_KEY = 'jx_cloud_base';
  var TOK_KEY = 'jx_cloud_tok';
  var REV_KEY = 'jx_cloud_rev';
  var AT_KEY = 'jx_cloud_at';
  var PHONE_KEY = 'jx_cloud_phone';

  /* 要同步的键：只放「记录类」，图片（头像大图）不放，避免几 MB 的包 */
  var SYNC_KEYS = [
    'jx_items', 'jx_wears', 'jx_pet', 'jx_race', 'jx_race_at', 'jx_nick', 'jx_name',
    'jx_call', 'jx_vip', 'jx_plan', 'jx_trial', 'jx_wardrobe_name', 'jx_mymoods',
    'jx_skin', 'jx_city', 'jx_birth', 'jx_avatar', 'jx_cover'
  ];

  var DEFAULT_BASE = ''; /* 上线后端后在这里填，例如 'https://jingxu-api.onrender.com' */

  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }

  function base() { return (ls(BASE_KEY) || DEFAULT_BASE || '').replace(/\/+$/, ''); }
  function token() { return ls(TOK_KEY); }
  function loggedIn() { return !!token() && !!base(); }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  function api(path, opts) {
    opts = opts || {};
    var headers = { 'content-type': 'application/json' };
    if (token()) headers.authorization = 'Bearer ' + token();
    return fetch(base() + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      keepalive: !!opts.keepalive
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        j.__status = r.status;
        return j;
      });
    });
  }

  /* ---------- 快照 ---------- */
  function snapshot() {
    var kv = {};
    SYNC_KEYS.forEach(function (k) {
      var v = ls(k);
      if (v) kv[k] = v;
    });
    return { v: 1, at: Date.now(), kv: kv };
  }

  function applySnapshot(data) {
    if (!data || !data.kv) return false;
    SYNC_KEYS.forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(data.kv, k)) set(k, data.kv[k]);
    });
    return true;
  }

  var lastPushed = '';

  function push(opts) {
    opts = opts || {};
    if (!loggedIn()) return Promise.resolve({ ok: false, error: '没登录' });
    var snap = snapshot();
    var body = JSON.stringify(snap.kv);
    if (!opts.force && body === lastPushed) return Promise.resolve({ ok: true, skipped: true });
    return api('/api/state', {
      method: 'PUT',
      body: { rev: Number(ls(REV_KEY) || 0), data: snap }
    }).then(function (j) {
      if (j.__status === 409) {
        /* 别处改过：谁的时间戳新听谁的 */
        var serverAt = (j.data && j.data.at) || j.updatedAt || 0;
        if (serverAt > (snap.at || 0) && !opts.force) {
          applySnapshot(j.data);
          set(REV_KEY, String(j.rev || 0));
          set(AT_KEY, String(Date.now()));
          toast('云端的更新一些，已经拉下来');
          setTimeout(function () { location.reload(); }, 900);
          return { ok: true, pulled: true };
        }
        set(REV_KEY, String(j.rev || 0));
        return push({ force: true });
      }
      if (!j.ok) return { ok: false, error: j.error || '同步失败' };
      set(REV_KEY, String(j.rev || 0));
      set(AT_KEY, String(Date.now()));
      lastPushed = body;
      renderRow();
      return { ok: true, rev: j.rev };
    }).catch(function (e) {
      return { ok: false, error: '连不上服务器' };
    });
  }

  function pull(opts) {
    opts = opts || {};
    if (!loggedIn()) return Promise.resolve({ ok: false, error: '没登录' });
    return api('/api/state').then(function (j) {
      if (!j.ok) return { ok: false, error: j.error || '拉取失败' };
      set(REV_KEY, String(j.rev || 0));
      if (!j.data) {
        /* 云端还是空的：把本机的推上去 */
        return push({ force: true }).then(function (r) {
          return { ok: true, empty: true, pushed: r };
        });
      }
      var localAt = Number(ls(AT_KEY) || 0);
      var serverAt = j.data.at || j.updatedAt || 0;
      if (!opts.force && localAt && serverAt < localAt) {
        /* 本机更新：先推上去，别用旧覆盖新 */
        return push({ force: true }).then(function () { return { ok: true, keptLocal: true }; });
      }
      applySnapshot(j.data);
      set(AT_KEY, String(Date.now()));
      if (opts.reload !== false) setTimeout(function () { location.reload(); }, 700);
      return { ok: true, applied: true, rev: j.rev };
    }).catch(function () { return { ok: false, error: '连不上服务器' }; });
  }

  /* 会员：以服务端为准（兑换码在服务端核销，换手机也认） */
  function syncVip() {
    if (!loggedIn()) return Promise.resolve();
    return api('/api/vip').then(function (j) {
      if (!j.ok) return;
      if (j.active && j.vip) {
        set('jx_vip', JSON.stringify({ ok: true, code: j.vip.code || 'cloud', plan: j.vip.plan, until: j.vip.until || 0 }));
      }
    }).catch(function () {});
  }

  function redeem(code) {
    if (!loggedIn()) return Promise.resolve({ ok: false, error: '没登录云端' });
    return api('/api/redeem', { method: 'POST', body: { code: code } }).then(function (j) {
      if (!j.ok) return { ok: false, error: j.error || '这个码对不上' };
      if (j.vip) set('jx_vip', JSON.stringify({ ok: true, code: j.vip.code, plan: j.vip.plan, until: j.vip.until || 0 }));
      push({ force: true });
      return { ok: true, vip: j.vip };
    }).catch(function () { return { ok: false, error: '连不上服务器' }; });
  }

  /* ---------- 登录 / 注册 ---------- */
  function saveSession(j, phone) {
    set(TOK_KEY, j.token);
    set(PHONE_KEY, phone);
    set(REV_KEY, String((j.user && j.user.rev) || 0));
    /* 有账号就算登录状态：换新手机恢复完，不该再被挡在登录页 */
    set('jx_auth', 'member');
    set('jx_in', '1');
  }

  function login(phone, pw) {
    return api('/api/login', { method: 'POST', body: { phone: phone, password: pw } }).then(function (j) {
      if (!j.ok) return j;
      saveSession(j, phone);
      return syncVip().then(function () { return pull({}); }).then(function () { return { ok: true }; });
    }).catch(function () { return { ok: false, error: '连不上服务器' }; });
  }

  function sendCode(phone) {
    return api('/api/sms/send', { method: 'POST', body: { phone: phone } }).then(function (j) {
      return j;
    }).catch(function () { return { ok: false, error: '连不上服务器' }; });
  }

  function register(phone, pw, code, name) {
    return api('/api/register', { method: 'POST', body: { phone: phone, password: pw, code: code, name: name } }).then(function (j) {
      if (!j.ok) return j;
      saveSession(j, phone);
      return push({ force: true }).then(function () { return { ok: true }; });
    }).catch(function () { return { ok: false, error: '连不上服务器' }; });
  }

  function logout() {
    del(TOK_KEY); del(REV_KEY); del(AT_KEY); del(PHONE_KEY);
    lastPushed = '';
    renderRow();
    toast('已退出云端账号 · 本机数据还在');
  }

  /* ---------- 界面 ---------- */
  function fmtAgo(ts) {
    if (!ts) return '还没同步过';
    var d = Math.floor((Date.now() - ts) / 1000);
    if (d < 60) return '刚刚同步';
    if (d < 3600) return Math.floor(d / 60) + ' 分钟前同步';
    if (d < 86400) return Math.floor(d / 3600) + ' 小时前同步';
    return Math.floor(d / 86400) + ' 天前同步';
  }

  function renderRow() {
    var v = document.getElementById('cloudRowVal');
    if (!v) return;
    if (!base()) { v.textContent = '没开'; return; }
    if (!loggedIn()) { v.textContent = '没登录'; return; }
    v.textContent = ls(PHONE_KEY).replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
  }

  function sheet() {
    var sh = document.getElementById('sheet');
    var body = document.getElementById('sheetBody');
    var scrim = document.getElementById('scrim');
    if (!sh || !body) return;
    body.innerHTML = loggedIn() ? sheetLogged() : sheetGuest();
    sh.classList.add('on');
    if (scrim) scrim.classList.add('on');
  }

  function sheetGuest() {
    return '' +
      '<div class="cl">云端账号</div>' +
      '<h3 class="cl-h">换手机，东西不丢</h3>' +
      '<p class="cl-p">本机的记录不会自己跑到云端。登录一个账号，才会把衣橱、每天记的那一套、宠物和族群同步上去；不登录也照常用，只是换手机要自己搬。</p>' +
      (base()
        ? '<p class="cl-srv">连到 ' + base().replace(/^https?:\/\//, '') + '</p>'
        : '<div class="cl-addr"><span>服务器</span><input id="clBase" class="tinput" placeholder="https://你的后端地址" value=""></div>') +
      '<label class="cl-l">手机号<input id="clPhone" class="tinput" inputmode="numeric" maxlength="11" placeholder="11 位手机号"></label>' +
      '<label class="cl-l">密码<input id="clPw" class="tinput" type="password" placeholder="至少 6 位"></label>' +
      '<div class="cl-l">验证码</div>' +
      '<div class="cl-code"><input id="clCode" class="tinput" inputmode="numeric" maxlength="6" placeholder="注册才要填"><button class="btn btn-ghost cl-send" data-cl="send">发验证码</button></div>' +
      '<div class="cl-btns"><button class="btn btn-primary" data-cl="login">登录</button><button class="btn btn-ghost" data-cl="reg">注册</button></div>' +
      '<p class="cl-note">内测期没有真短信：点「发验证码」后，码会直接显示在下面，照填就行。正式上线换短信服务商后这行会消失。</p>' +
      '<p class="cl-note" id="clMsg"></p>';
  }

  function sheetLogged() {
    return '' +
      '<div class="cl">云端账号</div>' +
      '<h3 class="cl-h">已登录 · ' + ls(PHONE_KEY).replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2') + '</h3>' +
      '<p class="cl-p">' + fmtAgo(Number(ls(AT_KEY) || 0)) + '。' + (base() ? base() : '') + '</p>' +
      '<div class="cl-btns"><button class="btn btn-primary" data-cl="push">现在传上去</button><button class="btn btn-ghost" data-cl="pull">从云端恢复</button></div>' +
      '<p class="cl-note">「从云端恢复」会用云端的版本覆盖这台手机。两个手机都在用时，最后改的那台为准。</p>' +
      '<button class="btn btn-text cl-out" data-cl="logout">退出云端账号</button>' +
      '<p class="cl-note" id="clMsg"></p>';
  }

  function msg(t) {
    var m = document.getElementById('clMsg');
    if (m) m.textContent = t;
    else toast(t);
  }

  function onSheetClick(e) {
    var el = e.target.closest('[data-cl]');
    if (!el) return;
    var act = el.dataset.cl;
    /* 任何动作之前先把填的地址存下来，不然第一次点会因为没地址而失败 */
    var addr = (document.getElementById('clBase') || {}).value || '';
    if (addr.trim()) { set(BASE_KEY, addr.trim().replace(/\/+$/, '')); renderRow(); }

    if (act === 'send') {
      var phone = (document.getElementById('clPhone') || {}).value || '';
      msg('正在发…');
      sendCode(phone.trim()).then(function (j) {
        if (!j.ok) return msg(j.error || '发不出去');
        if (j.devCode) {
          var c = document.getElementById('clCode');
          if (c) c.value = j.devCode;
          msg('内测模式：验证码 ' + j.devCode + ' 已经填好');
        } else {
          msg('发了，5 分钟内有效');
        }
      });
      return;
    }
    if (act === 'login' || act === 'reg') {
      var p = ((document.getElementById('clPhone') || {}).value || '').trim();
      var pw = (document.getElementById('clPw') || {}).value || '';
      var code = ((document.getElementById('clCode') || {}).value || '').trim();
      var name = '';
      msg('等一下…');
      var job = act === 'login' ? login(p, pw) : register(p, pw, code, name);
      job.then(function (r) {
        if (!r.ok) return msg(r.error || '没成功');
        closeSheet();
        renderRow();
        toast(act === 'login' ? '登录成功 · 正在同步' : '注册好了 · 正在同步');
        if (window.JXHooks && window.JXHooks.rerender) window.JXHooks.rerender();
      });
      return;
    }
    if (act === 'push') {
      msg('传…');
      push({ force: true }).then(function (r) {
        msg(r.ok ? '传上去了' : (r.error || '失败'));
      });
      return;
    }
    if (act === 'pull') {
      msg('拉…');
      pull({ force: true }).then(function (r) {
        msg(r.ok ? '拿到了，正在刷新' : (r.error || '失败'));
      });
      return;
    }
    if (act === 'logout') {
      logout();
      closeSheet();
      renderRow();
    }
  }

  function closeSheet() {
    var sh = document.getElementById('sheet');
    var scrim = document.getElementById('scrim');
    if (sh) sh.classList.remove('on');
    if (scrim) scrim.classList.remove('on');
  }

  /* ---------- 自动同步 ---------- */
  function startAuto() {
    setInterval(function () {
      if (!loggedIn()) return;
      if (document.visibilityState !== 'visible') return;
      push({});
    }, 20000);

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden' && loggedIn()) push({ keepalive: true });
    });
  }

  function boot() {
    renderRow();
    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-cloud="open"]')) { e.preventDefault(); sheet(); return; }
      if (e.target.closest('#sheetBody [data-cl]')) onSheetClick(e);
    });
    startAuto();
    if (loggedIn()) {
      /* 每次打开：先把会员状态对齐，再按需拉数据 */
      syncVip().then(function () {
        pull({ reload: false }).then(function (r) {
          if (r && r.applied && window.JXHooks && window.JXHooks.rerender) window.JXHooks.rerender();
        });
      });
    }
  }

  window.JXCloud = {
    base: base,
    loggedIn: loggedIn,
    push: push,
    pull: pull,
    redeem: redeem,
    login: login,
    register: register,
    sendCode: sendCode,
    logout: logout,
    open: sheet,
    setBase: function (b) { set(BASE_KEY, String(b || '').replace(/\/+$/, '')); renderRow(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
