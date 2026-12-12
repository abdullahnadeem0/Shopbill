import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

/* =========================================
   Capture the on-screen preview element
   ========================================= */
async function capturePreview() {
  const el = document.getElementById('thermal-preview');
  if (!el) throw new Error('Preview element not found');

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  await new Promise((r) => setTimeout(r, 250));

  return html2canvas(el, {
    scale: 3,
    backgroundColor: '#ffffff',
    useCORS: true,
    allowTaint: true,
    logging: false,
    imageTimeout: 5000,
    windowWidth: el.scrollWidth,
    windowHeight: el.scrollHeight,
    letterRendering: true,
    foreignObjectRendering: true,
  });
}

/* =========================================
   DOWNLOAD AS PDF (A5 width)
   ========================================= */
export async function downloadPDF() {
  try {
    const canvas = await capturePreview();
    const imgData = canvas.toDataURL('image/png');

    const imgWmm = 148;
    const imgHmm = (canvas.height / canvas.width) * imgWmm;

    const doc = new jsPDF({
      unit: 'mm',
      format: [imgWmm, imgHmm + 10],
      orientation: 'portrait',
    });

    doc.addImage(imgData, 'PNG', 0, 5, imgWmm, imgHmm);

    const name = `shopping-list-${new Date()
      .toISOString()
      .slice(0, 10)}-${Date.now().toString().slice(-6)}.pdf`;
    doc.save(name);
  } catch (err) {
    console.error('PDF error:', err);
    alert('PDF generation failed: ' + err.message);
  }
}

/* =========================================
   DOWNLOAD AS PNG IMAGE
   ========================================= */
export async function downloadImage() {
  try {
    const canvas = await capturePreview();

    const link = document.createElement('a');
    link.download = `shopping-list-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (err) {
    console.error('Image error:', err);
    alert('Image generation failed: ' + err.message);
  }
}

/* =========================================
   BACKWARD-COMPAT alias
   ========================================= */
export const generateThermalPDF = downloadPDF;