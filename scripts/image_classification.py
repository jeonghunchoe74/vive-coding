#!/usr/bin/env python3
"""
EfficientNet-B0 이미지 분류 튜토리얼 스크립트

이 스크립트는 TensorFlow/Keras의 사전 훈련된 EfficientNet-B0 모델을 사용하여
이미지 분류를 수행하는 완전한 튜토리얼입니다.

필요한 라이브러리:
- tensorflow>=2.8.0
- pillow>=8.0.0
- numpy>=1.21.0
- matplotlib>=3.5.0

사용법:
    python scripts/image_classification.py --image_path path/to/image.jpg
    python scripts/image_classification.py --demo  # 데모 모드
"""

import os
import sys
import argparse
import logging
import numpy as np
from typing import Tuple, List, Dict
import warnings
import urllib.request

# 경고 메시지 필터링
warnings.filterwarnings('ignore')

try:
    import tensorflow as tf
    from tensorflow.keras.applications import EfficientNetB0
    from tensorflow.keras.applications.efficientnet import preprocess_input, decode_predictions
    from tensorflow.keras.preprocessing import image
    from PIL import Image
    import matplotlib.pyplot as plt
except ImportError as e:
    print(f"필수 라이브러리가 설치되지 않았습니다: {e}")
    print("다음 명령어로 설치하세요:")
    print("pip install tensorflow pillow numpy matplotlib")
    sys.exit(1)

# 로깅 설정
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(),
        logging.FileHandler('image_classification.log', encoding='utf-8')
    ]
)
logger = logging.getLogger(__name__)

class EfficientNetClassifier:
    """EfficientNet-B0를 사용한 이미지 분류기"""
    
    def __init__(self):
        """분류기 초기화"""
        self.model = None
        self.input_shape = (224, 224, 3)
        
    def load_model(self) -> None:
        """사전 훈련된 EfficientNet-B0 모델 로드"""
        try:
            logger.info("EfficientNet-B0 모델을 로딩 중...")
            self.model = EfficientNetB0(
                weights='imagenet',
                include_top=True,
                input_shape=self.input_shape
            )
            logger.info(f"모델 로딩 완료! 입력 크기: {self.input_shape}")
            logger.info(f"모델 파라미터 수: {self.model.count_params():,}")
        except Exception as e:
            logger.error(f"모델 로딩 실패: {e}")
            raise
    
    def preprocess_image(self, image_path: str) -> np.ndarray:
        """이미지 전처리"""
        try:
            logger.info(f"이미지 전처리 중: {image_path}")
            img = image.load_img(image_path, target_size=self.input_shape[:2])
            img_array = image.img_to_array(img)
            img_array = np.expand_dims(img_array, axis=0)
            img_array = preprocess_input(img_array)
            logger.info(f"전처리 완료! 배열 크기: {img_array.shape}")
            return img_array
        except Exception as e:
            logger.error(f"이미지 전처리 실패: {e}")
            raise
    
    def predict(self, image_path: str, top_k: int = 5) -> List[Tuple[str, str, float]]:
        """이미지 분류 예측"""
        try:
            if self.model is None:
                self.load_model()
            
            processed_image = self.preprocess_image(image_path)
            
            logger.info("예측 수행 중...")
            predictions = self.model.predict(processed_image, verbose=0)
            decoded_predictions = decode_predictions(predictions, top=top_k)[0]
            
            results = [(class_id, class_name, float(confidence)) for class_id, class_name, confidence in decoded_predictions]
            for i, (_, class_name, confidence) in enumerate(results):
                logger.info(f"순위 {i+1}: {class_name} ({confidence:.4f})")
            
            return results
        except Exception as e:
            logger.error(f"예측 실패: {e}")
            raise
    
    def visualize_results(self, image_path: str, predictions: List[Tuple[str, str, float]]) -> None:
        """예측 결과 시각화"""
        try:
            # 한글 폰트 설정 (Windows: Malgun Gothic, macOS: AppleGothic)
            # 시스템에 맞는 폰트가 없을 경우 한글이 깨질 수 있습니다.
            plt.rcParams['font.family'] = ['DejaVu Sans', 'Malgun Gothic', 'AppleGothic']
            plt.rcParams['axes.unicode_minus'] = False
            
            fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(15, 6))
            
            img = Image.open(image_path)
            ax1.imshow(img)
            ax1.set_title('입력 이미지', fontsize=14, fontweight='bold')
            ax1.axis('off')
            
            class_names = [pred[1].replace('_', ' ').title() for pred in predictions]
            confidences = [pred[2] for pred in predictions]
            
            bars = ax2.barh(range(len(class_names)), confidences, color='skyblue')
            ax2.set_yticks(range(len(class_names)))
            ax2.set_yticklabels(class_names, fontsize=10)
            ax2.invert_yaxis() # 가장 높은 확률이 위로 오도록
            ax2.set_xlabel('신뢰도 (Confidence)', fontweight='bold')
            ax2.set_title(f'예측 결과 (Top {len(predictions)})', fontsize=14, fontweight='bold')
            ax2.set_xlim(0, 1)
            
            for i, (bar, conf) in enumerate(zip(bars, confidences)):
                ax2.text(conf, i, f' {conf:.3f}', va='center', ha='left', fontsize=10, fontweight='bold')
            
            plt.tight_layout()
            
            output_path = f"prediction_result_{os.path.basename(image_path)}.png"
            plt.savefig(output_path, dpi=300, bbox_inches='tight')
            logger.info(f"결과 이미지 저장: {output_path}")
            
            plt.show()
        except Exception as e:
            logger.error(f"시각화 실패: {e}")
    
    def get_model_info(self) -> Dict:
        """모델 정보 반환"""
        if self.model is None:
            self.load_model()
        
        return {
            "model_name": "EfficientNet-B0",
            "input_shape": self.input_shape,
            "parameters": self.model.count_params(),
            "layers": len(self.model.layers),
            "pretrained_dataset": "ImageNet",
            "num_classes": 1000
        }

