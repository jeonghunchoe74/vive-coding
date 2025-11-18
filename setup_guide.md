# TensorFlow 설치 및 실행 가이드

## 🚨 문제 해결 단계

### 1단계: Python 설치 확인 및 설치

#### Windows에서 Python 설치:

1. **Microsoft Store에서 설치 (권장)**:
   - Windows 키 + R → `ms-windows-store:` 입력
   - "Python 3.11" 검색하여 설치

2. **Python 공식 사이트에서 설치**:
   - https://python.org/downloads 접속
   - "Download Python 3.11.x" 클릭
   - 설치 시 **"Add Python to PATH"** 체크박스 반드시 선택!

### 2단계: 설치 확인

명령 프롬프트(cmd) 또는 PowerShell에서 실행:

```cmd
python --version
```

또는

```cmd
py --version
```

### 3단계: TensorFlow 설치

```cmd
# 기본 설치
pip install tensorflow

# 또는 특정 버전 설치
pip install tensorflow==2.13.0

# 필요한 모든 라이브러리 한번에 설치
pip install tensorflow pillow numpy matplotlib
```

### 4단계: 설치 확인

```cmd
python -c "import tensorflow as tf; print('TensorFlow 버전:', tf.__version__)"
```

## 🔧 자주 발생하는 문제와 해결법

### 문제 1: "python is not recognized"
**해결법**: Python이 PATH에 등록되지 않음
- Python을 다시 설치하면서 "Add Python to PATH" 선택
- 또는 환경변수에 수동으로 Python 경로 추가

### 문제 2: "No module named 'tensorflow'"
**해결법**: 
```cmd
pip install --upgrade pip
pip install tensorflow
```

### 문제 3: 가상환경 문제
**해결법**: 새로운 가상환경 생성
```cmd
python -m venv myenv
myenv\Scripts\activate
pip install tensorflow pillow numpy matplotlib
```

### 문제 4: 권한 오류
**해결법**: 관리자 권한으로 실행하거나 사용자 설치
```cmd
pip install --user tensorflow
```

## 🎯 빠른 해결 방법

### 방법 1: Anaconda 사용 (가장 안정적)

1. Anaconda 다운로드: https://anaconda.com/download
2. 설치 후 Anaconda Prompt 실행
3. 다음 명령어 실행:

```cmd
conda create -n tf_env python=3.9
conda activate tf_env
conda install tensorflow
conda install pillow matplotlib numpy
```

### 방법 2: 간단한 테스트 스크립트

다음 내용을 `test_tensorflow.py` 파일로 저장:

```python
try:
    import tensorflow as tf
    print("✅ TensorFlow 설치 성공!")
    print(f"버전: {tf.__version__}")
    
    import numpy as np
    import PIL
    import matplotlib
    print("✅ 모든 라이브러리 설치 완료!")
    
except ImportError as e:
    print(f"❌ 오류: {e}")
    print("pip install tensorflow pillow numpy matplotlib 실행하세요")
```

실행:
```cmd
python test_tensorflow.py
```

## 🚀 최종 실행 방법

모든 설치가 완료되면:

```cmd
# 데모 실행
python scripts/image_classification.py --demo

# 본인 이미지로 실행
python scripts/image_classification.py --image_path your_image.jpg

# 모델 정보 확인
python scripts/image_classification.py --model_info
```

## 💡 추가 팁

1. **GPU 가속을 원한다면**:
   ```cmd
   pip install tensorflow-gpu
   ```
   (CUDA 설치 필요)

2. **메모리 부족 시**:
   - 이미지 크기를 줄이거나
   - 다른 프로그램을 종료하세요

3. **인터넷 연결 필요**:
   - 첫 실행 시 모델을 다운로드하므로 인터넷 연결이 필요합니다

---

**문제가 계속 발생하면 다음 명령어를 순서대로 실행해보세요:**

```cmd
pip uninstall tensorflow
pip install --upgrade pip
pip install tensorflow==2.13.0
python -c "import tensorflow as tf; print('성공!')"
```
