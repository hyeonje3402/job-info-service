# DEVELOPMENT_LOG

## 2026-11-26 — 공개 문서와 빌드 경로 점검

- 목적: 공개 README의 실행·테스트 안내와 현재 저장소 구성을 대조했다.
- 확인: \`main\`과 \`develop\`은 같은 기준 커밋이며, 기존 \`changelog.md\`의 1.0.1·1.0.2 기록을 보존한다.
- 검증: Java 21 환경에서 Gradle 8.4로 \`:backend:test\` 실행이 성공했다. 저장소의 Gradle Wrapper JAR가 없어 README의 \`./gradlew\` 명령은 이 clone에서 실행할 수 없었다. 성공한 검증은 직접 설치된 Gradle 실행에 한정된다.
- 변경: README와 changelog의 실행 전제·검증 범위를 명확히 했다. 소스 및 설정은 변경하지 않았다.
- 미검증: 프런트엔드 실행, Playwright E2E, 운영 배포는 이 작업에서 검증하지 않았다.

## 2026-12-10 — Playwright CI 실행 환경 복구

- main의 Playwright 1.60.0이 ubuntu-latest의 Ubuntu 26.04에서 브라우저 설치에 실패했다. Ubuntu 24.04를 사용한 이전 실행에서는 설치 후 프런트엔드가 시작되지 않아 localhost 연결이 거부됐다.
- Playwright 워크플로를 Ubuntu 24.04에 고정하고 JDK 21, Gradle 8.12.1, 프런트엔드 의존성을 준비한다. Playwright가 프런트엔드와 H2 백엔드를 시작하고 HTTP 응답을 확인한 뒤 테스트를 시작한다.
- PDF 분석 클라이언트가 URL 추출과 같은 Spring LLM 설정을 사용하도록 변경했다. E2E는 루프백의 고정 추출 응답으로 실제 백엔드의 URL 읽기, PDF 파싱, 공고 저장을 검증한다. 사용자 차단에는 테스트 전용 계정을 사용하고, 로그아웃은 응답과 세션 무효화를 함께 검증한다. 디버그 테스트의 HTTP 헤더와 응답 본문 출력은 성공 단언으로 교체했다.
- JDK 21과 Gradle 8.12.1로 bootJar와 백엔드 테스트 98건이 통과했다. 프런트엔드 빌드는 기존 ESLint 경고를 출력했다. Chromium과 WebKit에서 각각 37건이 통과했다. 로컬 macOS Firefox는 실행 단계에서 타임아웃되어 Ubuntu CI에서 확인한다.

## 2026-12-10 — Playwright CI의 백엔드 시작 실패 수정

- `main`의 [Playwright 실행](https://github.com/hyeonje3402/job-info-service/actions/runs/48345059596)은 백엔드 빌드와 브라우저 설치를 마친 뒤, 테스트 시작 전에 백엔드 프로세스가 종료됐다.
- ChromeDriver 캐시가 없는 Ubuntu 24.04에서 CI의 H2 및 외부 연결 차단 설정으로 재현했다. `JobImportService` 생성자에서 `WebDriverManager`가 ChromeDriver를 내려받으려다 연결에 실패했고, Spring이 서비스 빈을 생성하지 못해 종료됐다.
- ChromeDriver 준비를 `JobImportService.importJobFromUrl`에서 URL을 검증한 뒤 실제로 Selenium을 실행하는 지점으로 옮겼다. Selenium 요청에서는 기존 드라이버 준비와 예외 처리를 유지한다.
- 외부 네트워크를 차단한 새 Ubuntu 24.04 컨테이너에서 수정된 JAR가 시작했고, `GET /api/v1/jobs`가 HTTP 200을 반환했다. JDK 21과 Gradle 8.12.1의 `:backend:bootJar :backend:test`에서 백엔드 테스트 98건이 통과했다.
- 수정 후 로컬 Chromium과 WebKit에서 Playwright 37건씩 총 74건이 통과했다. Firefox는 macOS 실행이 진행되지 않아 Ubuntu CI에서 확인한다.
