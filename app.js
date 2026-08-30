/**
 * 할 일 목록 — 빌드 도구 없이 브라우저에서 바로 도는 스크립트.
 * 상태(state)를 고치고 render()를 부르는 단방향 흐름만 쓴다.
 * DOM을 직접 손보면 localStorage와 화면이 어긋나므로 예외를 두지 말 것.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'todos.v1';

  /** @type {{todos: Array<{id: string, text: string, done: boolean, createdAt: number}>, filter: string, editingId: string|null}} */
  var state = {
    todos: load(),
    filter: 'all',
    editingId: null
  };

  var els = {
    form: document.getElementById('new-form'),
    input: document.getElementById('new-input'),
    list: document.getElementById('list'),
    empty: document.getElementById('empty'),
    count: document.getElementById('count'),
    clearDone: document.getElementById('clear-done'),
    filterBtns: Array.prototype.slice.call(document.querySelectorAll('.filters__btn'))
  };

  /* ── 저장소 ───────────────────────────────────────────────
     사생활 보호 모드나 저장 공간 초과에서 localStorage는 그냥 던진다.
     읽기·쓰기 양쪽을 try/catch로 감싸 앱이 멈추지 않게 한다. */

  function load() {
    var raw;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return [];
    }
    if (!raw) return [];

    var parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      return []; // 손상된 값이면 버리고 빈 목록으로 시작한다.
    }
    if (!Array.isArray(parsed)) return [];

    // 저장된 값은 사용자가 직접 고칠 수 있으므로 모양을 믿지 않고 걸러 담는다.
    return parsed
      .filter(function (t) { return t && typeof t.text === 'string'; })
      .map(function (t) {
        return {
          id: typeof t.id === 'string' ? t.id : newId(),
          text: t.text,
          done: t.done === true,
          createdAt: typeof t.createdAt === 'number' ? t.createdAt : Date.now()
        };
      });
  }

  function save() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.todos));
    } catch (e) {
      // 저장에 실패해도 화면 조작은 계속 되게 둔다.
    }
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function find(id) {
    for (var i = 0; i < state.todos.length; i++) {
      if (state.todos[i].id === id) return state.todos[i];
    }
    return null;
  }

  /* ── 상태 변경 ────────────────────────────────────────── */

  function commit() {
    save();
    render();
  }

  function add(text) {
    state.todos.push({ id: newId(), text: text, done: false, createdAt: Date.now() });
    commit();
  }

  function toggle(id) {
    var todo = find(id);
    if (!todo) return;
    todo.done = !todo.done;
    commit();
  }

  function remove(id) {
    state.todos = state.todos.filter(function (t) { return t.id !== id; });
    if (state.editingId === id) state.editingId = null;
    commit();
  }

  function rename(id, text) {
    var todo = find(id);
    state.editingId = null;
    if (!todo) return commit();
    if (text === '') return remove(id); // 내용을 다 지우면 삭제로 본다.
    todo.text = text;
    commit();
  }

  function clearDone() {
    state.todos = state.todos.filter(function (t) { return !t.done; });
    commit();
  }

  function visible() {
    return state.todos.filter(function (t) {
      if (state.filter === 'active') return !t.done;
      if (state.filter === 'done') return t.done;
      return true;
    });
  }

  /* ── 렌더링 ──────────────────────────────────────────────
     사용자가 입력한 문자열은 반드시 textContent 로만 넣는다.
     innerHTML 로 바꾸면 입력한 태그가 그대로 실행된다. */

  function render() {
    var items = visible();

    els.list.textContent = '';
    items.forEach(function (todo) {
      els.list.appendChild(state.editingId === todo.id ? editRow(todo) : row(todo));
    });

    var left = state.todos.filter(function (t) { return !t.done; }).length;
    var doneCount = state.todos.length - left;

    els.count.textContent = state.todos.length === 0
      ? ''
      : '전체 ' + state.todos.length + '개 · 남은 할 일 ' + left + '개';

    els.clearDone.disabled = doneCount === 0;
    els.clearDone.hidden = state.todos.length === 0;

    els.empty.hidden = items.length > 0;
    els.empty.textContent = state.todos.length === 0
      ? '아직 할 일이 없습니다. 위에 입력해 추가하세요.'
      : (state.filter === 'active' ? '진행 중인 할 일이 없습니다.' : '완료한 할 일이 없습니다.');

    els.filterBtns.forEach(function (btn) {
      btn.setAttribute('aria-selected', String(btn.dataset.filter === state.filter));
    });

    if (state.editingId) {
      var input = els.list.querySelector('.edit__input');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
  }

  function row(todo) {
    var li = document.createElement('li');
    li.className = 'item' + (todo.done ? ' item--done' : '');
    li.dataset.id = todo.id;

    var check = document.createElement('input');
    check.type = 'checkbox';
    check.className = 'item__check';
    check.checked = todo.done;
    check.dataset.action = 'toggle';
    check.setAttribute('aria-label', todo.text + ' 완료 표시');

    var text = document.createElement('span');
    text.className = 'item__text';
    text.dataset.action = 'edit';
    text.title = '더블클릭해서 수정';
    text.textContent = todo.text;

    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'item__delete';
    del.dataset.action = 'delete';
    del.textContent = '×';
    del.setAttribute('aria-label', todo.text + ' 삭제');

    li.append(check, text, del);
    return li;
  }

  function editRow(todo) {
    var li = document.createElement('li');
    li.className = 'item';
    li.dataset.id = todo.id;

    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit__input';
    input.value = todo.text;
    input.maxLength = 200;
    input.setAttribute('aria-label', '할 일 수정');

    var cancelled = false;

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        input.blur(); // blur 핸들러가 저장을 맡는다.
      } else if (e.key === 'Escape') {
        cancelled = true;
        state.editingId = null;
        render();
      }
    });

    input.addEventListener('blur', function () {
      if (cancelled || state.editingId !== todo.id) return;
      rename(todo.id, input.value.trim());
    });

    li.appendChild(input);
    return li;
  }

  /* ── 이벤트 ──────────────────────────────────────────────
     목록은 매번 새로 그리므로 항목마다 리스너를 달지 않고 위임한다. */

  els.form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = els.input.value.trim();
    if (!text) return;
    add(text);
    els.input.value = '';
    els.input.focus();
  });

  els.list.addEventListener('click', function (e) {
    var target = e.target.closest('[data-action]');
    if (!target) return;
    var id = target.closest('.item').dataset.id;
    if (target.dataset.action === 'delete') remove(id);
  });

  els.list.addEventListener('change', function (e) {
    var target = e.target.closest('[data-action="toggle"]');
    if (!target) return;
    toggle(target.closest('.item').dataset.id);
  });

  els.list.addEventListener('dblclick', function (e) {
    var target = e.target.closest('[data-action="edit"]');
    if (!target) return;
    state.editingId = target.closest('.item').dataset.id;
    render();
  });

  els.filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.filter = btn.dataset.filter;
      render();
    });
  });

  els.clearDone.addEventListener('click', clearDone);

  // 같은 앱을 연 다른 탭에서 바꾼 내용을 따라간다.
  window.addEventListener('storage', function (e) {
    if (e.key !== STORAGE_KEY) return;
    state.todos = load();
    state.editingId = null;
    render();
  });

  render();
})();
