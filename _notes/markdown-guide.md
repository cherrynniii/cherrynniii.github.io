# 블로그 글쓰기용 마크다운 문법

필요한 예시를 복사해서 글 본문에 붙여 넣으세요. VS Code에서는 `Ctrl + Shift + V`로 마크다운 미리보기를 열 수 있어요.

## 소제목

```markdown
## 큰 소제목
### 작은 소제목
#### 더 작은 소제목
```

## 굵게, 기울임, 인라인 코드

```markdown
**강조할 내용**
<strong>강조할 내용</strong>
*기울여 쓸 내용*
`EXPLAIN ANALYZE`로 실행 계획을 확인했다.
<mark style="background-color: #FFF2CC;">배경 색</mark>
<span style="color: #006DD7;">파란색 글자</span>
<span style="color: #EE2323;">빨간색 글자</span>
<span style="color: #F89009;">주황색 글자</span>
```

## 목록과 하위 항목

```markdown
- 전체 백업
  - 매일 새벽에 실행한다.
- 바이너리 로그 보관

1. 백업 파일을 복원한다.
2. 원하는 시점까지 로그를 적용한다.
```

## 링크와 이미지

```markdown
[내 깃허브](https://github.com/cherrynniii)

![그림 설명](/assets/images/posts/파일명.png)
```

이미지는 `assets/images/`에 넣고 실제 파일명으로 바꾸세요. 하위 폴더에 넣었다면 경로에도 폴더 이름을 포함하세요.

## 코드 블록

첫 줄과 마지막 줄의 백틱 세 개까지 함께 복사하세요. `sql`은 코드에 맞게 `java`, `python`, `bash` 등으로 바꿀 수 있어요.

````markdown
```sql
SELECT id, title
FROM posts
ORDER BY id DESC;
```
````

## 표

```markdown
| 구분 | 설명 |
| --- | --- |
| RPO | 어느 시점까지의 데이터를 복구해야 하는가 |
| RTO | 얼마 안에 서비스를 복구해야 하는가 |
```

## 인용문

```markdown
> 기억해 두고 싶은 문장이나 인용한 내용을 적는다.
```

## 문단, 줄바꿈, 구분선

문단 사이는 한 줄 비워 두세요. 같은 문단에서 줄만 바꿀 때는 `<br>`을 쓸 수 있어요.

```markdown
첫 번째 문단입니다.

두 번째 문단입니다.<br>
같은 문단의 다음 줄입니다.

---

구분선 아래 내용입니다.
```