def create_demo_image() -> str:
    """데모용 샘플 이미지를 인터넷에서 다운로드합니다."""
    try:
        url = 'https://storage.googleapis.com/download.tensorflow.org/example_images/panda.jpg'
        demo_path = "panda_demo.jpg"
        
        if not os.path.exists(demo_path):
            logger.info(f"데모 이미지 다운로드 중: {url}")
            urllib.request.urlretrieve(url, demo_path)
            logger.info(f"데모 이미지 저장 완료: {demo_path}")
        else:
            logger.info(f"기존 데모 이미지 사용: {demo_path}")
        
        return demo_path
    except Exception as e:
        logger.error(f"데모 이미지 다운로드 실패: {e}")
        raise

def main():
    """메인 실행 함수"""
    parser = argparse.ArgumentParser(
        description="EfficientNet-B0를 사용한 이미지 분류 튜토리얼",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""예시 사용법:
      python %(prog)s --image_path cat.jpg
      python %(prog)s --demo
      python %(prog)s --image_path dog.jpg --top_k 10
    """
    )
    
    parser.add_argument('--image_path', type=str, help='분류할 이미지 파일 경로')
    parser.add_argument('--demo', action='store_true', help='데모 모드 실행 (샘플 이미지 다운로드 및 사용)')
    parser.add_argument('--top_k', type=int, default=5, help='상위 K개 예측 결과 표시 (기본값: 5)')
    parser.add_argument('--no_viz', action='store_true', help='시각화 결과 표시 안함')
    parser.add_argument('--model_info', action='store_true', help='모델 정보만 출력')
    
    args = parser.parse_args()
    
    try:
        classifier = EfficientNetClassifier()
        
        if args.model_info:
            info = classifier.get_model_info()
            print("\n=== EfficientNet-B0 모델 정보 ===")
            for key, value in info.items():
                print(f"- {str(key).replace('_', ' ').title()}: {value}")
            return
        
        if args.demo:
            image_path = create_demo_image()
            print(f"\n데모 모드: '{image_path}' 사용")
        elif args.image_path:
            image_path = args.image_path
            if not os.path.exists(image_path):
                raise FileNotFoundError(f"이미지 파일을 찾을 수 없습니다: {image_path}")
        else:
            parser.print_help()
            return
        
        print("\n=== EfficientNet-B0 이미지 분류 시작 ===")
        print(f"이미지 경로: {image_path}")
        print(f"Top-K 예측: {args.top_k}")
        
        predictions = classifier.predict(image_path, top_k=args.top_k)
        
        print("\n=== 예측 결과 ===")
        print(f"{'순위':<4} {'클래스명':<30} {'신뢰도':<10}")
        print("-" * 50)
        
        for i, (_, class_name, confidence) in enumerate(predictions):
            print(f"{i+1:<4} {class_name:<30} {confidence:.4f}")
        
        if not args.no_viz:
            print("\n결과 시각화 중...")
            classifier.visualize_results(image_path, predictions)
        
        print("\n분류 완료! 🎉")
        
    except KeyboardInterrupt:
        print("\n사용자에 의해 중단되었습니다.")
    except Exception as e:
        logger.error(f"실행 중 오류 발생: {e}", exc_info=True)
        print(f"\n오류 발생: {e}")
        print("자세한 내용은 'image_classification.log' 파일을 확인하세요.")
        sys.exit(1)

if __name__ == "__main__":
    main()