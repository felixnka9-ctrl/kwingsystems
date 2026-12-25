"use client";

import { useState, useCallback, useRef, useEffect, type SyntheticEvent } from "react";
import ReactCrop, {
  Crop,
  PixelCrop,
  centerCrop,
  makeAspectCrop,
} from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

interface RobustImageCropperProps {
  image: string;
  onCropComplete: (croppedImage: File) => void;
  aspectRatio?: number;
  shape?: "rect" | "round";
  zoomWithScroll?: boolean;
}
const ratioOptions = [
  { label: "Free", value: "free", ratio: undefined },
  { label: "1:1 (px)", value: "1:1", ratio: 1 },
  { label: "4:3 (px)", value: "4:3", ratio: 4 / 3 },
  { label: "3:2 (px)", value: "3:2", ratio: 3 / 2 },
  { label: "16:9 (px)", value: "16:9", ratio: 16 / 9 },
  { label: "9:16 (px)", value: "9:16", ratio: 9 / 16 },
  { label: "3:4 (px)", value: "3:4", ratio: 3 / 4 },
  { label: "2:3 (px)", value: "2:3", ratio: 2 / 3 },
  { label: "5:4 (px)", value: "5:4", ratio: 5 / 4 },
  { label: "4:5 (px)", value: "4:5", ratio: 4 / 5 },
  { label: "21:9 (px)", value: "21:9", ratio: 21 / 9 },
  { label: "2:1 (px)", value: "2:1", ratio: 2 },
  { label: "1:2 (px)", value: "1:2", ratio: 1 / 2 },
];

const templateOptions = [
  { label: "Service Item (16:10)", value: "service", ratio: 16 / 10 },
  { label: "Project (4:3)", value: "project", ratio: 4 / 3 },
  { label: "Team Member (3:4)", value: "team", ratio: 3 / 4 },
];

