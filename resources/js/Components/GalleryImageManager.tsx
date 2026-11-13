import { useState, type ChangeEvent } from "react";
import RobustImageCropper from "./RobustImageCropper";

export interface GalleryImage {
  id: string;
  file: File;
  preview: string;
}

interface GalleryImageManagerProps {
  images: GalleryImage[];
  onImagesChange: (images: GalleryImage[]) => void;
}

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const cropSource = (url: string) => {
  // Local previews are data/blob URLs and must stay client-side. Sending
  // them through the R2 proxy makes the proxy reject the URL and leaves the
  // cropper with no image when several files are selected at once.
  if (/^(data|blob):/i.test(url)) return url;

  try {
    const parsed = new URL(url, window.location.origin);
    return parsed.origin === window.location.origin
      ? url
      : `/admin/image-proxy?url=${encodeURIComponent(url)}`;
  } catch {
    return url;
  }
};

const readPreview = (file: File): Promise<string> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result as string);
  reader.onerror = () => reject(reader.error ?? new Error("Could not read image."));
  reader.readAsDataURL(file);
});

export default function GalleryImageManager({ images, onImagesChange }: GalleryImageManagerProps) {
  const [currentCropIndex, setCurrentCropIndex] = useState<number | null>(null);
  const [croppedFile, setCroppedFile] = useState<File | null>(null);
  const [batchUploadMode, setBatchUploadMode] = useState(false);
  const [pendingImages, setPendingImages] = useState<Array<{ id: string; file: File; preview: string }>>([]);
  const [currentBatchIndex, setCurrentBatchIndex] = useState(0);
  const [batchCroppedFile, setBatchCroppedFile] = useState<File | null>(null);
  const [batchAcceptedImages, setBatchAcceptedImages] = useState<GalleryImage[]>([]);

  const handleImageAdd = async (event: ChangeEvent<HTMLInputElement>) => {
    event.preventDefault();
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;

    try {
      const newImages = await Promise.all(files.map(async (file) => ({
        id: newId(),
        file,
        preview: await readPreview(file),
      })));

      setPendingImages(newImages);
      setCurrentBatchIndex(0);
      setBatchCroppedFile(null);
      setBatchAcceptedImages([]);
      setBatchUploadMode(true);
    } catch {
      setPendingImages([]);
      setBatchUploadMode(false);
      setBatchAcceptedImages([]);
    }
  };

  const finishBatchItem = (image: GalleryImage) => {
    const acceptedImages = [...batchAcceptedImages, image];
    setBatchAcceptedImages(acceptedImages);
    setBatchCroppedFile(null);

    if (currentBatchIndex < pendingImages.length - 1) {
      setCurrentBatchIndex((index) => index + 1);
      return;
    }

    onImagesChange([...images, ...acceptedImages]);
    setBatchUploadMode(false);
    setPendingImages([]);
    setCurrentBatchIndex(0);
    setBatchAcceptedImages([]);
  };

  const handleApplyBatchCrop = async () => {
    if (!batchCroppedFile || currentBatchIndex >= pendingImages.length) return;

    finishBatchItem({
      id: newId(),
      file: batchCroppedFile,
      preview: await readPreview(batchCroppedFile),
    });
  };

  const handleSkipBatchCrop = () => {
    if (currentBatchIndex >= pendingImages.length) return;

    const pendingImage = pendingImages[currentBatchIndex];
    finishBatchItem({
      id: newId(),
      file: pendingImage.file,
      preview: pendingImage.preview,
    });
  };

  const handleCancelBatch = () => {
    setBatchUploadMode(false);
    setPendingImages([]);
    setCurrentBatchIndex(0);
    setBatchCroppedFile(null);
    setBatchAcceptedImages([]);
  };

  const handleSkipRemainingBatch = () => {
    const remainingImages = pendingImages.slice(currentBatchIndex).map((pendingImage) => ({
      id: newId(),
      file: pendingImage.file,
      preview: pendingImage.preview,
    }));

    onImagesChange([...images, ...batchAcceptedImages, ...remainingImages]);
    setBatchUploadMode(false);
    setPendingImages([]);
    setCurrentBatchIndex(0);
    setBatchCroppedFile(null);
    setBatchAcceptedImages([]);
  };

  const handleApplyCrop = async () => {
    if (!croppedFile || currentCropIndex === null || !images[currentCropIndex]) return;

    const updatedImages = [...images];
    updatedImages[currentCropIndex] = {
      ...updatedImages[currentCropIndex],
      // A cropped existing image is now a new upload and must not be sent
      // back as a data URL in the existing gallery URL list.
      id: updatedImages[currentCropIndex].id.startsWith("existing-") ? newId() : updatedImages[currentCropIndex].id,
      file: croppedFile,
      preview: await readPreview(croppedFile),
    };
    onImagesChange(updatedImages);
    setCurrentCropIndex(null);
    setCroppedFile(null);
  };

  const handleImageRemove = (index: number) => {
    onImagesChange(images.filter((_, imageIndex) => imageIndex !== index));
  };

  const handleImageReorder = (fromIndex: number, toIndex: number) => {
    const updatedImages = [...images];
    const [movedImage] = updatedImages.splice(fromIndex, 1);
    updatedImages.splice(toIndex, 0, movedImage);
    onImagesChange(updatedImages);
  };

  if (batchUploadMode && pendingImages.length > 0) {
    const currentImage = pendingImages[currentBatchIndex];

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-[#121A2D]">Crop Image {currentBatchIndex + 1} of {pendingImages.length}</h3>
              <p className="text-sm text-gray-500">Process each image or skip to add the original.</p>
            </div>
            <button type="button" onClick={handleCancelBatch} className="text-gray-500 hover:text-gray-700">Cancel All</button>
          </div>
          <RobustImageCropper key={currentImage.id} image={cropSource(currentImage.preview)} onCropComplete={setBatchCroppedFile} />
          <div className="mt-6 flex items-center justify-between border-t border-gray-200 pt-4">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleSkipBatchCrop} className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">Use Original &amp; Continue</button>
              <button type="button" onClick={handleSkipRemainingBatch} className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-500 hover:bg-gray-50">Skip Remaining</button>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={handleCancelBatch} className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel All</button>
              <button type="button" onClick={handleApplyBatchCrop} disabled={!batchCroppedFile} className="rounded-lg bg-[#121A2D] px-5 py-2.5 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:bg-[#1F2C3D]">{currentBatchIndex < pendingImages.length - 1 ? "Next Image" : "Finish"}</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentCropIndex !== null && images[currentCropIndex]) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#121A2D]">Crop Gallery Image {currentCropIndex + 1}</h3>
            <button type="button" onClick={() => { setCurrentCropIndex(null); setCroppedFile(null); }} className="text-gray-500 hover:text-gray-700">Cancel</button>
          </div>
          <RobustImageCropper key={images[currentCropIndex].id} image={cropSource(images[currentCropIndex].preview)} onCropComplete={setCroppedFile} />
          <div className="mt-6 flex justify-end gap-3 border-t border-gray-200 pt-4">
            <button type="button" onClick={() => { setCurrentCropIndex(null); setCroppedFile(null); }} className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
            <button type="button" onClick={handleApplyCrop} disabled={!croppedFile} className="rounded-lg bg-[#121A2D] px-5 py-2.5 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 hover:bg-[#1F2C3D]">Apply Crop</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700">Gallery Images</label>
        <span className="text-sm text-gray-500">{images.length} image(s)</span>
      </div>

      {images.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <div className="max-h-96 overflow-y-auto">
            <div className="grid grid-cols-2 gap-4 p-4 md:grid-cols-3 lg:grid-cols-4">
              {images.map((image, index) => (
                <div key={image.id} className="group relative">
                  <div className="aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
                    <img src={image.preview} alt={`Gallery image ${index + 1}`} className="h-full w-full object-cover" />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center gap-2 rounded-lg bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                    <button type="button" onClick={() => { setCurrentCropIndex(index); setCroppedFile(null); }} className="rounded bg-white px-3 py-1.5 text-sm font-medium text-gray-800 hover:bg-gray-100">Crop</button>
                    <button type="button" onClick={() => handleImageRemove(index)} className="rounded bg-red-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-600">Remove</button>
                  </div>
                  <div className="absolute left-2 top-2 rounded bg-black/60 px-2 py-1 text-xs text-white">{index + 1}</div>
                  {index > 0 && <button type="button" onClick={() => handleImageReorder(index, index - 1)} className="absolute -left-2 top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-600 shadow-md hover:bg-gray-100">←</button>}
                  {index < images.length - 1 && <button type="button" onClick={() => handleImageReorder(index, index + 1)} className="absolute -right-2 top-1/2 z-10 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-600 shadow-md hover:bg-gray-100">→</button>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="rounded-lg border-2 border-dashed border-gray-300 p-8 text-center transition-colors hover:border-[#D2B896]">
        <input type="file" accept="image/*" multiple onChange={handleImageAdd} className="hidden" id="add-gallery-image" />
        <label htmlFor="add-gallery-image" className="cursor-pointer">
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100"><svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg></div>
            <div className="text-center"><span className="block text-sm font-medium text-gray-700">Upload Images</span><span className="mt-1 block text-xs text-gray-500">Select multiple images to crop each one</span></div>
          </div>
        </label>
      </div>
    </div>
  );
}
