"use client";

import { useMemo } from "react";
import { generateQrMatrix } from "@/lib/vouchers/qrEncoder";

export interface VoucherQrCodeProps {
  value: string;
  size?: number;
  label?: string;
}

/**
 * Renders a 100% client-side high-contrast SVG QR Code with 4-module quiet zone for offline scanning.
 */
export function VoucherQrCode({
  value,
  size = 176,
  label = "QR Code de validação do voucher Gustus",
}: VoucherQrCodeProps) {
  const { modules, viewBoxSize, pathData } = useMemo(() => {
    const matrix = generateQrMatrix(value);
    const count = matrix.length;
    const quietZone = 4;
    const total = count + quietZone * 2;
    const segments: string[] = [];

    for (let row = 0; row < count; row += 1) {
      for (let col = 0; col < count; col += 1) {
        if (matrix[row][col]) {
          segments.push(`M${col + quietZone},${row + quietZone}h1v1h-1z`);
        }
      }
    }

    return {
      modules: count,
      viewBoxSize: total,
      pathData: segments.join(""),
    };
  }, [value]);

  return (
    <svg
      role="img"
      aria-label={label}
      data-qr-modules={modules}
      width={size}
      height={size}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      shapeRendering="crispEdges"
      className="block rounded-[0.5rem] bg-[#FDFBF7]"
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill="#FDFBF7" />
      <path d={pathData} fill="#2A0006" />
    </svg>
  );
}
