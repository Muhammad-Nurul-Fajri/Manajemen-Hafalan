import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDateShort, getMemorizationTypeLabel, getStatusBadge } from "./utils";

export interface MemorizationDetailRecord {
  surah?: string;
  surahNumber?: number;
  startVerse?: number;
  endVerse?: number;
  score?: number | null;
  grade?: string | null;
}

export interface MemorizationRecord {
  id: number;
  type: string;
  date: string;
  status: string;
  notes?: string | null;
  details: MemorizationDetailRecord[];
  teacher?: { fullName: string };
}

export interface PDFReportData {
  student: {
    id: number;
    nis: string;
    fullName: string;
    gender: string;
    className: string;
    teacherName: string;
  };
  stats: {
    totalZiyadah: number;
    totalMurajaah: number;
    totalQiraah: number;
    averageQiraahScore: number | null;
  };
  memorizations: MemorizationRecord[];
}

export function generateStudentPDF(data: PDFReportData, dateRange?: { start?: string; end?: string }) {
  // 1. Create document
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Colors
  const primaryColor: [number, number, number] = [4, 120, 87]; // #047857 (Emerald 700)
  const secondaryColor: [number, number, number] = [31, 41, 55]; // #1f2937 (Charcoal)
  const mutedColor: [number, number, number] = [107, 114, 128]; // #6b7280 (Gray)
  const borderLight: [number, number, number] = [229, 231, 235]; // #e5e7eb (Light Gray)

  // Helper: Header
  const drawHeader = () => {
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    
    // Top decorative bar
    doc.rect(0, 0, pageWidth, 6, "F");

    // Title / Institution Info
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("YAYASAN PONDOK PESANTREN SUBULUSSALAM", pageWidth / 2, 18, { align: "center" });

    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.setFontSize(12);
    doc.text("MADRASAH TAHFIDZ AL-QUR'AN SUBULUSSALAM", pageWidth / 2, 24, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text("Jl. Subulussalam No. 123, Kec. Sukamaju, Kota Semarang | Telp: (024) 1234567", pageWidth / 2, 29, { align: "center" });

    // Decorative lines
    doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.setLineWidth(0.8);
    doc.line(margin, 32, pageWidth - margin, 32);
    doc.setLineWidth(0.2);
    doc.line(margin, 33, pageWidth - margin, 33);
  };

  drawHeader();

  // 2. Report Title
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("RAPOR PERKEMBANGAN HAFALAN AL-QUR'AN", pageWidth / 2, 42, { align: "center" });
  
  if (dateRange?.start || dateRange?.end) {
    doc.setFont("helvetica", "italic");
    doc.setFontSize(9);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    const periodText = `Periode: ${dateRange.start ? formatDateShort(dateRange.start) : ""} s/d ${dateRange.end ? formatDateShort(dateRange.end) : "Kini"}`;
    doc.text(periodText, pageWidth / 2, 47, { align: "center" });
  }

  // 3. Metadata block (Student & Teacher Info)
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);

  let currentY = 54;
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.setFillColor(250, 250, 250);
  doc.rect(margin, currentY, contentWidth, 24, "FD");

  // Metadata Left Columns
  doc.setFont("helvetica", "bold");
  doc.text("Nama Santri", margin + 4, currentY + 6);
  doc.text("NIS", margin + 4, currentY + 12);
  doc.text("Jenis Kelamin", margin + 4, currentY + 18);

  const genderText = data.student.gender === "LAKI_LAKI" 
    ? "Laki-laki" 
    : data.student.gender === "PEREMPUAN" 
      ? "Perempuan" 
      : data.student.gender || "—";

  doc.setFont("helvetica", "normal");
  doc.text(`: ${data.student.fullName}`, margin + 35, currentY + 6);
  doc.text(`: ${data.student.nis}`, margin + 35, currentY + 12);
  doc.text(`: ${genderText}`, margin + 35, currentY + 18);

  // Metadata Right Columns
  doc.setFont("helvetica", "bold");
  doc.text("Kelas", margin + 95, currentY + 6);
  doc.text("Pembimbing", margin + 95, currentY + 12);
  doc.text("Tanggal Cetak", margin + 95, currentY + 18);

  doc.setFont("helvetica", "normal");
  doc.text(`: ${data.student.className}`, margin + 125, currentY + 6);
  doc.text(`: ${data.student.teacherName}`, margin + 125, currentY + 12);
  doc.text(`: ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`, margin + 125, currentY + 18);

  // 4. Statistics Summary Boxes
  currentY += 30;
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Ringkasan Setoran Hafalan", margin, currentY);

  currentY += 4;
  const boxWidth = contentWidth / 4 - 3;
  const boxHeight = 16;
  const boxSpacing = 4;

  const statsList = [
    { title: "Ziyadah", val: `${data.stats.totalZiyadah} Kali` },
    { title: "Muraja'ah", val: `${data.stats.totalMurajaah} Kali` },
    { title: "Qira'ah", val: `${data.stats.totalQiraah} Kali` },
    { title: "Rata-rata Nilai", val: data.stats.averageQiraahScore !== null ? `${data.stats.averageQiraahScore}` : "—" },
  ];

  statsList.forEach((stat, idx) => {
    const xPos = margin + idx * (boxWidth + boxSpacing);
    doc.setFillColor(240, 253, 250); // Emerald 50 tint background
    doc.setDrawColor(186, 230, 253); // light border
    doc.rect(xPos, currentY, boxWidth, boxHeight, "FD");

    // Title
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(mutedColor[0], mutedColor[1], mutedColor[2]);
    doc.text(stat.title, xPos + boxWidth / 2, currentY + 5, { align: "center" });

    // Value
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(stat.val, xPos + boxWidth / 2, currentY + 12, { align: "center" });
  });

  // 5. Main table - Logs
  currentY += boxHeight + 8;
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Log Aktivitas Setoran Hafalan", margin, currentY);

  const tableBody = data.memorizations.map((m, index) => {
    const detail = m.details?.[0] || {};
    const surahText = detail.surah 
      ? `${detail.surah} (Ayat ${detail.startVerse}-${detail.endVerse})` 
      : "—";
    const scoreText = detail.score !== null && detail.score !== undefined
      ? `${detail.score} (${detail.grade || "-"})`
      : "—";

    return [
      index + 1,
      formatDateShort(m.date),
      getMemorizationTypeLabel(m.type),
      surahText,
      getStatusBadge(m.status).label,
      scoreText,
      m.notes || "—",
    ];
  });

  autoTable(doc, {
    startY: currentY + 4,
    margin: { left: margin, right: margin },
    head: [["No", "Tanggal", "Jenis", "Surah (Ayat)", "Status", "Nilai (Grade)", "Catatan"]],
    body: tableBody,
    theme: "striped",
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: secondaryColor,
    },
    columnStyles: {
      0: { cellWidth: 8 },
      1: { cellWidth: 20 },
      2: { cellWidth: 20 },
      3: { cellWidth: 42 },
      4: { cellWidth: 22 },
      5: { cellWidth: 22 },
      6: { cellWidth: "auto" }, // notes uses rest of room
    },
    didDrawPage: (data) => {
      // Draw header on subsequent pages if there's any overflow
      if (data.pageNumber > 1) {
        drawHeader();
      }
    },
  });

  // 6. Signatures block
  // Get final Y position after table
  const docWithAutoTable = doc as jsPDF & { lastAutoTable: { finalY: number } };
  let finalY = docWithAutoTable.lastAutoTable.finalY + 12;

  // Prevent signature overlap or isolation on next page
  if (finalY + 35 > pageHeight - margin) {
    doc.addPage();
    drawHeader();
    finalY = 45;
  }

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);

  const signatureX1 = margin + 10;
  const signatureX2 = pageWidth / 2;
  const signatureX3 = pageWidth - margin - 40;

  doc.text("Mengetahui,", signatureX1, finalY);
  doc.text("Orang Tua / Wali Santri,", signatureX1, finalY + 4);
  doc.line(signatureX1, finalY + 25, signatureX1 + 35, finalY + 25);

  doc.text("Semarang, " + new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }), signatureX3, finalY);
  doc.text("Ustadz Pembimbing,", signatureX3, finalY + 4);
  doc.setFont("helvetica", "bold");
  doc.text(data.student.teacherName, signatureX3, finalY + 24);
  doc.setFont("helvetica", "normal");
  doc.line(signatureX3, finalY + 25, signatureX3 + 45, finalY + 25);

  doc.text("Menyetujui,", signatureX2, finalY + 12, { align: "center" });
  doc.text("Kepala Tahfidz Subulussalam,", signatureX2, finalY + 16, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.text("Ustadz Muhammad Yusuf, Lc.", signatureX2, finalY + 36, { align: "center" });
  doc.setFont("helvetica", "normal");
  doc.line(signatureX2 - 25, finalY + 37, signatureX2 + 25, finalY + 37);

  // Save document
  doc.save(`Rapor_Hafalan_${data.student.fullName.replace(/\s+/g, "_")}_${data.student.nis}.pdf`);
}
