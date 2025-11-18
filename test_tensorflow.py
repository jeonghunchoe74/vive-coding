#!/usr/bin/env python3
"""
TensorFlow 설치 및 환경 테스트 스크립트
"""

def test_imports():
    """필수 라이브러리 가져오기 테스트"""
    print("=" * 50)
    print("📦 라이브러리 설치 상태 확인")
    print("=" * 50)
    
    # TensorFlow 테스트
    try:
        import tensorflow as tf
        print(f"✅ TensorFlow: {tf.__version__}")
        
        # GPU 사용 가능 여부 확인
        if tf.config.list_physical_devices('GPU'):
            print("🚀 GPU 가속 사용 가능")
        else:
            print("💻 CPU 모드로 실행")
            
    except ImportError:
        print("❌ TensorFlow가 설치되지 않았습니다")
        print("   해결: pip install tensorflow")
        return False
    
    # PIL/Pillow 테스트
    try:
        from PIL import Image
        print("✅ PIL/Pillow 설치됨")
    except ImportError:
        print("❌ PIL/Pillow가 설치되지 않았습니다")
        print("   해결: pip install pillow")
        return False
    
    # NumPy 테스트
    try:
        import numpy as np
        print(f"✅ NumPy: {np.__version__}")
    except ImportError:
        print("❌ NumPy가 설치되지 않았습니다")
        print("   해결: pip install numpy")
        return False
    
    # Matplotlib 테스트
    try:
        import matplotlib
        print(f"✅ Matplotlib: {matplotlib.__version__}")
    except ImportError:
        print("❌ Matplotlib이 설치되지 않았습니다")
        print("   해결: pip install matplotlib")
        return False
    
    return True

def test_tensorflow_basic():
    """TensorFlow 기본 동작 테스트"""
    print("\n" + "=" * 50)
    print("🧪 TensorFlow 기본 동작 테스트")
    print("=" * 50)
    
    try:
        import tensorflow as tf
        
        # 간단한 연산 테스트
        a = tf.constant([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])
        b = tf.constant([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])
        c = tf.matmul(a, b)
        
        print("✅ TensorFlow 행렬 연산 테스트 통과")
        print(f"   결과 형태: {c.shape}")
        
        return True
        
    except Exception as e:
        print(f"❌ TensorFlow 동작 테스트 실패: {e}")
        return False

def test_efficientnet():
    """EfficientNet 모델 로딩 테스트"""
    print("\n" + "=" * 50)
    print("🤖 EfficientNet-B0 모델 테스트")
    print("=" * 50)
    
    try:
        from tensorflow.keras.applications import EfficientNetB0
        
        print("📥 EfficientNet-B0 모델 로딩 중... (최초 실행 시 시간이 걸릴 수 있습니다)")
        model = EfficientNetB0(weights='imagenet', include_top=True)
        
        print("✅ EfficientNet-B0 모델 로딩 성공")
        print(f"   파라미터 수: {model.count_params():,}")
        print(f"   입력 형태: {model.input_shape}")
        
        return True
        
    except Exception as e:
        print(f"❌ EfficientNet 모델 테스트 실패: {e}")
        return False

def main():
    """메인 테스트 실행"""
    print("🔍 TensorFlow 환경 진단을 시작합니다...\n")
    
    # 라이브러리 가져오기 테스트
    if not test_imports():
        print("\n❌ 라이브러리 설치가 완료되지 않았습니다.")
        print("\n📋 해결 방법:")
        print("1. install_dependencies.bat 파일을 실행하거나")
        print("2. 다음 명령어를 실행하세요:")
        print("   pip install tensorflow pillow numpy matplotlib")
        return
    
    # TensorFlow 기본 동작 테스트
    if not test_tensorflow_basic():
        print("\n❌ TensorFlow 기본 동작에 문제가 있습니다.")
        return
    
    # EfficientNet 모델 테스트
    if not test_efficientnet():
        print("\n❌ EfficientNet 모델 로딩에 문제가 있습니다.")
        print("   인터넷 연결을 확인하고 다시 시도해주세요.")
        return
    
    # 모든 테스트 통과
    print("\n" + "=" * 50)
    print("🎉 모든 테스트 통과! 이제 이미지 분류를 실행할 수 있습니다.")
    print("=" * 50)
    print("\n📋 실행 방법:")
    print("   python scripts/image_classification.py --demo")
    print("   python scripts/image_classification.py --image_path your_image.jpg")
    print("   python scripts/image_classification.py --model_info")

if __name__ == "__main__":
    main()

