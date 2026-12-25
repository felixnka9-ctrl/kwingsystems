"use client";

import { ChangeEvent, useEffect, useState } from "react";
import RobustImageCropper from "./RobustImageCropper";
import { postJson } from "../lib/http";
import { getImageUrl } from "../lib/getImageUrl";

interface ImageCropperWrapperProps {
  name?: string;
  label?: string;
  description?: string;
  initialImage?: string;
  urlValue?: string;
  aspectRatio?: number | undefined;
  uploadEndpoint?: string;
  uploadFolder?: string;
  allowSvgBypass?: boolean;
  onFileReadyAction?: (file: File | null) => void;
  onUploadedUrlAction?: (url: string) => void;
}

export default function ImageCropperWrapper({
  name = "imageFile",
  label = "Upload Image File",
  description = "Choose an image and adjust the crop before uploading to Cloudflare.",
  initialImage,
  urlValue,
  aspectRatio = undefined,
  uploadEndpoint,
  uploadFolder,
  allowSvgBypass = false,
  onFileReadyAction,
  onUploadedUrlAction,
}: ImageCropperWrapperProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageSource, setImageSource] = useState<string | null>(null);
  const [croppedFile, setCroppedFile] = useState<File | null>(null);
  const [displayImage, setDisplayImage] = useState<string | null>(
    urlValue ? getImageUrl(urlValue) : initialImage ?? null
  );
  const [isCropped, setIsCropped] = useState(false);
  const [isInitialImage, setIsInitialImage] = useState(!!(urlValue || initialImage));
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (urlValue !== undefined) {
      const resolved = urlValue ? getImageUrl(urlValue) : null;
      setDisplayImage(resolved);
      if (urlValue && !selectedFile) {
        setIsInitialImage(true);
      }
    }
  }, [urlValue, selectedFile]);

  const cropSource = (url: string) => {
    if (/^(data|blob):/i.test(url)) return url;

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

  const uploadToCloudflare = async (file: File): Promise<string> => {
    if (!uploadEndpoint) {
      throw new Error("Upload endpoint is not configured.");
    }
    const formData = new FormData();
    formData.append("file", file, file.name);
    if (uploadFolder) {
      formData.append("folder", uploadFolder);
    }

    const response = await postJson<{ url?: string }>(uploadEndpoint, formData);
    if (!response.url) {
      throw new Error("Upload succeeded without returning a public URL.");
    }
    return response.url;
  };

  const handleFileSelection = async (event: ChangeEvent<HTMLInputElement>) => {
    event.preventDefault();
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadError(null);

    const isSvg = allowSvgBypass && (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg"));
    if (isSvg) {
      if (uploadEndpoint) {
        setUploading(true);
        try {
          const uploadedUrl = await uploadToCloudflare(file);
          setSelectedFile(null);
          setDisplayImage(getImageUrl(uploadedUrl));
          setIsCropped(false);
          setIsInitialImage(true);
          onFileReadyAction?.(null);
          onUploadedUrlAction?.(uploadedUrl);
        } catch (error) {
          setUploadError(error instanceof Error ? error.message : "Image upload failed.");
        } finally {
          setUploading(false);
        }
      } else {
        setSelectedFile(file);
        onFileReadyAction?.(file);
      }
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageSource(reader.result as string);
      setEditorOpen(true);
      setSelectedFile(file);
      setCroppedFile(null);
      setIsInitialImage(false);
    };
    reader.readAsDataURL(file);
  };

  const handleCropComplete = (file: File) => {
    setCroppedFile(file);
  };

  const handleApplyCrop = async () => {
    const fileToUse = croppedFile || selectedFile;
    if (!fileToUse) return;

    setUploadError(null);

    if (uploadEndpoint) {
      setUploading(true);
      try {
        const uploadedUrl = await uploadToCloudflare(fileToUse);
        setSelectedFile(fileToUse);
        setIsCropped(!!croppedFile);
        setDisplayImage(getImageUrl(uploadedUrl));
        setIsInitialImage(true);
        onFileReadyAction?.(null);
        onUploadedUrlAction?.(uploadedUrl);
        setEditorOpen(false);
        setImageSource(null);
      } catch (error) {
        setUploadError(error instanceof Error ? error.message : "Failed to upload cropped image.");
      } finally {
        setUploading(false);
      }
      return;
    }

    setSelectedFile(fileToUse);
    setIsCropped(!!croppedFile);

    const reader = new FileReader();
    reader.onload = () => {
      setDisplayImage(reader.result as string);
    };
    reader.readAsDataURL(fileToUse);

    onFileReadyAction?.(fileToUse);
    setEditorOpen(false);
  };

  const handleOpenCropper = async () => {
    setUploadError(null);

    if (selectedFile) {
      const reader = new FileReader();
      reader.onload = () => {
        setImageSource(reader.result as string);
        setEditorOpen(true);
        setCroppedFile(null);
      };
      reader.readAsDataURL(selectedFile);
      return;
    }

    const activeUrl = urlValue || initialImage;
    if (activeUrl && isInitialImage) {
      try {
        const response = await fetch(cropSource(getImageUrl(activeUrl)), { credentials: "same-origin" });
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
      } catch {
        setImageSource(cropSource(getImageUrl(activeUrl)));
        setEditorOpen(true);
        setCroppedFile(null);
      }
    }
  };

  const handleCancel = () => {
    if (uploading) return;
    setEditorOpen(false);
    setCroppedFile(null);
    setImageSource(null);
    setUploadError(null);
    if (!isInitialImage && !isCropped) {
      setSelectedFile(null);
      setDisplayImage(urlValue ? getImageUrl(urlValue) : initialImage ?? null);
    }
  };

  if (editorOpen && imageSource) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-[#121A2D]">Crop Image</h3>
              {uploadEndpoint && (
                <p className="text-xs text-gray-500">
                  Adjust the crop, then click Apply &amp; Upload to save directly to Cloudflare R2.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleCancel}
              disabled={uploading}
              className="text-gray-500 hover:text-gray-700 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>

          {uploadError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {uploadError}
            </div>
          )}

          <RobustImageCropper
            image={imageSource}
            onCropComplete={handleCropComplete}
            aspectRatio={aspectRatio}
          />
          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              disabled={uploading}
              className="px-5 py-2.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyCrop}
              disabled={uploading || !croppedFile}
              className="px-5 py-2.5 rounded-lg bg-[#121A2D] text-sm font-medium text-white hover:bg-[#1F2C3D] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {uploading ? "Uploading to Cloudflare..." : uploadEndpoint ? "Apply & Upload" : "Apply"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#E7DCCF] bg-[#FCF8F0] p-4 text-[#1F2937] shadow-[0_14px_40px_rgba(15,23,42,0.08)]">
      {uploadError && (
        <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {uploadError}
        </div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="block font-body text-sm font-medium text-[#1F2937] mb-2">
            {label}
          </label>
          <p className="font-body text-xs text-gray-500 mb-3">{description}</p>
          <input
            type="file"
            name={name}
            accept={allowSvgBypass ? "image/jpeg,image/png,image/gif,image/webp,image/svg+xml" : "image/jpeg,image/png,image/gif,image/webp"}
            disabled={uploading}
            onChange={handleFileSelection}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#D2B896] file:text-white hover:file:bg-[#c4a984] disabled:opacity-60"
          />
          {uploading && (
            <p className="mt-2 text-xs font-medium text-[#121A2D]">Uploading image to Cloudflare R2...</p>
          )}
        </div>

        {displayImage && (
          <div className="flex-1 min-w-[200px]">
            <label className="block font-body text-sm font-medium text-[#1F2937] mb-2">
              {isCropped ? "Cropped & Uploaded Image" : selectedFile ? "Selected Image" : "Current Image"}
            </label>
            <div
              role="button"
              tabIndex={0}
              className="relative group cursor-pointer"
              onClick={handleOpenCropper}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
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
                  <p className="text-sm font-medium text-[#1F2937] truncate">
                    {isCropped ? "Click to recrop" : selectedFile ? selectedFile.name : "Existing image"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {isCropped
                      ? "Cropped and ready"
                      : selectedFile
                        ? `${(selectedFile.size / 1024).toFixed(1)} KB`
                        : "Click to crop existing image"}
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
