import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from './Command';

const iconProps = {
  width: 15,
  height: 15,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  className: 'flex-none opacity-75',
};

const CalendarIcon = () => (
  <svg {...iconProps}>
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <line x1="16" x2="16" y1="2" y2="6" />
    <line x1="8" x2="8" y1="2" y2="6" />
    <line x1="3" x2="21" y1="10" y2="10" />
  </svg>
);

const FileIcon = () => (
  <svg {...iconProps}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
  </svg>
);

const UserIcon = () => (
  <svg {...iconProps}>
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const SettingsIcon = () => (
  <svg {...iconProps}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
  </svg>
);

const LockIcon = () => (
  <svg {...iconProps}>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const meta = {
  title: 'Components/Command',
  component: Command,
} satisfies Meta<typeof Command>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const [selected, setSelected] = useState<string | null>(null);
    return (
      <div className="grid w-[440px] max-w-[92vw] gap-3">
        <Command>
          <CommandInput placeholder="명령어 또는 메뉴 검색..." />
          <CommandList>
            <CommandEmpty>검색 결과가 없습니다.</CommandEmpty>
            <CommandGroup heading="빠른 작업">
              <CommandItem value="새 문서 만들기" keywords={['new', 'doc', 'create']} onSelect={setSelected}>
                <FileIcon />
                <span>새 문서 만들기</span>
                <CommandShortcut>⌘N</CommandShortcut>
              </CommandItem>
              <CommandItem value="일정 보기" keywords={['calendar', 'schedule']} onSelect={setSelected}>
                <CalendarIcon />
                <span>일정 보기</span>
                <CommandShortcut>⌘D</CommandShortcut>
              </CommandItem>
              <CommandItem value="권한 잠금 (비활성)" keywords={['lock', 'disabled']} disabled onSelect={setSelected}>
                <LockIcon />
                <span>권한 잠금 (비활성)</span>
                <CommandShortcut>⌘L</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="계정 및 설정">
              <CommandItem value="프로필" keywords={['profile', 'account', 'user']} onSelect={setSelected}>
                <UserIcon />
                <span>프로필</span>
                <CommandShortcut>⌘P</CommandShortcut>
              </CommandItem>
              <CommandItem value="환경 설정" keywords={['settings', 'preferences']} onSelect={setSelected}>
                <SettingsIcon />
                <span>환경 설정</span>
                <CommandShortcut>⌘,</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
        <div className="text-xs text-fg-3">
          마지막 선택: <span className="font-medium text-fg-2">{selected ?? '없음'}</span>
        </div>
      </div>
    );
  },
};

export const Dialog: Story = {
  render: () => {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState<string | null>(null);

    const handleSelect = (val: string) => {
      setSelected(val);
      setOpen(false);
    };

    return (
      <div className="grid justify-items-center gap-3">
        <Button onClick={() => setOpen(true)}>
          <span>명령 팔레트 열기</span>
          <kbd className="rounded-sm border border-line bg-panel-2 px-1.5 py-0.5 font-mono text-[11px] leading-none text-fg-2">⌘K</kbd>
        </Button>
        <div className="text-xs text-fg-3">
          단축키 <kbd className="rounded-sm border border-line bg-panel-2 px-1 py-0.5 font-mono text-[11px] text-fg-2">⌘K</kbd> 또는{' '}
          <kbd className="rounded-sm border border-line bg-panel-2 px-1 py-0.5 font-mono text-[11px] text-fg-2">Ctrl+K</kbd>로도 열 수 있습니다.
        </div>
        {selected && (
          <div className="text-xs text-fg-2">
            실행된 명령: <span className="font-medium text-accent">{selected}</span>
          </div>
        )}
        <CommandDialog open={open} onOpenChange={setOpen} shortcut>
          <CommandInput placeholder="실행할 명령을 입력하세요..." />
          <CommandList>
            <CommandEmpty>일치하는 명령이 없습니다.</CommandEmpty>
            <CommandGroup heading="이동">
              <CommandItem value="대시보드" keywords={['dashboard', 'home']} onSelect={handleSelect}>
                <CalendarIcon />
                <span>대시보드</span>
                <CommandShortcut>G D</CommandShortcut>
              </CommandItem>
              <CommandItem value="문서 목록" keywords={['docs', 'files']} onSelect={handleSelect}>
                <FileIcon />
                <span>문서 목록</span>
                <CommandShortcut>G F</CommandShortcut>
              </CommandItem>
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="설정">
              <CommandItem value="프로필 편집" keywords={['profile', 'user']} onSelect={handleSelect}>
                <UserIcon />
                <span>프로필 편집</span>
                <CommandShortcut>⌘P</CommandShortcut>
              </CommandItem>
              <CommandItem value="환경 설정" keywords={['settings']} onSelect={handleSelect}>
                <SettingsIcon />
                <span>환경 설정</span>
                <CommandShortcut>⌘,</CommandShortcut>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandDialog>
      </div>
    );
  },
};

export const Empty: Story = {
  render: () => (
    <div className="w-[440px] max-w-[92vw]">
      <Command defaultValue="존재하지 않는 명령어">
        <CommandInput placeholder="명령어 검색..." />
        <CommandList>
          <CommandEmpty>검색 결과가 없습니다.</CommandEmpty>
          <CommandGroup heading="빠른 작업">
            <CommandItem value="새 문서 만들기">
              <FileIcon />
              <span>새 문서 만들기</span>
            </CommandItem>
            <CommandItem value="환경 설정">
              <SettingsIcon />
              <span>환경 설정</span>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </div>
  ),
};
