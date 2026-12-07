import React, { useRef, useState } from "react";
import { Printer } from "lucide-react";
import receiptTemplateEn from "@/assets/receipt-template-en.jpg";
import receiptTemplateMr from "@/assets/receipt-template-mr.jpg";
import { Button } from "@/components/ui/button";
import { type DonationRecord } from "@/lib/adminStore";
import { amountToIndianWords } from "@/lib/numberToWords";

interface HalfA4ReceiptProps {
  receipt: DonationRecord;
  onClose?: () => void;
}

export function HalfA4Receipt({ receipt, onClose }: HalfA4ReceiptProps) {
  const [lang, setLang] = useState<"en" | "mr">("en");
  const sheetRef = useRef<HTMLDivElement>(null);

  const isMr = lang === "mr";
  const templateImg = isMr ? receiptTemplateMr : receiptTemplateEn;
  const amountWords = amountToIndianWords(receipt.amount);

  const handlePrintHalfA4 = () => {
    const node = sheetRef.current;
    if (!node) {
      window.print();
      return;
    }

    const printWin = window.open("", "_blank", "width=900,height=650");
    if (!printWin) {
      window.print();
      return;
    }

    const absImgUrl = new URL(templateImg, window.location.origin).href;
    const clonedHtml = node.outerHTML.replace(/src="[^"]*"/, `src="${absImgUrl}"`);

    printWin.document.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Receipt ${receipt.receiptNo}</title>
  <style>
    @page {
      size: 210mm 148.5mm;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      width: 210mm;
      height: 148.5mm;
      font-family: Arial, Helvetica, sans-serif;
      overflow: hidden;
    }
    .receipt-canvas {
      position: relative;
      width: 210mm !important;
      height: 148.5mm !important;
      overflow: hidden;
    }
  </style>
</head>
<body>
  ${clonedHtml}
  <script>
    window.onload = function() {
      setTimeout(function() {
        window.focus();
        window.print();
      }, 300);
    };
  </script>
</body>
</html>`);
    printWin.document.close();
  };

  // Exact field coordinates mapped onto the 1024x713 English & Marathi Trust Receipt templates.
  // Line fields use `bottomAnchor: true` (`translateY(-100%)`) so text always sits strictly ABOVE the underline.
  const fields: {
    key: string;
    text: string;
    top: string;
    left: string;
    width: string;
    fontSize?: string;
    fontWeight?: number;
    bottomAnchor?: boolean;
    centerAnchor?: boolean;
  }[] = isMr
    ? [
        { key: "receiptNo", text: receipt.receiptNo, top: "38.1%", left: "37.5%", width: "14%", bottomAnchor: true },
        { key: "date", text: receipt.date, top: "38.1%", left: "77.5%", width: "16%", bottomAnchor: true },
        { key: "donor", text: receipt.donor, top: "43.7%", left: "42.5%", width: "51.5%", bottomAnchor: true },
        {
          key: "address",
          text: receipt.address || "Mumbai, Maharashtra",
          top: "49.7%",
          left: "33.5%",
          width: "53%",
          bottomAnchor: true,
        },
        { key: "words", text: amountWords, top: "56.1%", left: "26.5%", width: "42.5%", fontSize: "10.5px", bottomAnchor: true },
        { key: "mode", text: receipt.mode, top: "64.1%", left: "43%", width: "13.5%", bottomAnchor: true },
        {
          key: "fund",
          text: `${receipt.fund}${receipt.tax80G ? " (80G)" : ""}`,
          top: "62.1%",
          left: "61%",
          width: "30%",
          bottomAnchor: true,
        },
        {
          key: "amount",
          text: `${receipt.amount.toLocaleString("en-IN")}/-`,
          top: "72.16%",
          left: "15.5%",
          width: "13.5%",
          fontSize: "18px",
          fontWeight: 800,
          centerAnchor: true,
        },
        { key: "phone", text: receipt.phone, top: "83.03%", left: "18.5%", width: "19%", centerAnchor: true },
        { key: "pan", text: receipt.pan || "-", top: "83.03%", left: "45%", width: "15%", centerAnchor: true },
        { key: "aadhar", text: receipt.aadhar || "-", top: "83.03%", left: "70.5%", width: "15%", centerAnchor: true },
      ]
    : [
        { key: "receiptNo", text: receipt.receiptNo, top: "36.8%", left: "41.5%", width: "14%", bottomAnchor: true },
        { key: "date", text: receipt.date, top: "36.8%", left: "78.5%", width: "16%", bottomAnchor: true },
        { key: "donor", text: receipt.donor, top: "43.0%", left: "50%", width: "44.5%", bottomAnchor: true },
        {
          key: "address",
          text: receipt.address || "Mumbai, Maharashtra",
          top: "48.9%",
          left: "37.5%",
          width: "56.5%",
          bottomAnchor: true,
        },
        { key: "words", text: amountWords, top: "55.2%", left: "48%", width: "46.5%", fontSize: "10.5px", bottomAnchor: true },
        { key: "mode", text: receipt.mode, top: "61.8%", left: "61.5%", width: "19%", bottomAnchor: true },
        {
          key: "fund",
          text: `${receipt.fund}${receipt.tax80G ? " (80G)" : ""}`,
          top: "67.7%",
          left: "28.5%",
          width: "35%",
          bottomAnchor: true,
        },
        {
          key: "amount",
          text: `${receipt.amount.toLocaleString("en-IN")}/-`,
          top: "75.25%",
          left: "15.5%",
          width: "13.5%",
          fontSize: "18px",
          fontWeight: 800,
          centerAnchor: true,
        },
        { key: "phone", text: receipt.phone, top: "85.34%", left: "17.5%", width: "19%", centerAnchor: true },
        { key: "pan", text: receipt.pan || "-", top: "85.34%", left: "45%", width: "15%", centerAnchor: true },
        { key: "aadhar", text: receipt.aadhar || "-", top: "85.34%", left: "72.5%", width: "15%", centerAnchor: true },
      ];

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg bg-secondary p-1 text-xs">
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`rounded-md px-3 py-1 font-semibold transition ${
              lang === "en" ? "bg-maroon text-gold-foreground" : "text-maroon"
            }`}
          >
            English Slip
          </button>
          <button
            type="button"
            onClick={() => setLang("mr")}
            className={`rounded-md px-3 py-1 font-semibold transition ${
              lang === "mr" ? "bg-maroon text-gold-foreground" : "text-maroon"
            }`}
          >
            मराठी पावती
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground font-mono">
            Half A4 (210mm × 148.5mm)
          </span>
          {onClose && (
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            onClick={handlePrintHalfA4}
            className="bg-maroon text-gold-foreground hover:bg-maroon/90 text-xs"
          >
            <Printer className="h-3.5 w-3.5 mr-1.5" /> Print Half-A4 Slip
          </Button>
        </div>
      </div>

      {/* Receipt Image with Dynamic Text Overlay */}
      <div className="overflow-x-auto rounded-lg border border-border bg-stone-100 p-2 sm:p-4">
        <div
          ref={sheetRef}
          className="receipt-canvas mx-auto shadow-md select-none"
          style={{
            position: "relative",
            width: "210mm",
            height: "148.5mm",
            overflow: "hidden",
            backgroundColor: "#ffffff",
          }}
        >
          <img
            src={templateImg}
            alt="Shree Akkalkot Swami Samarth Math Receipt"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "fill",
              display: "block",
            }}
          />

          {fields.map((f) => (
            <div
              key={f.key}
              style={{
                position: "absolute",
                top: f.top,
                left: f.left,
                width: f.width,
                fontSize: f.fontSize || "11.5px",
                fontWeight: f.fontWeight || 700,
                color: "#1a1412",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                transform: f.bottomAnchor
                  ? "translateY(-100%)"
                  : f.centerAnchor
                  ? "translateY(-50%)"
                  : undefined,
                zIndex: 10,
              }}
            >
              {f.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
