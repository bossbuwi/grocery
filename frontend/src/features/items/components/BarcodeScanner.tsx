import { useEffect, useRef, useState } from "react";
import { BarcodeFormat, BrowserMultiFormatReader } from "@zxing/browser";
import type { IScannerControls } from "@zxing/browser";
import "./BarcodeScanner.css";

type BarcodeScannerProps = {
  onScan: (barcode: string) => void;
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
          <video
            aria-label="Camera preview for barcode scanning"
            autoPlay
            className="barcode-scanner__video"
            muted
            playsInline
            ref={videoRef}
          />
          <p className="barcode-scanner__hint" role="status">
            Point the camera at the product barcode.
          </p>
        </>
      )}
    </div>
  );
}
