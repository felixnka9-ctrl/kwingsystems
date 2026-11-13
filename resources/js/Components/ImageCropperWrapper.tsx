"use client";

import { ChangeEvent, useState } from "react";
import RobustImageCropper from "./RobustImageCropper";

interface ImageCropperWrapperProps {
  name?: string;
  label?: string;
  description?: string;
  initialImage?: string;
  aspectRatio?: number | undefined;
  onFileReadyAction?: (file: File | null) => void;
}

export default function ImageCropperWrapper({
  name = "imageFile",
  label = "Upload Image File",
  description = "Choose an image and adjust the crop before uploading.",
  initialImage,
  aspectRatio = undefined,
  onFileReadyAction,
}: ImageCropperWrapperProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageSource, setImageSource] = useState<string | null>(null);
  const [croppedFile, setCroppedFile] = useState<File | null>(null);
  const [displayImage, setDisplayImage] = useState<string | null>(initialImage ?? null);
  const [isCropped, setIsCropped] = useState(false);
  const [isInitialImage, setIsInitialImage] = useState(!!initialImage);

  const cropSource = (url: string) => {
    try {
      const parsed = new URL(url, window.location.origin);
      if (parsed.origin !== window.location.origin) {
        return `/admin/image-proxy?url=${encodeURIComponent(url)}`;
      }
    } catch {
      return url;
    }

    return url;
  };

  const handleFileSelection = (event: ChangeEvent<HTMLInputElement>) => {
    event.preventDefault();
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setImageSource(reader.result as string);
      setEditorOpen(true);
      setSelectedFile(file);
      setCroppedFile(null); // Start with no crop
      setIsInitialImage(false);
    };
    reader.readAsDataURL(file);
  };

  const handleCropComplete = (croppedFile: File) => {
    setCroppedFile(croppedFile);
  };

  const handleApplyCrop = () => {
    // Use cropped file if available, otherwise use original selected file
    const fileToUse = croppedFile || selectedFile;
    if (fileToUse) {
      setSelectedFile(fileToUse);
      setIsCropped(!!croppedFile);

      // Create display URL for the image
      const reader = new FileReader();
      reader.onload = () => {
        setDisplayImage(reader.result as string);
      };
      reader.readAsDataURL(fileToUse);

      onFileReadyAction?.(fileToUse);
      setEditorOpen(false);
    }
  };

  const handleOpenCropper = async () => {
    // If we have a selected file (either from upload or previous crop), use it
    if (selectedFile) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageSource(reader.result as string);
        setEditorOpen(true);
        setCroppedFile(null);
      };
      reader.readAsDataURL(selectedFile);
    } else if (initialImage && isInitialImage) {
      // For initial image, try to convert to file first, otherwise use URL directly
      try {
        const response = await fetch(cropSource(initialImage), { credentials: "same-origin" });
        if (!response.ok) throw new Error("The existing image could not be loaded.");
        const blob = await response.blob();
        const file = new File([blob], "current-image.jpg", { type: blob.type || "image/jpeg" });
        setSelectedFile(file);
        setIsInitialImage(false);

        const reader = new FileReader();
        reader.onload = () => {
          setImageSource(reader.result as string);
          setEditorOpen(true);
          setCroppedFile(null);
        };
        reader.readAsDataURL(file);
      } catch (error) {
        // If fetch fails, use the URL directly
        setImageSource(initialImage);
        setEditorOpen(true);
        setCroppedFile(null);
      }
    }
  };

  const handleCancel = () => {
    setEditorOpen(false);
    setCroppedFile(null);
    setImageSource(null);
    // Don't reset selectedFile if it's the initial image or already cropped
    if (!isInitialImage && !isCropped) {
      setSelectedFile(null);
      setDisplayImage(null);
    }
  };

  if (editorOpen && imageSource) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-[#121A2D]">Crop Image</h3>
            <button
              type="button"
              onClick={handleCancel}
              className="text-gray-500 hover:text-gray-700"
            >
              Cancel
            </button>
          </div>
          <RobustImageCropper
            image={imageSource}
            onCropComplete={handleCropComplete}
            aspectRatio={aspectRatio}
          />
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              className="px-5 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyCrop}
              className="px-5 py-2.5 rounded-lg bg-[#121A2D] text-sm font-medium text-white hover:bg-[#1F2C3D] transition-colors"
            >
              Apply
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E7DCCF] bg-[#FCF8F0] p-4 text-[#1F2937] shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block font-body text-sm font-medium text-[#1F2937] mb-2">
            {label}
          </label>
          <p className="font-body text-xs text-gray-500 mb-3">{description}</p>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelection}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#D2B896] file:text-white hover:file:bg-[#c4a984]"
          />
        </div>

        {displayImage && (
          <div className="flex-1 min-w-[200px]">
            <label className="block font-body text-sm font-medium text-[#1F2937] mb-2">
              {isCropped ? "Cropped Image" : selectedFile ? "Selected Image" : "Current Image"}
            </label>
            <div
              role="button"
              tabIndex={0}
              className="relative group cursor-pointer"
              onClick={handleOpenCropper}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenCropper();
                }
              }}
            >
              <div className="flex items-center gap-2 p-3 bg-white rounded-lg border border-gray-200 group-hover:border-[#D2B896] transition-colors">
                <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center overflow-hidden">
                  <img src={displayImage} alt="Current" crossOrigin="anonymous" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#1F2937]">
                    {isCropped ? "Click to recrop" : selectedFile ? selectedFile.name : "Existing image"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {isCropped ? "Image has been cropped" : selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : "Click to crop existing image"}
                  </p>
                </div>
                <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                  <span className="text-xs font-medium text-[#1F2937] bg-white px-2 py-1 rounded shadow">
                    {isCropped ? "Recrop" : "Crop"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


