import {
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export type CommandFilter = (value: string, search: string, keywords?: string[]) => number | boolean;

export type CommandProps = Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> & {
  /** 제어 모드 검색어 */
  value?: string;
  /** 비제어 모드 초기 검색어 */
  defaultValue?: string;
  /** 검색어 변경 콜백 */
  onValueChange?: (value: string) => void;
  /** 커스텀 필터 함수. 0 또는 false 반환 시 항목 숨김. */
  filter?: CommandFilter;
  /** false면 내장 필터링을 건너뛴다 (서버/외부 필터링용). */
  shouldFilter?: boolean;
  /** ArrowUp/ArrowDown 순환 이동 여부 (기본 true) */
  loop?: boolean;
  /** 접근성 레이블 (listbox aria-label) */
  label?: string;
};

export type CommandDialogProps = Omit<CommandProps, 'title'> & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 다이얼로그 접근성 제목 (기본 '명령 팔레트') */
  title?: string;
  /** true면 ⌘K / Ctrl+K, 문자열이면 해당 키(⌘/Ctrl + key)로 토글 */
  shortcut?: boolean | string;
};

export type CommandInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value?: string;
  onValueChange?: (value: string) => void;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

export type CommandListProps = HTMLAttributes<HTMLDivElement>;

export type CommandGroupProps = HTMLAttributes<HTMLDivElement> & {
  heading?: ReactNode;
};

export type CommandItemProps = Omit<HTMLAttributes<HTMLDivElement>, 'onSelect'> & {
  /** 필터링과 onSelect에 전달되는 값. 생략 시 children 텍스트를 사용. */
  value?: string;
  /** 추가 검색 키워드 */
  keywords?: string[];
  disabled?: boolean;
  onSelect?: (value: string) => void;
};

export type CommandEmptyProps = HTMLAttributes<HTMLDivElement>;

export type CommandSeparatorProps = HTMLAttributes<HTMLDivElement> & {
  /** true면 검색 중에도 구분선을 유지한다. */
  alwaysRender?: boolean;
};

export type CommandShortcutProps = HTMLAttributes<HTMLElement>;

export type UseCommandShortcutOptions = {
  /** 단축키 문자 (기본 'k') */
  key?: string;
  /** 활성화 여부 (기본 true) */
  enabled?: boolean;
};

/** ⌘K / Ctrl+K 단축키로 커맨드 다이얼로그 등을 토글하는 훅. */
export function useCommandShortcut(onToggle: () => void, options?: UseCommandShortcutOptions) {
  const key = (options?.key ?? 'k').toLowerCase();
  const enabled = options?.enabled ?? true;
  const onToggleRef = useRef(onToggle);
  onToggleRef.current = onToggle;

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === key) {
        event.preventDefault();
        onToggleRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [key, enabled]);
}

function defaultFilter(value: string, search: string, keywords?: string[]): number {
  const query = search.trim().toLowerCase();
  if (!query) return 1;
  const haystack = [value, ...(keywords ?? [])].join(' ').toLowerCase();
  const tokens = query.split(/\s+/);
  return tokens.every((token) => haystack.includes(token)) ? 1 : 0;
}

function matchesFilter(filter: CommandFilter, value: string, search: string, keywords?: string[]): boolean {
  const result = filter(value, search, keywords);
  return typeof result === 'number' ? result > 0 : Boolean(result);
}

function extractText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join(' ');
  if (isValidElement<{ children?: ReactNode; 'aria-hidden'?: boolean | 'true' | 'false' }>(node)) {
    if (node.type === CommandShortcut || node.props['aria-hidden'] === true || node.props['aria-hidden'] === 'true') {
      return '';
    }
    return extractText(node.props.children);
  }
  return '';
}

type RegisteredItem = {
  id: string;
  value: string;
  disabled: boolean;
  groupId: string | null;
  elRef: RefObject<HTMLDivElement | null>;
  onSelectRef: RefObject<((value: string) => void) | undefined>;
};

type CommandStore = {
  items: Map<string, RegisteredItem>;
  version: number;
  subscribe: (listener: () => void) => () => void;
  register: (item: RegisteredItem) => () => void;
  getGroupCount: (groupId: string) => number;
};

