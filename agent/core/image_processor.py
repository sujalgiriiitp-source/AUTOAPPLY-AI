"""
AutoApply AI — Image Processor
Photo resize to exact KB, signature format conversion
Handles Indian form requirements (20KB, 50KB, etc.)
"""

import io
import base64
from PIL import Image
from typing import Optional

from models.schemas import PhotoResizeResponse


class ImageProcessor:
    """Handles photo/signature processing for Indian form requirements"""

    COMMON_REQUIREMENTS = {
        "nsp": {"max_kb": 50, "width": 200, "height": 230, "format": "jpeg"},
        "upsc": {"max_kb": 20, "width": 120, "height": 140, "format": "jpeg"},
        "ssc": {"max_kb": 20, "width": 100, "height": 120, "format": "jpeg"},
        "gate": {"max_kb": 100, "width": 480, "height": 640, "format": "jpeg"},
        "signature": {"max_kb": 20, "width": 140, "height": 60, "format": "jpeg"},
        "default": {"max_kb": 50, "width": 300, "height": 400, "format": "jpeg"},
    }

    def resize_photo(
        self,
        image_bytes: bytes,
        target_kb: int = 50,
        max_width: int = 300,
        max_height: int = 400,
        output_format: str = "jpeg",
    ) -> PhotoResizeResponse:
        """
        Resize and compress an image to exact KB requirement.
        Uses binary search on JPEG quality to hit the target size.
        """
        img = Image.open(io.BytesIO(image_bytes))

        # Convert RGBA to RGB for JPEG
        if img.mode in ("RGBA", "P"):
            background = Image.new("RGB", img.size, (255, 255, 255))
            if img.mode == "RGBA":
                background.paste(img, mask=img.split()[3])
            else:
                background.paste(img)
            img = background

        original_size_kb = len(image_bytes) // 1024

        # Resize to fit within max dimensions while maintaining aspect ratio
        img.thumbnail((max_width, max_height), Image.Resampling.LANCZOS)

        # Binary search on quality to hit target KB
        target_bytes = target_kb * 1024
        low, high = 5, 95
        best_buffer = None
        best_quality = 50

        for _ in range(15):  # Max 15 iterations
            mid = (low + high) // 2
            buffer = io.BytesIO()

            if output_format.lower() == "png":
                img.save(buffer, format="PNG", optimize=True)
            else:
                img.save(buffer, format="JPEG", quality=mid, optimize=True)

            size = buffer.tell()

            if size <= target_bytes:
                best_buffer = buffer
                best_quality = mid
                low = mid + 1  # Try higher quality
            else:
                high = mid - 1

            if abs(size - target_bytes) < 512:  # Within 0.5KB
                best_buffer = buffer
                break

        # If still too large, resize image further
        if best_buffer is None or best_buffer.tell() > target_bytes:
            scale = 0.9
            while scale > 0.3:
                new_size = (int(img.width * scale), int(img.height * scale))
                resized = img.resize(new_size, Image.Resampling.LANCZOS)
                buffer = io.BytesIO()
                resized.save(buffer, format="JPEG", quality=60, optimize=True)
                if buffer.tell() <= target_bytes:
                    best_buffer = buffer
                    img = resized
                    break
                scale -= 0.1

        if best_buffer is None:
            # Last resort: lowest quality
            best_buffer = io.BytesIO()
            img.save(best_buffer, format="JPEG", quality=10, optimize=True)

        final_bytes = best_buffer.getvalue()
        final_size_kb = len(final_bytes) // 1024

        return PhotoResizeResponse(
            original_size_kb=original_size_kb,
            final_size_kb=max(1, final_size_kb),
            width=img.width,
            height=img.height,
            format=output_format,
            image_base64=base64.b64encode(final_bytes).decode()
        )

    def convert_signature(
        self,
        image_bytes: bytes,
        target_kb: int = 20,
        max_width: int = 140,
        max_height: int = 60,
    ) -> PhotoResizeResponse:
        """
        Convert and resize signature image.
        Signature requirements are typically stricter (10-20KB, small dimensions).
        """
        return self.resize_photo(
            image_bytes=image_bytes,
            target_kb=target_kb,
            max_width=max_width,
            max_height=max_height,
            output_format="jpeg"
        )

    def get_requirement(self, portal_name: str = "default") -> dict:
        """Get photo requirements for a specific portal"""
        return self.COMMON_REQUIREMENTS.get(
            portal_name.lower(),
            self.COMMON_REQUIREMENTS["default"]
        )


# Singleton
image_processor = ImageProcessor()
