import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppShell, type AuthenticatedUser, type NavItem } from './AppShell';
import { Badge } from './Badge';
import { Button } from './Button';
import { Card } from './Card';

const user: AuthenticatedUser = {
  userId: 'u_1',
  email: 'kevin@bini59.dev',
  name: 'Kevin Lim',
  avatarUrl: 'https://avatars.githubusercontent.com/u/9919?v=4',
  membership: { role: 'ADMIN', status: 'ACTIVE', joinedAt: '2025-01-01T00:00:00Z' },
};

const Icon = ({ d }: { d: string }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="flex-none"><path d={d} /></svg>;

const bentoNav: NavItem[] = [
  { id: 'overview', label: '개요', href: '#overview', icon: <Icon d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" /> },
  { id: 'users', label: '사용자', href: '#users', badge: <Badge tone="accent">12</Badge>, icon: <Icon d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /> },
  { id: 'apps', label: '연결된 앱', href: '#apps', badge: <Badge tone="ok">4</Badge>, icon: <Icon d="M20 7h-9M14 17H5M17 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6M7 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6" /> },
  { id: 'alerts', label: '보안 알림', href: '#alerts', badge: <Badge tone="warn">2</Badge>, icon: <Icon d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" /> },
  { id: 'settings', label: '설정', href: '#settings', icon: <Icon d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1" /> },
];

const BentoContent = () => (
  <div className="grid gap-4">
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-[20px] bg-panel p-5 shadow-card">
        <div className="text-xs font-medium text-fg-3">활성 사용자</div>
        <div className="mt-2 text-2xl font-bold tracking-tight text-fg">1,284</div>
        <div className="mt-1 text-xs text-ok">+12.4% 지난 주 대비</div>
      </div>
      <div className="rounded-[20px] bg-panel p-5 shadow-card">
        <div className="text-xs font-medium text-fg-3">SSO 세션</div>
        <div className="mt-2 text-2xl font-bold tracking-tight text-fg">418</div>
        <div className="mt-1 text-xs text-fg-2">4개 서비스 연결됨</div>
      </div>
      <div className="rounded-[20px] bg-panel p-5 shadow-card">
        <div className="text-xs font-medium text-fg-3">보안 이벤트</div>
        <div className="mt-2 text-2xl font-bold tracking-tight text-fg">2건</div>
        <div className="mt-1 text-xs text-warn">검토 필요</div>
      </div>
    </div>
    <div className="rounded-[20px] bg-panel p-6 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="m-0 text-base font-semibold text-fg">최근 활동</h2>
          <p className="mt-1 mb-0 text-xs text-fg-3">Floating Dock + Toss Bento 레이아웃 예시</p>
        </div>
        <Badge tone="ok">정상 운영</Badge>
      </div>
      <div className="mt-4 grid gap-2.5">
        {['kevin@bini59.dev · 관리자 로그인', 'auth.bini59.dev · OAuth 클라이언트 갱신', 'tp.bini59.dev · 새 세션 발급'].map((row) => (
          <div key={row} className="rounded-[13px] bg-panel-2 px-3.5 py-2.5 text-[13px] text-fg-2">{row}</div>
        ))}
      </div>
    </div>
  </div>
);

const meta = {
  title: 'Components/AppShell',
  component: AppShell,
  parameters: { layout: 'fullscreen' },
  // Storybook iframe.html 은 <base target="_parent"> 라서 '#foo' 링크가 매니저 창 전체를 이동시킨다. 스토리에선 해시 링크 기본 동작만 차단 (버블은 유지 → drawer 닫힘 로직 정상).
  decorators: [(Story) => <div onClickCapture={(e) => { if ((e.target as HTMLElement).closest('a[href^="#"]')) e.preventDefault(); }}><Story /></div>],
  args: {
    brand: { mark: 'A', name: 'Auth Admin', host: 'bini59.dev' },
    nav: [
      { id: 'overview', label: '개요', href: '#overview' },
      { id: 'users', label: '사용자', href: '#users' },
      { id: 'apps', label: '앱', href: '#apps' },
      { id: 'settings', label: '설정', href: '#settings' },
    ],
    activeId: 'users',
    user,
    onLogout: () => alert('logout'),
    crumb: <><span>Auth Admin</span><span>/</span><strong>사용자</strong></>,
    children: <Card title="사용자">본문</Card>,
  },
} satisfies Meta<typeof AppShell>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Floating Dock + Toss Bento 쇼케이스 (Light, 배지 + 사이드바 프로필 + 하단 소프트 카드). */
export const FloatingDockBento: Story = {
  args: {
    navLabel: 'Workspace',
    nav: bentoNav,
    activeId: 'users',
    profilePlacement: 'sidebar',
    sidebarFoot: (
      <div className="flex items-center justify-between rounded-[13px] bg-panel-2 px-3 py-2 text-xs text-fg-2">
        <span>클러스터 상태</span>
        <Badge tone="ok">정상</Badge>
      </div>
    ),
    topbarActions: <Button size="sm">사용자 초대</Button>,
    crumb: <><span>Auth Admin</span><span>/</span><strong>사용자</strong></>,
    children: <BentoContent />,
  },
};

/** Floating Dock + Toss Bento 쇼케이스 (Dark). */
export const FloatingDockBentoDark: Story = {
  ...FloatingDockBento,
  globals: { theme: 'dark' },
};

export const NoUser: Story = { args: { user: null } };

/** 프로필을 톱바 대신 왼쪽 아래 사이드바에 둔다. 메뉴는 위로 열린다. */
export const ProfileInSidebar: Story = {
  args: { profilePlacement: 'sidebar' },
  play: async ({ canvasElement }) => {
    const check = (condition: boolean, message: string) => { if (!condition) throw new Error(message); };
    const settle = () => new Promise((resolve) => setTimeout(resolve, 50));
    check(!canvasElement.querySelector('header button[aria-haspopup="menu"]'), '톱바 아바타 없음');
    const trigger = canvasElement.querySelector<HTMLButtonElement>('aside button[aria-haspopup="menu"]')!;
    check(!!trigger, '사이드바 프로필 존재');
    trigger.click();
    await settle();
    check(!!canvasElement.querySelector('aside [role="menu"]'), '메뉴 열림');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
  },
};
export const NoAvatar: Story = { args: { user: { ...user, avatarUrl: null } } };
export const WithActions: Story = { args: { topbarActions: <Button size="sm">새 앱</Button>, sidebarFoot: <Button variant="ghost" size="sm">테마</Button> } };
export const CustomLink: Story = { args: { renderLink: (item, children) => <a href={`#custom-${item.id}`}>{children}</a> } };
export const Mobile: Story = { parameters: { viewport: { defaultViewport: 'mobile1' } }, globals: { viewport: { value: 'mobile1' } } };

export const ProfilePopup: Story = {
  play: async ({ canvasElement }) => {
    const trigger = canvasElement.querySelector<HTMLButtonElement>('button[aria-haspopup="menu"]')!;
    const check = (condition: boolean, message: string) => { if (!condition) throw new Error(message); };
    const settle = () => new Promise((resolve) => setTimeout(resolve, 50));
    trigger.click();
    await settle();
    const menu = canvasElement.querySelector('[role="menu"]')!;
    const items = menu.querySelectorAll<HTMLElement>('[role="menuitem"]');
    check(trigger.getAttribute('aria-expanded') === 'true', 'Profile opens');
    check(document.activeElement === items[0], 'Account center receives focus');
    check(items[0].getAttribute('href') === 'https://auth.bini59.dev/client', 'Account center URL');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    check(document.activeElement === items[1], 'Arrow keys move focus');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    check(!canvasElement.querySelector('[role="menu"]'), 'Escape closes popup');
    check(document.activeElement === trigger, 'Escape restores focus');
    trigger.click();
    await settle();
    canvasElement.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await settle();
    check(!canvasElement.querySelector('[role="menu"]'), 'Outside click closes popup');
    trigger.click();
    await settle();
  },
};

export const WithSubmenus: Story = {
  args: {
    navLabel: 'Platform',
    nav: [
      { id: 'overview', label: '개요', href: '#overview', icon: <Icon d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" /> },
      { id: 'users', label: '사용자', href: '#users', icon: <Icon d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />, children: [
        { id: 'all-users', label: '전체 사용자', href: '#all-users' },
        { id: 'invitations', label: '초대 관리', href: '#invitations' },
      ] },
      { id: 'apps', label: '앱', href: '#apps', icon: <Icon d="M20 7h-9M14 17H5M17 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6M7 14a3 3 0 1 0 0 6 3 3 0 0 0 0-6" /> },
      { id: 'settings', label: '설정', href: '#settings', icon: <Icon d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1" />, children: [
        { id: 'general', label: '일반', href: '#general' },
        { id: 'permissions', label: '권한', href: '#permissions' },
      ] },
    ],
    activeId: 'invitations',
    crumb: <><span>Auth Admin</span><span>/</span><span>사용자</span><span>/</span><strong>초대 관리</strong></>,
    children: <Card title="초대 관리">본문</Card>,
  },
};
export const WithSubmenusCustomLink: Story = {
  args: { ...WithSubmenus.args, renderLink: CustomLink.args!.renderLink },
};


/** 인증 없는 공개 사이트: user/onLogout 생략 → 사이드바 로그아웃, 톱바 아바타 없음. */
export const PublicNoAuth: Story = {
  args: {
    brand: { mark: 'G', name: '원정가고싶다', href: '#home' },
    user: undefined,
    onLogout: undefined,
    crumb: <strong>라이브 캘린더</strong>,
    children: <Card title="라이브 캘린더">본문</Card>,
  },
  play: async ({ canvasElement }) => {
    const check = (condition: boolean, message: string) => { if (!condition) throw new Error(message); };
    check(!canvasElement.querySelector('button[aria-haspopup="menu"]'), '프로필 메뉴 없음');
    check(![...canvasElement.querySelectorAll('button')].some((b) => b.textContent?.includes('로그아웃')), '로그아웃 버튼 없음');
    check(canvasElement.querySelector<HTMLAnchorElement>('a[href="#home"]')?.textContent?.includes('원정가고싶다') === true, '브랜드 링크');
  },
};

/** 880px 미만 drawer. 데스크탑 사이드바가 숨는 구간의 유일한 네비게이션. */
export const MobileDrawer: Story = {
  args: { ...PublicNoAuth.args, nav: WithSubmenus.args!.nav, activeId: 'invitations' },
  parameters: { viewport: { defaultViewport: 'mobile1' } },
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvasElement }) => {
    const check = (condition: boolean, message: string) => { if (!condition) throw new Error(message); };
    const settle = () => new Promise((resolve) => setTimeout(resolve, 50));
    const trigger = canvasElement.querySelector<HTMLButtonElement>('button[aria-label="메뉴 열기"]')!;
    check(!!trigger, '햄버거 버튼 존재');
    trigger.click();
    await settle();
    const drawer = canvasElement.querySelector('[role="dialog"]')!;
    check(!!drawer, 'drawer 열림');
    check(!!drawer.querySelector('[aria-current="page"]'), '활성 항목 표시');
    check(document.body.style.overflow === 'hidden', '배경 스크롤 잠금');
    drawer.querySelector<HTMLAnchorElement>('a[href="#overview"]')!.click();
    await settle();
    check(!canvasElement.querySelector('[role="dialog"]'), '링크 클릭 시 닫힘');
    trigger.click();
    await settle();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    check(!canvasElement.querySelector('[role="dialog"]'), 'Escape 닫힘');
    check(document.body.style.overflow !== 'hidden', '닫히면 스크롤 복구');
  },
};