function createCommandStore(): CommandStore {
  const items = new Map<string, RegisteredItem>();
  const listeners = new Set<() => void>();
  const store: CommandStore = {
    items,
    version: 0,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    register(item) {
      items.set(item.id, item);
      store.version += 1;
      listeners.forEach((l) => l());
      return () => {
        if (items.get(item.id) === item) {
          items.delete(item.id);
          store.version += 1;
          listeners.forEach((l) => l());
        }
      };
    },
    getGroupCount(groupId) {
      let count = 0;
      for (const item of items.values()) {
        if (item.groupId === groupId) count += 1;
      }
      return count;
    },
  };
  return store;
}

function sortByDomOrder(items: RegisteredItem[]): RegisteredItem[] {
  return [...items].sort((a, b) => {
    const elA = a.elRef.current;
    const elB = b.elRef.current;
    if (!elA || !elB || elA === elB) return 0;
    const pos = elA.compareDocumentPosition(elB);
    if (pos & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
    if (pos & Node.DOCUMENT_POSITION_PRECEDING) return 1;
    return 0;
  });
}

type CommandContextValue = {
  search: string;
  setSearch: (value: string) => void;
  filter: CommandFilter;
  shouldFilter: boolean;
  listId: string;
  label: string;
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  store: CommandStore;
  handleCommandKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
};

const CommandContext = createContext<CommandContextValue | null>(null);
const CommandGroupContext = createContext<string | null>(null);

function useCommandContext(component: string): CommandContextValue {
  const ctx = useContext(CommandContext);
  if (!ctx) throw new Error(`${component} must be used within <Command>.`);
  return ctx;
}

export function Command({
  value,
  defaultValue = '',
  onValueChange,
  filter = defaultFilter,
  shouldFilter = true,
  loop = true,
  label = '명령어 목록',
  className = '',
  onKeyDown,
  children,
  ...rest
}: CommandProps) {
  const isControlled = value !== undefined;
  const [internalSearch, setInternalSearch] = useState(defaultValue);
  const search = isControlled ? value : internalSearch;

  const setSearch = useCallback(
    (next: string) => {
      if (!isControlled) setInternalSearch(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  const [store] = useState(createCommandStore);
  const version = useSyncExternalStore(store.subscribe, () => store.version, () => store.version);
  const [activeId, setActiveIdState] = useState<string | null>(null);
  const activeIdRef = useRef<string | null>(activeId);
  activeIdRef.current = activeId;

  const setActiveId = useCallback((next: string | null) => {
    activeIdRef.current = next;
    setActiveIdState(next);
  }, []);

  const prevSearchRef = useRef(search);
  const listId = useId();

  useIsomorphicLayoutEffect(() => {
    const enabled = sortByDomOrder(Array.from(store.items.values()).filter((item) => !item.disabled));
    const searchChanged = prevSearchRef.current !== search;
    prevSearchRef.current = search;

    if (enabled.length === 0) {
      if (activeIdRef.current !== null) setActiveId(null);
      return;
    }

    if (searchChanged || !activeIdRef.current || !enabled.some((item) => item.id === activeIdRef.current)) {
      setActiveId(enabled[0].id);
    }
  }, [version, search, store, setActiveId]);

  const navigate = useCallback(
    (direction: 'next' | 'prev' | 'first' | 'last') => {
      const enabled = sortByDomOrder(Array.from(store.items.values()).filter((item) => !item.disabled));
      if (enabled.length === 0) return;

      const currentIndex = enabled.findIndex((item) => item.id === activeIdRef.current);
      let nextIndex = 0;

      if (direction === 'first') {
        nextIndex = 0;
      } else if (direction === 'last') {
        nextIndex = enabled.length - 1;
      } else if (direction === 'next') {
        if (currentIndex === -1) nextIndex = 0;
        else if (currentIndex + 1 < enabled.length) nextIndex = currentIndex + 1;
        else nextIndex = loop ? 0 : enabled.length - 1;
      } else {
        if (currentIndex === -1) nextIndex = enabled.length - 1;
        else if (currentIndex - 1 >= 0) nextIndex = currentIndex - 1;
        else nextIndex = loop ? enabled.length - 1 : 0;
      }

      const target = enabled[nextIndex];
      setActiveId(target.id);
      target.elRef.current?.scrollIntoView({ block: 'nearest' });
    },
    [loop, store, setActiveId],
  );

  const handleCommandKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.defaultPrevented) return;
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          navigate('next');
          break;
        case 'ArrowUp':
          event.preventDefault();
          navigate('prev');
          break;
        case 'Home':
          event.preventDefault();
          navigate('first');
          break;
        case 'End':
          event.preventDefault();
          navigate('last');
          break;
        case 'Enter': {
          if (event.nativeEvent.isComposing) return;
          const active = activeIdRef.current ? store.items.get(activeIdRef.current) : undefined;
          if (active && !active.disabled) {
            event.preventDefault();
            active.onSelectRef.current?.(active.value);
          }
          break;
        }
      }
    },
    [navigate, store],
  );

  const contextValue = useMemo<CommandContextValue>(
    () => ({
      search,
      setSearch,
      filter,
      shouldFilter,
      listId,
      label,
      activeId,
      setActiveId,
      store,
      handleCommandKeyDown,
    }),
    [search, setSearch, filter, shouldFilter, listId, label, activeId, setActiveId, store, handleCommandKeyDown],
  );

  return (
    <CommandContext.Provider value={contextValue}>
      <div
        className={`flex flex-col overflow-hidden rounded-lg border border-line bg-panel text-fg shadow-panel ${className}`}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          handleCommandKeyDown(event);
        }}
        {...rest}
      >
        {children}
      </div>
    </CommandContext.Provider>
  );
}

