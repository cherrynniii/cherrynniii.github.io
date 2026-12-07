# ButterFolder · GitHub 블로그

## 배포

이 폴더의 **내용물**을 새 GitHub 저장소의 최상위에 올립니다. 예를 들어 `cherrynniii.github.io`라는 저장소라면 `_config.yml`의 `baseurl: ""`을 유지하세요. 일반 저장소라면 `baseurl: "/저장소이름"`으로 바꿉니다.

GitHub에서 **Settings → Pages → Deploy from a branch**를 선택하고 **main / (root)**를 저장합니다. 배포가 완료되면 같은 화면에서 블로그 주소를 확인할 수 있습니다.

## 수정할 위치

| 경로 | 용도 |
| --- | --- |
| `_config.yml` | 블로그 이름, 닉네임, 소개, 프로필 사진, 페이지당 글 수 |
| `_posts/` | 날짜로 시작하는 마크다운 글. 예시 글을 바꾸거나 삭제할 수 있습니다. |
| `index.html`, `pages/` | 홈, 카테고리, 태그 페이지 |
| `_layouts/` | 공통 화면, 글 상세, 분류별 글 목록 |
| `_includes/` | 프로필 사이드바, 글 카드, 글 탐색 메뉴 |
| `assets/css/`, `assets/js/` | 원본 스킨의 스타일, 반응형 메뉴와 목차 |

사진 파일을 `assets/images/`에 추가하고 `avatar`에 해당 경로를 지정하세요. 글 목록에 썸네일을 넣으려면 글의 머리말에 `thumbnail: /assets/images/파일명.jpg`를 추가합니다.

프로젝트에는 공개용 예시 글 한 편이 들어 있습니다. 티스토리 글과 댓글 데이터는 포함되어 있지 않습니다. 방문 통계 칸에는 실제 글 수와 카테고리 수를 표시합니다. 공개 저장소에 비공개 글이나 보호글 원문을 올리면 원문이 공개됩니다.

## 로컬에서 보기

Ruby와 Bundler가 설치된 환경에서 이 폴더로 이동한 다음 실행하세요.

```sh
bundle install
bundle exec jekyll serve
```

터미널에 표시되는 로컬 주소를 엽니다. 글은 저장하면 다시 빌드되며, 설정 파일을 변경한 경우 서버를 다시 시작합니다.
