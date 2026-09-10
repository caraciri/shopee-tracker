(() => {
  'use strict';

  const EDIT_STORE = 'meta_shopee_last_edit_v1';
  let editingId = null;

  function parse(value, fallback) {
    try { return value ? JSON.parse(value) : fallback; } catch { return fallback; }
  }

  function rowKey(row) {
    return String(row?.rowId || row?.id || '');
  }

  function getEditMap() {
    return parse(localStorage.getItem(EDIT_STORE), {});
  }

  function saveEditTimestamp(id) {
    if (!id) return;
    const map = getEditMap();
    map[id] = new Date().toISOString();
    localStorage.setItem(EDIT_STORE, JSON.stringify(map));
  }

  function formatDateTime(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
    }).format(date);
  }

  function findTimestamp(entry) {
    const map = getEditMap();
    return map[rowKey(entry)] || entry.updatedAt || '';
  }

  function installCompactActions() {
    if (document.getElementById('compact-actions-style')) return;
    const style = document.createElement('style');
    style.id = 'compact-actions-style';
    style.textContent = `
      #table .btn-edit,
      #table .btn-danger[data-del] {
        width: 28px;
        height: 28px;
        padding: 0 !important;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0 !important;
        line-height: 1;
        vertical-align: middle;
      }
      #table .btn-edit::before {
        content: '\\270E';
        font-size: 16px;
      }
      #table .btn-danger[data-del]::before {
        content: '\\1F5D1';
        font-size: 14px;
      }
      #table .last-edit-inline {
        font-size: 9px;
        color: var(--m);
        margin-top: 3px;
        white-space: nowrap;
        line-height: 1.2;
      }
    `;
    document.head.appendChild(style);
  }

  function removeInputTime() {
    const table = document.querySelector('#table table');
    if (!table) return;
    table.querySelectorAll('tbody tr td:first-child').forEach((cell) => {
      const br = cell.querySelector('br');
      if (!br) return;
      const next = br.nextElementSibling;
      if (next && next.tagName === 'SPAN' && next.style.fontSize === '9px') {
        br.remove();
        next.remove();
      }
    });
  }

  function patchTable() {
    installCompactActions();
    const table = document.querySelector('#table table');
    if (!table) return;
    removeInputTime();
    table.querySelectorAll('.last-edit-inline').forEach((element) => element.remove());

    table.querySelectorAll('tbody tr').forEach((row) => {
      const actionCell = row.lastElementChild;
      const editButton = row.querySelector('[data-edit]');
      if (!actionCell || !editButton) return;
      const entry = parse(editButton.dataset.edit, {});
      const text = formatDateTime(findTimestamp(entry));
      if (!text) return;

      const info = document.createElement('div');
      info.className = 'last-edit-inline';
      info.textContent = 'Edit: ' + text;
      actionCell.appendChild(info);
    });
  }

  document.addEventListener('click', (event) => {
    const editButton = event.target.closest?.('[data-edit]');
    if (editButton) {
      const payload = parse(editButton.dataset.edit, {});
      editingId = rowKey(payload);
      return;
    }

    const updateButton = event.target.closest?.('#btn-add');
    if (updateButton && editingId && updateButton.textContent.trim() === 'Update Data') {
      saveEditTimestamp(editingId);
      requestAnimationFrame(patchTable);
      setTimeout(patchTable, 50);
    }

    if (event.target.closest?.('#btn-cancel-edit')) editingId = null;
  }, true);

  const observer = new MutationObserver(() => requestAnimationFrame(patchTable));
  window.addEventListener('DOMContentLoaded', () => {
    const target = document.getElementById('table');
    if (target) observer.observe(target, { childList: true, subtree: true });
    patchTable();
  });

  if (document.readyState !== 'loading') {
    const target = document.getElementById('table');
    if (target) observer.observe(target, { childList: true, subtree: true });
    patchTable();
  }
})();
