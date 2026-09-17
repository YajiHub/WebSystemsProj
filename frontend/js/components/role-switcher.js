/**
 * Role Switcher Component — Document Access Management System (DAMS)
 * 1-Click evaluator persona switcher for portfolio walkthroughs.
 */

import { DEMO_USERS } from '../data/fixtures.js';
import { AppState } from '../state.js';

export function initRoleSwitcher() {
  const container = document.getElementById('role-switcher-container');
  if (!container) return;

  function render() {
    const { currentUser } = AppState.getState();

    container.innerHTML = `
      <div class="role-switcher-trigger" id="role-dropdown-btn" title="Click to test as different user role">
        <div class="user-avatar-tiny">${currentUser.avatarText}</div>
        <div class="role-text-wrap">
          <div class="role-user-name">${currentUser.name}</div>
          <div class="role-title-badge">${currentUser.role.toUpperCase()} (L${currentUser.clearanceLevel})</div>
        </div>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="m6 9 6 6 6-6"/>
        </svg>
      </div>

      <div class="role-dropdown-menu" id="role-dropdown-menu" style="display: none; position: absolute; right: 0; top: 110%; width: 290px; background: var(--surface-card); border: 1px solid var(--border-strong); border-radius: var(--radius-lg); box-shadow: var(--shadow-lg); padding: var(--space-2); z-index: 60;">
        <div style="padding: 8px 12px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); border-bottom: 1px solid var(--border-subtle);">
          Switch Evaluator Persona
        </div>
        ${DEMO_USERS.map(user => `
          <div class="role-option-item ${user.id === currentUser.id ? 'active' : ''}" data-user-id="${user.id}" style="display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: var(--radius-md); cursor: pointer; transition: background 150ms; margin-top: 4px; ${user.id === currentUser.id ? 'background: var(--brand-primary-light);' : ''}">
            <div class="user-avatar-tiny" style="${user.id === currentUser.id ? 'box-shadow: 0 0 8px var(--brand-primary);' : 'background: var(--bg-subtle); color: var(--text-secondary);'}">${user.avatarText}</div>
            <div style="flex: 1; line-height: 1.2;">
              <div style="font-size: 13px; font-weight: 600; color: var(--text-primary);">${user.name}</div>
              <div style="font-size: 11px; color: var(--text-muted);">${user.title}</div>
              <div style="font-size: 10px; font-weight: 700; color: var(--brand-primary); margin-top: 2px;">
                ${user.role.toUpperCase()} • Clearance Level ${user.clearanceLevel}
              </div>
            </div>
            ${user.id === currentUser.id ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--brand-primary)" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>` : ''}
          </div>
        `).join('')}
      </div>
    `;

    // Dropdown toggle
    const btn = document.getElementById('role-dropdown-btn');
    const menu = document.getElementById('role-dropdown-menu');

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isVisible = menu.style.display === 'block';
      menu.style.display = isVisible ? 'none' : 'block';
    });

    // Option items click
    menu.querySelectorAll('.role-option-item').forEach(el => {
      el.addEventListener('click', () => {
        const userId = parseInt(el.getAttribute('data-user-id'), 10);
        const selected = DEMO_USERS.find(u => u.id === userId);
        if (selected) {
          AppState.setCurrentUser(selected);
          menu.style.display = 'none';
        }
      });
    });
  }

  // Close dropdown on outside click
  document.addEventListener('click', () => {
    const menu = document.getElementById('role-dropdown-menu');
    if (menu) menu.style.display = 'none';
  });

  AppState.subscribe((state, changedKeys) => {
    if (changedKeys.includes('currentUser')) {
      render();
    }
  });

  render();
}
