import { useEffect, useRef, useState } from "react";
import { BarcodeFormat, BrowserMultiFormatReader } from "@zxing/browser";
import type { IScannerControls } from "@zxing/browser";
import "./BarcodeScanner.css";

type BarcodeScannerProps = {
  onScan: (barcode: string) => void;
};

type CameraZoomRange = {
  min: number;
  max: number;
  value: number;
};

type ZoomMediaTrackCapabilities = MediaTrackCapabilities & {
  zoom?: DoubleRange;
};

type ZoomMediaTrackConstraintSet = MediaTrackConstraintSet & {
  zoom?: number;
};

function getCameraError(error: unknown): string {
  if (error instanceof DOMException) {
    if (
      error.name === "NotAllowedError" ||
      error.name === "PermissionDeniedError"
    ) {
      return "Camera access was denied. Allow access in your browser settings or enter the barcode manually.";
    }
    if (
      error.name === "NotFoundError" ||
      error.name === "DevicesNotFoundError"
    ) {
      return "No camera was found. Enter the barcode manually.";
    }
    if (
      error.name === "NotReadableError" ||
      error.name === "TrackStartError"
    ) {
      return "The camera is unavailable or in use by another app. Enter the barcode manually.";
    }
  }
  return "Could not start the camera. Check camera permissions or enter the barcode manually.";
}

export default function BarcodeScanner({ onScan }: BarcodeScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onScanRef = useRef(onScan);
  const [error, setError] = useState<string | null>(null);
  const [zoomRange, setZoomRange] = useState<CameraZoomRange | null>(null);
  const [zoomError, setZoomError] = useState<string | null>(null);
  const zoomTrackRef = useRef<MediaStreamTrack | null>(null);

  async function handleZoomChange(value: number) {
    const track = zoomTrackRef.current;
    if (!track) {
      return;
    }

    setZoomRange((current) => (current ? { ...current, value } : current));
    setZoomError(null);
    try {
      await track.applyConstraints({
        advanced: [{ zoom: value } as ZoomMediaTrackConstraintSet],
      });
    } catch {
      const actualZoom = track.getSettings().zoom;
      if (typeof actualZoom === "number") {
        setZoomRange((current) =>
          current ? { ...current, value: actualZoom } : current,
        );
      }
      setZoomError("Camera zoom could not be changed.");
    }
  }

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    let disposed = false;
    let hasScanned = false;
    let controls: IScannerControls | null = null;

    async function startCamera() {
      if (!window.isSecureContext) {
        setError(
          "Camera scanning requires HTTPS or localhost. Open the secure app address or enter the barcode manually.",
        );
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          "Camera scanning is not available in this browser. Enter the barcode manually.",
        );
        return;
      }

      const video = videoRef.current;
      if (!video) {
        return;
      }

      const reader = new BrowserMultiFormatReader();
      reader.possibleFormats = [
        BarcodeFormat.EAN_8,
        BarcodeFormat.EAN_13,
        BarcodeFormat.UPC_A,
        BarcodeFormat.UPC_E,
      ];

      try {
        controls = await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: "environment" } } },
          video,
          (result, _error, scannerControls) => {
            if (!result || disposed || hasScanned) {
              return;
            }
            hasScanned = true;
            scannerControls.stop();
            onScanRef.current(result.getText());
          },
        );
        if (disposed) {
          controls.stop();
          return;
        }

        const stream = video.srcObject;
        const track =
          stream instanceof MediaStream ? stream.getVideoTracks()[0] : null;
        if (!track) {
          return;
        }

        if (typeof track.getCapabilities !== "function") {
          return;
        }
        const capabilities = track.getCapabilities() as ZoomMediaTrackCapabilities;
        const zoom = capabilities.zoom;
        if (
          !zoom ||
          typeof zoom.min !== "number" ||
          typeof zoom.max !== "number" ||
          zoom.max <= zoom.min
        ) {
          return;
        }

        const initialZoom = Math.min(Math.max(2, zoom.min), zoom.max);
        zoomTrackRef.current = track;
        try {
          await track.applyConstraints({
            advanced: [{ zoom: initialZoom } as ZoomMediaTrackConstraintSet],
          });
          if (!disposed) {
            setZoomRange({ min: zoom.min, max: zoom.max, value: initialZoom });
          }
        } catch {
          zoomTrackRef.current = null;
        }
      } catch (cameraError) {
        if (!disposed) {
          setError(getCameraError(cameraError));
        }
      }
    }

    void startCamera();
    return () => {
      disposed = true;
      zoomTrackRef.current = null;
      controls?.stop();
    };
  }, []);

  return (
    <div
      aria-label="Barcode scanner"
      className="barcode-scanner"
      role="region"
    >
      {error ? (
        <p className="barcode-scanner__error" role="alert">
          {error}
        </p>
      ) : (
        <>
          <div className="barcode-scanner__viewport">
            <video
              aria-label="Camera preview for barcode scanning"
              autoPlay
              className="barcode-scanner__video"
              muted
              playsInline
              ref={videoRef}
            />
            <div aria-hidden="true" className="barcode-scanner__overlay">
              <span className="barcode-scanner__frame" />
            </div>
          </div>
          <p className="barcode-scanner__hint" role="status">
            Center the barcode inside the frame.
          </p>
          {zoomRange && (
            <label className="barcode-scanner__zoom">
              <span>Zoom {zoomRange.value.toFixed(1)}×</span>
              <input
                aria-label="Camera zoom"
                max={zoomRange.max}
                min={zoomRange.min}
                onChange={(event) =>
                  void handleZoomChange(Number(event.target.value))
                }
                step="0.1"
                type="range"
                value={zoomRange.value}
              />
            </label>
          )}
          {zoomError && (
            <p className="barcode-scanner__error" role="alert">
              {zoomError}
            </p>
          )}
        </>
      )}
    </div>
  );
}
