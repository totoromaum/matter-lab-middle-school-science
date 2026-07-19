# MATTER LAB - 중2 과학 1단원 학습 사이트

2022 개정 교육과정 중학교 2학년 과학 1단원 **물질의 특성**을 위한 정적 웹 학습 자료입니다. 외부 프레임워크나 서버 없이 HTML, CSS, JavaScript만 사용하므로 GitHub Pages에 바로 배포할 수 있습니다.

**배포 사이트:** https://totoromaum.github.io/matter-lab-middle-school-science/

## 구성

- 물질의 특성과 순물질·혼합물 분류
- 밀도 계산 및 뜨고 가라앉기 가상 실험
- 온도에 따른 용해도 곡선 가상 실험
- 순물질·혼합물 가열 곡선 비교
- 혼합물 분리 방법 설계 활동
- 즉시 해설이 제공되는 10문항 종합 퀴즈
- 교사 모드: 발문, 오개념, 45분 수업안, 관찰평가 기준
- 브라우저 기기에만 저장되는 학습 진도

## 로컬 실행

`index.html`을 브라우저에서 직접 열어도 작동합니다. 로컬 서버로 확인하려면 저장소 폴더에서 다음 중 하나를 실행하세요.

```bash
python -m http.server 8000
```

## GitHub Pages 배포

이 저장소의 `main` 브랜치에 변경 사항을 올리면 `.github/workflows/deploy-pages.yml`이 사이트를 GitHub Pages에 배포합니다. 저장소의 **Settings → Pages → Build and deployment → Source**가 **GitHub Actions**로 설정되어 있어야 합니다.

## 저작권 구성 원칙

- 국가 교육과정과 공개된 단원 범위만 참고했습니다.
- 교과서 본문, 문제, 삽화, 표를 복제하지 않았습니다.
- 설명, 문항, 수업 흐름, 그래프, 시뮬레이션 UI는 이 사이트를 위해 새로 작성했습니다.
- 교육과정 안내: [교육부 2022 개정 교육과정 확정·발표](https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=294&boardSeq=93459&lev=0)

실제 수업에서는 학교가 채택한 교과서의 진도와 용어를 확인해 조정해 주세요.
