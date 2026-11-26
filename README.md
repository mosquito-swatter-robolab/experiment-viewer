# MuJoCo Experiment Viewer

브라우저에서 MuJoCo 실험 영상을 보고 조건과 결과를 비교하는 공개 웹 뷰어입니다.

**[공개 실험 뷰어 열기](https://mosquito-swatter-robolab.github.io/experiment-viewer/)**

이 저장소는 `mosquito-swatter-robolab` 조직의 사용자용 화면을 담당합니다. MuJoCo 모델, 실험 실행 코드, 영상 생성 코드는 별도의 시뮬레이션 저장소에서 관리하고, 이곳에는 GitHub Pages로 배포할 정적 웹 파일과 공개 가능한 실험 메타데이터만 둡니다.

## 목표

- 설치 없이 실험 영상을 재생합니다.
- 같은 시드의 로봇 조건과 비교 조건을 나란히 확인합니다.
- 실험 시드, 조건, 결과, 생성 커밋을 영상과 함께 표시합니다.
- 침실 보호 실험, 라켓 접촉 확인, 초파리 관찰 실험을 한곳에서 찾습니다.

## 저장소 역할

| 저장소 | 역할 |
| --- | --- |
| `experiment-viewer` | HTML 뷰어, 화면 구성, 공개 실험 메타데이터, GitHub Pages 배포 |
| `swatter-sim` | MuJoCo 모델, 실험 코드, 재현 명령, 렌더링 코드 |
| `docs` | 과정 산출물, 설계 문서, 보고서 |

첫 버전에는 검증된 공개 MP4 세 개만 포함합니다. 이후 영상이 커지면 시뮬레이션 저장소의 GitHub Release 자산으로 옮기고, `data/experiments.js`의 URL만 변경합니다.

## 제공 기능

- 실험 제목, 시드, 조건, 태그 검색
- 침실 보호와 접촉 검증 분류 필터
- HTML5 영상 재생과 0.25×, 0.5×, 1×, 2× 배속
- 실험별 관찰 결과와 조건 표시
- URL의 `experiment` 매개변수를 이용한 실험 바로가기

## 구조

```text
.
├─ assets/videos/         공개용으로 선별한 짧은 영상
├─ data/experiments.js    화면에 표시할 실험 카탈로그
├─ src/catalog.js         카탈로그 검증, 검색, 선택
├─ src/app.js             화면과 영상 플레이어 연결
├─ tests/                 Node.js 기본 테스트
├─ index.html
└─ styles.css
```

## 실행

일반 사용자는 저장소를 ZIP으로 내려받아 압축을 푼 뒤 `start-viewer.cmd`를 더블클릭합니다. 기본 브라우저에서 뷰어가 열리며 Python과 Node.js가 필요하지 않습니다. `index.html`을 직접 열어도 동일하게 작동합니다.

온라인에서는 [공개 실험 뷰어](https://mosquito-swatter-robolab.github.io/experiment-viewer/)를 엽니다.

## 개발자 확인

테스트에는 Node.js가 필요합니다.

```powershell
npm test
```

## 실험 추가

1. 공개 가능한 MP4를 `assets/videos/`에 복사합니다.
2. `data/experiments.js`에 고유한 `id`와 영상 경로를 추가합니다.
3. `npm test`로 필수 필드와 영상 파일 경로를 확인합니다.

외부 영상은 `video.src`에 HTTPS URL을 넣을 수 있습니다. 브라우저에서 직접 재생하려면 영상 서버가 교차 출처 요청과 바이트 범위 요청을 지원해야 합니다.

## 배포

저장소의 **Settings → Pages**에서 배포 Source를 브랜치로 선택하고 `main`과 `/ (root)`를 지정하면 정적 파일이 배포됩니다. 배포 전에는 로컬에서 `npm test`를 실행합니다.
