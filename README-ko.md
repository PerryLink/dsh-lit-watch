# dsh-lit-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 증분 Crossref 문헌 모니터링: 슬라이딩 시간 창을 가진 이름 지정 쿼리를 저장하고 로컬 seen-DOI 저장소와 비교해 Markdown/SARIF 2.1.0 다이제스트를 내보냅니다.**

![dsh-lit-watch 도구 결과 카드](docs/assets/dsh-lit-watch-tool-card-2026-12-13.png)

### 먼저 시도해 보기

> `lit_watch_add`로 이름 지정 Crossref 감시를 추가하고 `lit_watch_run`으로 증분 비교를 실행한 뒤 `lit_watch_report`로 Markdown/SARIF 다이제스트를 만들어 줘.

## 개요

`dsh-lit-watch`는 저장된 Crossref 서지 검색에서 마지막 실행 이후 새로 출판된 항목만 추적해 반환합니다. 이름 지정 감시, 로컬 seen-DOI 저장소, 정확한 URL 실행 기록을 `.lit-watch` 아래에 저장하고 간결한 Markdown 다이제스트와 SARIF 2.1.0 노트를 렌더링합니다.

## 빠른 시작

DeepSeek Harness 프로필에 설치합니다.

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

`lit_watch_add`로 감시를 저장하고 `lit_watch_run`으로 개별 또는 전체 감시를 실행한 뒤 `lit_watch_report`로 최신 증분 다이제스트를 생성하세요.

## 핵심 기능

- **이름 지정 Crossref 감시(`lit_watch_add`)**: Crossref `query.bibliographic` 문자열, 선택적 필터(예: `type:journal-article`), 시작 날짜 `since`, 행 수 상한을 저장합니다.
- **슬라이딩 창 증분 비교(`lit_watch_run`)**: `api.crossref.org/works`를 조회해 `seen.json`에 이미 기록된 DOI를 제외하고, 지연 색인 문헌을 놓치지 않도록 후속 창을 1일 중첩(`마지막 성공일 − 1일`)하며, 정확한 쿼리 URL을 `runs.jsonl`에 기록하고 실패한 감시의 타임스탬프는 전진시키지 않고 오류를 격리합니다.
- **Markdown 및 SARIF 2.1.0 다이제스트(`lit_watch_report`)**: 감시별 신규 항목을 Markdown 표(DOI, 제목, 연도, 학술지)와 SARIF 2.1.0 노트로 포맷합니다.

## 동작 방식

![dsh-lit-watch 증분 비교 및 다이제스트 흐름](docs/assets/dsh-lit-watch-flow-v5-light.svg)

1. `lit_watch_add`가 감시 정의를 `<root>/watches.json`에 저장합니다.
2. `lit_watch_run`이 정확한 Crossref URL을 구성하고 6시간 SHA-256 응답 캐시(`fresh: true` 제외)를 확인한 뒤 `<root>/seen.json`과 비교해 실행 메타데이터를 `<root>/runs.jsonl`에 추가합니다.
3. `lit_watch_report`가 최근 실행 기록(기본 최근 50건)을 Markdown 다이제스트와 SARIF 2.1.0 보고서로 변환합니다.

## 명령, 도구 및 UI

| 도구 | 용도 |
| --- | --- |
| `lit_watch_add` | 선택적 필터 및 `since` 날짜와 함께 이름 지정 Crossref 감시 저장/교체 |
| `lit_watch_run` | 저장된 감시 실행, `seen.json` 대조, 슬라이딩 창 갱신 및 정확한 URL 기록 |
| `lit_watch_report` | 최근 감시 실행 기록에서 Markdown 다이제스트와 SARIF 2.1.0 노트 생성 |

## 설정

캐시 TTL, polite-pool `mailto`, 속도 제한, 리다이렉트 제한, 감시 개수 제한 및 오류 코드는 [docs/configuration.md](docs/configuration.md)에 문서화되어 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **HTTPS 전용 정확 호스트 허용 목록**: `api.crossref.org`에만 연결하며 수동 리다이렉트를 홉마다 재검증하고 URL 내 자격 증명 및 사용자 지정 포트를 금지하며 쿼리 문자열만 전송합니다.
- **로컬 JSON 상태(REP 기록 아님)**: 상태는 `root` 아래 `watches.json`, `seen.json`, `runs.jsonl`에 저장되며 `dsh-research-core`는 패밀리 공통 peer 계약으로만 선언됩니다.
- **Crossref 전용 및 호출자 구동**: Crossref 서지 메타데이터만 추적합니다(전문, 초록, 인용 수, 푸시 웹훅 없음). 창 안의 신규 DOI는 관련성이나 품질 판정이 아닙니다.

## 호환성

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 호환) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · 라이선스: Apache-2.0

## 확장 및 고급 사용법

- **예약 다이제스트**: 호스트의 반복 스케줄과 `lit_watch_run`/`lit_watch_report`를 결합해 주간·일간 신규 논문 다이제스트를 받아볼 수 있습니다.

## 자주 묻는 질문

**`lit_watch_run` 중 Crossref 타임아웃이 발생하면 어떻게 되나요?**
오류가 감시별로 `runs[].error`에 보고되며 해당 감시의 `lastRunAt`은 유지되므로 다음 실행에서 누락 구간이 자동으로 포함됩니다.

**후속 실행마다 `lastRunAt`에서 1일을 빼는 이유는 무엇인가요?**
1일 중첩 창으로 지연 색인된 논문을 놓치지 않으며 중복 항목은 `seen.json`이 자동으로 제거합니다.

## 생태계 및 상호운용성

`dsh-lit-watch`는 `dsh-lit-harvest`, `dsh-cite-verify`, `dsh-retraction-watch`를 보완합니다. 전체 플러그인 패밀리는 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 License](LICENSE)로 배포됩니다. 커뮤니티 플러그인이며 DeepSeek과 공식 제휴 관계가 없습니다.
