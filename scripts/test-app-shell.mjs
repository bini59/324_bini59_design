import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const server = await createServer({ server: { middlewareMode: true } });
try {
  const { AppShell, Sidebar, Topbar } = await server.ssrLoadModule('/src/components/AppShell.tsx');

  for (const custom of [false, true]) {
    const html = renderToStaticMarkup(createElement(Sidebar, {
      brand: { mark: 'A', name: 'Admin' },
      nav: [
        {
          id: 'users',
          label: 'Users',
          badge: createElement('span', { 'data-badge': 'users' }, '12'),
          children: [
            { id: 'invites', label: 'Invites', href: '#invites', badge: createElement('span', { 'data-badge': 'invites' }, '3') },
          ],
        },
        { id: 'empty', label: 'Empty', badge: false, children: [] },
      ],
      activeId: 'invites',
      onLogout() {},
      renderLink: custom ? (item, children) => createElement('a', { href: item.href }, children) : undefined,
    }));

    assert.equal((html.match(/aria-current="page"/g) ?? []).length, 1);
    assert.match(html, /<a[^>]*href="#invites"[^>]*aria-current="page"/);
    assert.match(html, /bg-accent-soft text-accent font-semibold/);
    assert.match(html, /rounded-\[20px\].*bg-panel.*shadow-card/);
    assert.match(html, /sticky top-3\.5/);
    assert.match(html, /h-\[calc\(100vh-28px\)\]/);
    assert.doesNotMatch(html, /\bborder-r\b/);
    assert.doesNotMatch(html, /\bborder-b\b/);
    assert.match(html, /min-h-10.*rounded-\[11px\].*px-3 py-2/);
    assert.match(html, /ml-3\.5 border-l border-line pl-2\.5/);
    assert.match(html, /data-badge="users"/);
    assert.match(html, /data-badge="invites"/);
    assert.doesNotMatch(html, /<span class="flex-none"><\/span>/);
    assert.equal((html.match(/<ul /g) ?? []).length, 2);
  }

  // 경량 Topbar: border-b 제거 확인
  const topbarHtml = renderToStaticMarkup(createElement(Topbar, { crumb: 'Dashboard' }));
  assert.doesNotMatch(topbarHtml, /\bborder-b\b/);
  assert.match(topbarHtml, /bg-bg/);

  // profilePlacement="sidebar": 소프트 카드 스타일 및 톱바 아바타 생략 확인
  const sidebarProfileHtml = renderToStaticMarkup(createElement(AppShell, {
    brand: { mark: 'A', name: 'Admin' },
    nav: [{ id: 'home', label: 'Home', href: '#home' }],
    activeId: 'home',
    user: { userId: 'u_1', email: 'kevin@bini59.dev', name: 'Kevin', avatarUrl: null, membership: null },
    onLogout() {},
    profilePlacement: 'sidebar',
    crumb: 'Home',
    children: createElement('div', null, 'Body'),
  }));
  assert.match(sidebarProfileHtml, /rounded-\[13px\].*bg-panel-2/);
  assert.equal((sidebarProfileHtml.match(/aria-haspopup="menu"/g) ?? []).length, 1);

  // 공개 사이트(user/onLogout 생략): 프로필 메뉴 및 로그아웃 버튼 없음
  const publicHtml = renderToStaticMarkup(createElement(AppShell, {
    brand: { mark: 'G', name: 'Public', href: '#home' },
    nav: [{ id: 'home', label: 'Home', href: '#home' }],
    activeId: 'home',
    crumb: 'Home',
    children: createElement('div', null, 'Body'),
  }));
  assert.doesNotMatch(publicHtml, /aria-haspopup="menu"/);
  assert.doesNotMatch(publicHtml, /로그아웃/);

  console.log('AppShell: floating dock, badges, borderless topbar, sidebar profile and public mode passed');
} finally {
  await server.close();
}
