"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ExternalLink, FileText, X } from "lucide-react";

export function LicensePreview() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  function openPreview() {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
      setIsOpen(true);
    }
  }

  function closePreview() {
    dialogRef.current?.close();
    setIsOpen(false);
  }

  return (
    <>
      <button
        type="button"
        className="license-preview-button"
        onClick={openPreview}
      >
        <FileText size={16} aria-hidden="true" />
        View licence
      </button>

      <dialog
        ref={dialogRef}
        className="license-preview-dialog"
        aria-labelledby="license-preview-title"
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closePreview();
        }}
      >
        <div className="license-preview-content">
          <header className="license-preview-header">
            <div>
              <span className="license-preview-eyebrow">MILANO FOOD PROCESSING</span>
              <h2 id="license-preview-title">AAFDA licence preview</h2>
            </div>
            <button
              type="button"
              className="license-preview-close"
              onClick={closePreview}
              aria-label="Close licence preview"
            >
              <X size={19} aria-hidden="true" />
            </button>
          </header>

          {isOpen ? (
            <Image
              src="/licence/licence.png"
              alt="Milano Food Processing AAFDA hygiene and environmental sanitation certificate"
              width={1024}
              height={1410}
              className="license-preview-image"
            />
          ) : null}

          <footer className="license-preview-footer">
            <span>Official AAFDA licence document</span>
            <a href="/licence/licence.png" target="_blank" rel="noopener noreferrer">
              Open in new tab
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </footer>
        </div>
      </dialog>
    </>
  );
}
