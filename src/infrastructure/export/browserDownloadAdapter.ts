import type { FileDownloadPort } from '../../application/ports';
import type { GeneratedReport } from '../../domain/diagnostics/types';

export function createBrowserDownloadAdapter(): FileDownloadPort {
  return {
    download(report: GeneratedReport) {
      const blob = new Blob([report.content], { type: report.mimeType });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = report.filename;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    },
  };
}
