# @bini59/design

개인 프로젝트 공용 디자인 시스템. Tailwind v4 + React. 토큰은 CSS 변수(`data-theme="light|dark"`)로 두고 `@theme inline`으로 Tailwind에 노출한다.

- 토큰: `src/tokens/theme.css` — 321_auth admin 토큰 기준
- Tailwind 매핑: `src/base.css` — `bg-bg text-fg-2 border-line bg-accent/10 rounded-pill` 처럼 사용
- 서체: Pretendard (317_gbc_seoko와 동일)
- 문서: `pnpm dev` → Storybook :6006

## 소비 앱에서 쓰기

dist 없이 소스(`src/`) 그대로 배포한다. 컴포넌트가 Tailwind 클래스로 쓰여 있어 소비 앱의 Tailwind가 이 패키지 소스를 스캔해야 한다.

### 1) GitHub Packages로 설치 (권장)

소비 앱 루트(또는 사용자 홈)의 `.npmrc`에 GitHub Packages 레지스트리와 인증 토큰(`read:packages` 권한이 있는 GitHub PAT 또는 `GITHUB_TOKEN`)을 설정한다.

```ini
# .npmrc
@bini59:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

```sh
pnpm add @bini59/design
```

```jsonc
// package.json
"@bini59/design": "^0.3.0"
```

### 2) GitHub 태그로 직접 설치

레지스트리 설정 없이 Git 태그를 직접 참조하는 기존 방식도 그대로 동작한다.

```jsonc
// package.json
"@bini59/design": "github:bini59/324_bini59_design#v0.3.0"
```

### CSS 및 컴포넌트 import

```css
/* app.css */
@import "@bini59/design/src/base.css";
@source "../node_modules/@bini59/design/src";
```
```ts
import { Button } from '@bini59/design';
```

테마(라이트/다크/시스템): `<ThemeToggle />`를 `AppShell`의 `sidebarFoot`에 두면 `localStorage.theme` + `<html data-theme>`로 동작한다. 첫 로드 깜빡임 방지는 index.html `<head>`에 `<script>${THEME_SCRIPT}</script>` 인라인.

## 자동 릴리스 및 배포

`main` 브랜치에 머지(push)하면 `.github/workflows/release.yml`이 자동으로 다음 단계를 수행한다.

1. `pnpm i --frozen-lockfile` 및 `pnpm typecheck` 검증
2. 직전 `vX.Y.Z` 태그 이후 커밋 메시지(Conventional Commits) 기준으로 다음 버전 결정
   - `BREAKING CHANGE` / `!:` → `major`
   - `feat` → `minor`
   - 그 외 커밋 → `patch`
   - 릴리스할 변경 커밋이 없으면 스킵
3. `package.json` 버전 갱신 → `chore: release vX.Y.Z` 커밋 및 `vX.Y.Z` 태그 생성·푸시 (`chore: release ...` 및 봇 커밋은 재실행 방지)
4. 자동 생성된 릴리스 노트와 함께 GitHub Release 생성
5. GitHub Packages(`https://npm.pkg.github.com`)에 `@bini59/design` 자동 publish

필요 시 GitHub Actions의 **Release** 워크플로우에서 `workflow_dispatch`로 수동 실행(버전 범프 `auto`/`patch`/`minor`/`major` 선택)할 수 있다. Storybook 정적 사이트(`storybook.bini59.dev`)는 `.github/workflows/storybook.yml`이 별도로 배포한다.

## 개발

```sh
nvm use   # Node 22
pnpm i
pnpm dev
pnpm build      # storybook-static/
pnpm typecheck
```