export function CommandDialog({
  open,
  onOpenChange,
  title = '명령 팔레트',
  shortcut = false,
  className = '',
  children,
  ...commandProps
}: CommandDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onOpenChangeRef = useRef(onOpenChange);
  onOpenChangeRef.current = onOpenChange;

  useCommandShortcut(
    () => onOpenChangeRef.current(!open),
    { key: typeof shortcut === 'string' ? shortcut : 'k', enabled: Boolean(shortcut) },
  );

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape' && !event.isComposing) {
        event.preventDefault();
        onOpenChangeRef.current(false);
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) {
          event.preventDefault();
          dialogRef.current.focus();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (event.shiftKey) {
          if (active === first || !dialogRef.current.contains(active)) {
            event.preventDefault();
            last.focus();
          }
        } else if (active === last || !dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const input = dialogRef.current?.querySelector<HTMLInputElement>('[data-command-input]');
    if (input) input.focus();
    else dialogRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      const prev = previousFocusRef.current;
      if (prev && prev.isConnected) prev.focus();
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-4 pt-[15vh] backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className="w-full max-w-[520px] focus:outline-none"
      >
        <Command className={className} {...commandProps}>
          {children}
        </Command>
      </div>
    </div>,
    document.body,
  );
}

export function CommandInput({
  value,
  onValueChange,
  onChange,
  onKeyDown,
  className = '',
  placeholder = '명령어 또는 항목 검색...',
  ...rest
}: CommandInputProps) {
  const { search, setSearch, listId, label, activeId, handleCommandKeyDown } = useCommandContext('CommandInput');

  useIsomorphicLayoutEffect(() => {
    if (value !== undefined && value !== search) setSearch(value);
  }, [value, search, setSearch]);

  const inputValue = value ?? search;
  const ariaLabel = rest['aria-labelledby'] ? undefined : (rest['aria-label'] ?? label);

  return (
    <div className="flex items-center gap-2 border-b border-line px-3">
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="flex-none text-fg-3"
      >
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <input
        data-command-input=""
        type="text"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={true}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeId ?? undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder={placeholder}
        value={inputValue}
        onChange={(event) => {
          if (value === undefined) setSearch(event.target.value);
          onValueChange?.(event.target.value);
          onChange?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          handleCommandKeyDown(event);
        }}
        className={`h-10 w-full bg-transparent text-[13px] text-fg placeholder:text-fg-3 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        {...rest}
      />
    </div>
  );
}

export function CommandList({ className = '', ...rest }: CommandListProps) {
  const { listId, label } = useCommandContext('CommandList');
  return (
    <div
      id={listId}
      role="listbox"
      aria-label={label}
      className={`max-h-[300px] overflow-y-auto overflow-x-hidden p-1.5 ${className}`}
      {...rest}
    />
  );
}

export function CommandGroup({ heading, className = '', children, ...rest }: CommandGroupProps) {
  const { store } = useCommandContext('CommandGroup');
  const groupId = useId();
  const headingId = useId();
  const visibleCount = useSyncExternalStore(
    store.subscribe,
    () => store.getGroupCount(groupId),
    () => store.getGroupCount(groupId),
  );
  const hidden = visibleCount === 0;

  return (
    <CommandGroupContext.Provider value={groupId}>
      <div
        role="group"
        aria-labelledby={heading ? headingId : undefined}
        hidden={hidden}
        className={hidden ? 'hidden' : `py-0.5 ${className}`}
        {...rest}
      >
        {heading && (
          <div id={headingId} className="px-2.5 pt-1.5 pb-1 text-[11.5px] font-medium text-fg-3 select-none">
            {heading}
          </div>
        )}
        {children}
      </div>
    </CommandGroupContext.Provider>
  );
}

export function CommandItem({
  value,
  keywords,
  disabled = false,
  onSelect,
  className = '',
  onClick,
  onMouseDown,
  onPointerMove,
  children,
  ...rest
}: CommandItemProps) {
  const { search, filter, shouldFilter, activeId, setActiveId, store } = useCommandContext('CommandItem');
  const groupId = useContext(CommandGroupContext);
  const id = useId();
  const itemRef = useRef<HTMLDivElement>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const itemValue = useMemo(() => (value !== undefined ? value : extractText(children).trim()), [value, children]);
  const isVisible = !shouldFilter || matchesFilter(filter, itemValue, search, keywords);
  const isActive = !disabled && activeId === id;

  useIsomorphicLayoutEffect(() => {
    if (!isVisible) return;
    return store.register({
      id,
      value: itemValue,
      disabled,
      groupId,
      elRef: itemRef,
      onSelectRef,
    });
  }, [isVisible, id, itemValue, disabled, groupId, store]);

  if (!isVisible) return null;

  return (
    <div
      ref={itemRef}
      id={id}
      role="option"
      aria-selected={isActive}
      aria-disabled={disabled || undefined}
      data-selected={isActive ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      onMouseDown={(event: MouseEvent<HTMLDivElement>) => {
        event.preventDefault();
        onMouseDown?.(event);
      }}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        if (!disabled && activeId !== id) setActiveId(id);
        onPointerMove?.(event);
      }}
      onClick={(event: MouseEvent<HTMLDivElement>) => {
        if (disabled) return;
        setActiveId(id);
        onSelect?.(itemValue);
        onClick?.(event);
      }}
      className={`relative flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[13px] select-none transition-colors ${
        disabled
          ? 'cursor-not-allowed text-fg-3 opacity-45'
          : isActive
            ? 'cursor-pointer bg-accent-soft font-medium text-accent'
            : 'cursor-pointer text-fg hover:bg-panel-2'
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CommandEmpty({ className = '', children = '검색 결과가 없습니다.', ...rest }: CommandEmptyProps) {
  const { store } = useCommandContext('CommandEmpty');
  const totalCount = useSyncExternalStore(
    store.subscribe,
    () => store.items.size,
    () => store.items.size,
  );
  if (totalCount > 0) return null;
  return (
    <div role="status" className={`py-8 text-center text-[13px] text-fg-3 ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function CommandSeparator({ alwaysRender = false, className = '', ...rest }: CommandSeparatorProps) {
  const { search } = useCommandContext('CommandSeparator');
  if (!alwaysRender && search.trim().length > 0) return null;
  return <div role="separator" className={`-mx-1.5 my-1.5 h-px bg-line ${className}`} {...rest} />;
}

export function CommandShortcut({ className = '', ...rest }: CommandShortcutProps) {
  return (
    <kbd
      className={`ml-auto inline-flex items-center gap-0.5 rounded-sm border border-line bg-panel-2 px-1.5 py-0.5 font-mono text-[11px] leading-none text-fg-2 ${className}`}
      {...rest}
    />
  );
}
