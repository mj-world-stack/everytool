export interface PDFPageInfo {
  pageNumber: number;
  width: number;
  height: number;
}

export interface PDFDocumentInfo {
  pageCount: number;
  pages: PDFPageInfo[];
  filename: string;
}

export interface MergeResult {
  success: boolean;
  blob?: Blob;
  error?: string;
  filename: string;
}

export interface SplitResult {
  success: boolean;
  blobs?: Blob[];
  error?: string;
}

export interface RotateResult {
  success: boolean;
  blob?: Blob;
  error?: string;
}

export interface FileValidation {
  valid: boolean;
  error?: string;
  isPdf?: boolean;
  isEncrypted?: boolean;
}

export function validatePDFFile(file: File): FileValidation {
  const isPdf = file.type === 'application/pdf';
  
  if (!isPdf) {
    return {
      valid: false,
      error: 'Please select a valid PDF file',
      isPdf: false,
    };
  }

  const fileName = file.name.toLowerCase();
  if (!fileName.endsWith('.pdf')) {
    return {
      valid: false,
      error: 'Please select a valid PDF file (.pdf)',
      isPdf: false,
    };
  }

  const reader = new FileReader();
  reader.onload = () => {
    const arrayBuffer = reader.result as ArrayBuffer;
    const bytes = new Uint8Array(arrayBuffer);
    
    if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
      // Start with %PDF
      return { valid: true, isPdf: true };
    }
    
    if (bytes.length > 4) {
      // Check for encrypted PDF marker
      const header = String.fromCharCode(...bytes.slice(0, 8));
      if (header.includes('Standard') || header.includes('AES')) {
        return { valid: true, isPdf: true, isEncrypted: true };
      }
    }
    
    return {
      valid: false,
      error: 'File does not appear to be a valid PDF',
      isPdf: false,
    };
  };
  
  reader.readAsArrayBuffer(file);
  return { valid: true, isPdf: true };
}

export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || '';
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
