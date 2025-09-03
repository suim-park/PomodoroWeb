# Pomodoro Web App 배포 가이드

## 🚀 빠른 배포 방법

### 1. Netlify (추천 - 가장 간단)

1. **Netlify Drop 사용**:
   - [https://app.netlify.com/drop](https://app.netlify.com/drop) 방문
   - `build` 폴더를 드래그 앤 드롭
   - 즉시 배포 완료!

2. **Git 연동 배포**:
   - GitHub에 코드 푸시
   - Netlify에서 GitHub 저장소 연결
   - 자동 배포 설정

### 2. Vercel

```bash
# Vercel CLI 설치
npm i -g vercel

# 배포
vercel

# 또는 웹에서
# https://vercel.com 에서 GitHub 저장소 연결
```

### 3. GitHub Pages

```bash
# gh-pages 패키지 설치
npm install --save-dev gh-pages

# package.json에 추가
"homepage": "https://yourusername.github.io/pomodoro-web-app",
"scripts": {
  "predeploy": "npm run build",
  "deploy": "gh-pages -d build"
}

# 배포
npm run deploy
```

## 📁 배포 파일 구조

```
build/
├── static/
│   ├── css/
│   │   └── main.36d2e944.css
│   └── js/
│       └── main.9f9d3223.js
├── index.html
└── manifest.json
```

## ⚙️ 배포 설정 파일

### Netlify (netlify.toml)
```toml
[build]
  publish = "build"
  command = "npm run build"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Vercel (vercel.json)
```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "build"
      }
    }
  ],
  "routes": [
    {
      "src": "/static/(.*)",
      "headers": {
        "cache-control": "s-maxage=31536000,immutable"
      }
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ]
}
```

## 🔧 환경 변수 (선택사항)

```bash
# .env 파일 생성
REACT_APP_TITLE=Pomodoro Timer
REACT_APP_VERSION=1.0.0
```

## 📱 PWA 설정

앱은 이미 PWA로 설정되어 있습니다:
- `manifest.json` - 앱 메타데이터
- Service Worker 지원
- 오프라인 사용 가능

## 🌐 도메인 설정

### 커스텀 도메인 (Netlify)
1. Netlify 대시보드 → Site settings → Domain management
2. Add custom domain
3. DNS 설정 업데이트

### 커스텀 도메인 (Vercel)
1. Vercel 대시보드 → Settings → Domains
2. Add domain
3. DNS 설정 업데이트

## 🔒 HTTPS 설정

모든 주요 배포 플랫폼은 자동으로 HTTPS를 제공합니다:
- Netlify: 자동 SSL 인증서
- Vercel: 자동 SSL 인증서
- GitHub Pages: 자동 SSL 인증서

## 📊 성능 최적화

빌드된 앱은 이미 최적화되어 있습니다:
- 코드 분할 (Code Splitting)
- 압축된 CSS/JS 파일
- 이미지 최적화
- 캐싱 헤더 설정

## 🐛 문제 해결

### 빌드 실패
```bash
# 의존성 재설치
rm -rf node_modules package-lock.json
npm install
npm run build
```

### 배포 후 404 오류
- SPA 라우팅을 위한 redirect 설정 확인
- `netlify.toml` 또는 `vercel.json` 파일 확인

### 알림이 작동하지 않음
- HTTPS 환경에서만 작동
- 브라우저 알림 권한 확인

## 📈 모니터링

### Netlify Analytics
- 사이트 방문자 통계
- 페이지 로드 시간
- 에러 로그

### Vercel Analytics
- 실시간 성능 메트릭
- 사용자 행동 분석

## 🔄 자동 배포 설정

### GitHub Actions (Netlify)
```yaml
name: Deploy to Netlify
on:
  push:
    branches: [ main ]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v1.2
        with:
          publish-dir: './build'
          production-branch: main
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

## 🎉 배포 완료!

배포가 완료되면:
1. URL 확인
2. 모든 기능 테스트
3. 모바일에서 테스트
4. 알림 권한 요청 테스트
5. 오프라인 모드 테스트

**축하합니다! 🍅 Pomodoro Timer가 성공적으로 배포되었습니다!**
