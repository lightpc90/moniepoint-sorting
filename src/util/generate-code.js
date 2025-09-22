import * as XLSX from "xlsx";
import QRCode from "qrcode";
import { Document, Packer, Paragraph, ImageRun } from "docx";
import PDFDocument from "pdfkit";
import fs from "fs";

// 1. Read Excel file
export function parseExcel(filePath) {
	const workbook = XLSX.readFile(filePath);
	const sheet = workbook.Sheets[workbook.SheetNames[0]];
	const data = XLSX.utils.sheet_to_json(sheet);
	return data;
}

// Parse Excel
async function generateQR(content) {
	return await QRCode.toBuffer(content, { type: "png", margin: 2, width: 200 });
}

// Export DOCX with QR images
async function exportDocx(qrList, filePath) {
	const doc = new Document({
		sections: [
			{
				properties: {},
				children: qrList.map(
					qr =>
						new Paragraph({
							children: [
								new ImageRun({
									data: qr,
									transformation: { width: 200, height: 200 },
								}),
							],
						})
				),
			},
		],
	});

	const buffer = await Packer.toBuffer(doc);
	fs.writeFileSync(filePath, buffer);
}

// Export PDF with QR images
function exportPdf(qrList, filePath) {
	const doc = new PDFDocument({ autoFirstPage: false });
	const stream = fs.createWriteStream(filePath);
	doc.pipe(stream);

	qrList.forEach(qr => {
		doc.addPage({ size: "A4" });
		doc.image(qr, 200, 200, { width: 200 });
	});
	doc.end();
}

// Generate Carton QR Images doc
export async function generateCartonQR(data) {
	// Build Carton → Serials
	const cartonMap = {};
	data.forEach(row => {
		const carton = row["Carton Code"];
		const serial = row["Card Serial"];

		if (!cartonMap[carton]) cartonMap[carton] = [];
		cartonMap[carton].push(serial);
	});

	// Generate output records
	const outputRows = [];
	// Carton JSONs => base64 => QR
	for (const carton in cartonMap) {
		const jsonObj = { [carton]: cartonMap[carton] };
		const base64 = Buffer.from(JSON.stringify(jsonObj)).toString("base64");
		const qr = await generateQR(base64);

		outputRows.push(qr);
	}
	// save as Word doc
	await exportDocx(outputRows, "Cartons.docx");
}

// Generate Packet QR doc
export async function generatePacketQR(data) {
	// 3. Build Packet → Cartons
	const packetMap = {};

	data.forEach(row => {
		const packet = row["Packet Code"];
		const carton = row["Carton Code"];

		if (!packetMap[packet]) packetMap[packet] = new Set();
		packetMap[packet].add(carton);
	});

	// Generate output records
	const outputRows = [];
	// Packet JSONs
	for (const packet in packetMap) {
		const jsonObj = { [packet]: Array.from(packetMap[packet]) };
		const base64 = Buffer.from(JSON.stringify(jsonObj)).toString("base64");
		const qr = await generateQR(base64);
		outputRows.push(qr);
	}
	// save as Word doc
	await exportDocx(outputRows, "Cartons.docx");
}

// Generate Memo QR PDF (Card Serial column)
export async function generateMemoQR(data, outfile = "Memo.pdf") {
	const qrList = [];
	for (const row of data) {
		const code = row["Card Serial"];
		if (code) qrList.push(await generateQR(code));
	}
	exportPdf(qrList, outfile);
}
