import { useState, useCallback, RefObject, useRef, ChangeEvent } from "react";
import { compressImage } from "../utils/helpers";

export function useChatImageHandler(externalRef?: RefObject<HTMLInputElement | null>) {
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const localRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = externalRef || localRef;

  const triggerImageUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, [fileInputRef]);

  const handleImageFile = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawBase64 = reader.result as string;
        try {
          const compressed = await compressImage(rawBase64);
          setAttachedImage(compressed);
        } catch (err) {
          setAttachedImage(rawBase64);
        }
      };
      reader.readAsDataURL(file);
    }
  }, []);

  return {
    attachedImage,
    setAttachedImage,
    triggerImageUpload,
    handleImageFile,
  };
}