// Builds a centered crop that actually respects the given aspect ratio,
// based on the CURRENT rendered size of the image element.
function buildCenteredCrop(
  ratio: number | undefined,
  mediaWidth: number,
  mediaHeight: number
): Crop {
  if (!ratio) {
    // Free crop -> just cover the whole image
    return { unit: "%", width: 100, height: 100, x: 0, y: 0 };
  }

  return centerCrop(
    makeAspectCrop(
      {
        unit: "%",
        width: 100,
      },
      ratio,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

export default function RobustImageCropper({
  image,
  onCropComplete,
  aspectRatio = undefined,
  shape = "rect",
  zoomWithScroll = false,
}: RobustImageCropperProps) {
  const [crop, setCrop] = useState<Crop>({
    unit: "%",
    width: 100,
    height: 100,
    x: 0,
    y: 0,
  });
  const [completedCrop, setCompletedCrop] = useState<PixelCrop | null>(null);
  const [selectedRatio, setSelectedRatio] = useState<number | undefined>(aspectRatio);
  const [showRatios, setShowRatios] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const onComplete = useCallback((crop: PixelCrop) => {
    // react-image-crop already gives pixel coords on onComplete when the
    // crop unit is "px" (see ReactCrop's onComplete callback contract) -
    // we just make sure it's fully in px units here.
    const img = imgRef.current;
    if (!img) return;

    const pixelCrop: PixelCrop = {
      unit: "px",
      x: crop.x,
      y: crop.y,
      width: crop.width,
      height: crop.height,
    };
    setCompletedCrop(pixelCrop);
  }, []);

  const onImageLoad = useCallback(
    (e: SyntheticEvent<HTMLImageElement>) => {
      const { naturalWidth, naturalHeight, width, height } = e.currentTarget;

      // Store image dimensions for responsive sizing
      setImageDimensions({ width: naturalWidth, height: naturalHeight });

      // Build the initial crop respecting whatever ratio is currently active
      const initialCrop = buildCenteredCrop(selectedRatio, width, height);
      setCrop(initialCrop);

      // Convert that percentage crop into pixel coords (against the
      // *displayed* size) so the preview canvas effect can scale correctly.
      const pixelCrop: PixelCrop = {
        unit: "px",
        x: (initialCrop.x / 100) * width,
        y: (initialCrop.y / 100) * height,
        width: (initialCrop.width / 100) * width,
        height: (initialCrop.height / 100) * height,
      };
      setCompletedCrop(pixelCrop);
    },
    [selectedRatio]
  );

  const handleRatioChange = useCallback((ratio: number | undefined) => {
    setSelectedRatio(ratio);

    const img = imgRef.current;
    if (!img) return;

    // Rebuild the crop box so it actually matches the chosen ratio,
    // centered on the currently displayed image size.
    const nextCrop = buildCenteredCrop(ratio, img.width, img.height);
    setCrop(nextCrop);

    const pixelCrop: PixelCrop = {
      unit: "px",
      x: (nextCrop.x / 100) * img.width,
      y: (nextCrop.y / 100) * img.height,
      width: (nextCrop.width / 100) * img.width,
      height: (nextCrop.height / 100) * img.height,
    };
    setCompletedCrop(pixelCrop);
  }, []);

  useEffect(() => {
    if (aspectRatio !== undefined) {
      handleRatioChange(aspectRatio);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aspectRatio]);

  useEffect(() => {
    if (!completedCrop || !imgRef.current || !canvasRef.current) {
      return;
    }
    if (completedCrop.width === 0 || completedCrop.height === 0) {
      return;
    }

    const image = imgRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      return;
    }

    // Get the actual displayed dimensions of the image
    const displayedWidth = image.width;
    const displayedHeight = image.height;

    // Calculate scale factors between displayed and natural dimensions
    const scaleX = image.naturalWidth / displayedWidth;
    const scaleY = image.naturalHeight / displayedHeight;

    // Set canvas to the actual cropped size in natural dimensions
    canvas.width = Math.max(1, Math.round(completedCrop.width * scaleX));
    canvas.height = Math.max(1, Math.round(completedCrop.height * scaleY));

    // Draw the cropped region from the natural image
    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const fileName = `cropped-${Date.now()}.jpg`;
        const croppedFile = new File([blob], fileName, { type: "image/jpeg" });
        onCropComplete(croppedFile);
      },
      "image/jpeg",
      1.0
    );
  }, [completedCrop, onCropComplete]);

  return (
    <div className="w-full">
      <div className="relative mb-3">
        <div className="flex gap-4">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowRatios(!showRatios)}
              className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition"
            >
              <span>Aspect Ratio</span>
              <svg
                className={`w-4 h-4 transition-transform ${showRatios ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {showRatios && (
              <div className="absolute top-full left-0 mt-2 z-10 flex flex-col gap-1 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-2 bg-white shadow-lg">
                {ratioOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      handleRatioChange(option.ratio);
                      setShowRatios(false);
                    }}
                    className={`text-left px-3 py-2 text-sm rounded transition ${
                      selectedRatio === option.ratio
                        ? "bg-[#E8A33D] text-[#2A1A04]"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTemplates(!showTemplates)}
              className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition"
            >
              <span>Template</span>
              <svg
                className={`w-4 h-4 transition-transform ${showTemplates ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {showTemplates && (
              <div className="absolute top-full left-0 mt-2 z-10 flex flex-col gap-1 max-h-48 overflow-y-auto border border-gray-200 rounded-lg p-2 bg-white shadow-lg">
                {templateOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      handleRatioChange(option.ratio);
                      setShowTemplates(false);
                    }}
                    className={`text-left px-3 py-2 text-sm rounded transition ${
                      selectedRatio === option.ratio
                        ? "bg-[#E8A33D] text-[#2A1A04]"
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="relative bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center p-4" style={{ minHeight: "200px" }}>
        <div className="relative" style={{
          maxWidth: '100%',
          width: 'auto'
        }}>
          <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={onComplete}
            aspect={selectedRatio}
            keepSelection={false}
            ruleOfThirds={false}
            circularCrop={shape === "round"}
          >
            <img
              ref={imgRef}
              alt="Crop me"
              src={image}
              onLoad={onImageLoad}
              style={{
                maxWidth: "100%",
                maxHeight: "600px",
                width: 'auto',
                height: 'auto',
                display: 'block'
              }}
            />
          </ReactCrop>
        </div>
      </div>
      <canvas
        ref={canvasRef}
        style={{ display: "none" }}
      />
    </div>
  );
}


