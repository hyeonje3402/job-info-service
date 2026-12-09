# HireSync — AI 채용 정보 관리 서비스

PDF와 채용 공고 URL에서 핵심 정보를 추출하고, 공고·사용자·운영 설정을 관리하는 웹 서비스입니다.

## 프로젝트 개요

| 항목 | 내용 |
|---|---|
| 주요 기능 | PDF/URL 공고 분석, 채용 공고 관리, 역할별 권한, 사용자·설정 관리 |
| Frontend | React 19, React Router 7, Axios, 반응형 CSS |
| Backend | Java 21, Spring Boot 3.5, Spring Security, Spring AI |
| Database | 기본 H2 인메모리 구성, PostgreSQL JDBC 드라이버 포함 |
| 문서 처리 | Apache PDFBox, Jsoup, Selenium |
| 테스트 | JUnit 5/MockMvc, Playwright, Newman 컬렉션 |
| CI | GitHub Actions Playwright 테스트 및 GitHub Classroom Markdown 검사 |
| CD/클라우드 | 저장소에서 자동 배포·클라우드 호스팅 설정은 확인되지 않음 |

## 전체 아키텍처

~~~mermaid
flowchart TD
    User["사용자·관리자"] --> UI["React · 공고 및 계정 관리"]

    subgraph Backend ["Spring Boot 백엔드"]
        Auth["Spring Security · 세션 권한"]
        API["REST API · 조회·등록·분석"]
        PDF["PDF 분석 · PDFBox"]
        URL["URL 분석 · Jsoup·Selenium"]
        AI["AI 구조화 · HTTP 클라이언트"]
        JPA["Spring Data JPA"]
        Auth <--> API
        API <-->|PDF / 분석 결과| PDF
        API <-->|URL / 분석 결과| URL
        PDF <-->|텍스트 / 추출 결과| AI
        URL <-->|텍스트 / 추출 결과| AI
        API <--> JPA
    end

    subgraph External ["데이터 및 외부 서비스"]
        DB[("H2 인메모리 DB")]
        Site["외부 채용 공고 사이트"]
        OpenAI["OpenAI 호환 API"]
    end

    UI <-->|요청·세션 쿠키 / JSON 응답| Auth
    JPA <--> DB
    URL <-->|웹 페이지| Site
    AI <-->|공고 텍스트 / 구조화 응답| OpenAI
~~~

## 문서

- [시스템 아키텍처](docs/architecture/README.md)
- [개발 환경·실행·테스트](docs/development/README.md)
- [CI·배포 현황](docs/operations/README.md)
- [로드맵 제안](docs/roadmap/README.md)

## 빠른 실행

백엔드와 프런트엔드를 각각 실행합니다.

~~~bash
./gradlew :backend:bootRun
~~~

~~~bash
cd frontend
npm install
npm start
~~~

AI 분석을 사용하려면 OpenAI 호환 API 키를 환경 변수로 설정해야 합니다. 로컬 사용자 계정과 설정은 [개발 문서](docs/development/README.md)를 확인하세요.

## 백엔드 테스트

저장소 루트에서 JUnit/MockMvc 백엔드 테스트를 실행합니다.

~~~bash
./gradlew :backend:test
~~~

테스트 전용 설정과 모킹된 HTTP 클라이언트를 사용하므로 실제 AI API 키나 외부 AI 호출 없이 테스트할 수 있습니다. 브라우저 E2E와 프런트엔드 테스트 명령은 [개발 문서](docs/development/README.md)를 참고하세요.

> 이 저장소는 개발 프로젝트입니다. 운영 배포 설정은 포함되어 있지 않습니다. 공개 저장소 README에는 테스트 계정 비밀번호나 API 키를 기록하지 마세요.


## 2026-11-26 검증 메모

Java 21과 Gradle 8.4를 사용해 \`:backend:test\`가 통과했습니다. 다만 현재 저장소에는 Gradle Wrapper JAR가 없어 \`./gradlew\` 명령은 이 환경에서 실행되지 않았고, 성공 결과는 로컬 Gradle 실행에 한정됩니다. 프런트엔드 E2E, 운영 배포는 이번 점검에서 검증하지 않았습니다.

## 실제 구현 화면

Notion 포트폴리오에 기존 보존된 구현 화면입니다. 공고 PDF 업로드 흐름과 관리자 공고 상태 목록을 보여줍니다.

| 화면 | 자료 |
|---|---|
| 채용공고 PDF 업로드 | ![채용 공고 데이터 소스 추가 모달](docs/screenshots/hiresync-job-posting-upload.png) |
| 관리자 공고 목록 및 상태 | ![관리자 공고 상태 카드 목록](docs/screenshots/hiresync-admin-postings.png) |
