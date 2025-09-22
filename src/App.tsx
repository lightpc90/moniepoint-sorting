import { useState } from "react";
import "./App.css";
import {
	parseExcel,
	generateCartonQR,
	generatePacketQR,
	generateMemoQR,
} from "./util/generate-code";

function App() {
	const [filePath, setFilePath] = useState<string | null>(null);
	const [data, setData] = useState<any[] | null>(null);

	function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0];
		if (!file) return;

		// In NW.js, file.path is available
		const path = file.path;
		setFilePath(path);

		const rows = parseExcel(path);
		setData(rows);
	}

	async function handleCarton() {
		if (data) await generateCartonQR(data);
		alert("✅ Carton QR Word file generated!");
	}

	async function handlePacket() {
		if (data) await generatePacketQR(data);
		alert("✅ Packet QR Word file generated!");
	}

	async function handleMemo() {
		if (data) await generateMemoQR(data, "memos.pdf");
		alert("✅ Memo QR PDF file generated!");
	}
	return (
		<div className="p-6 space-y-6">
			<h1 className="text-2xl font-bold">QR Generator App</h1>

			<input
				type="file"
				accept=".xlsx"
				onChange={handleFileChange}
				className="block border p-2"
			/>

			<div className="flex gap-4">
				<button
					disabled={!data}
					onClick={handleCarton}
					className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
				>
					Generate Carton QR
				</button>
				<button
					disabled={!data}
					onClick={handlePacket}
					className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50"
				>
					Generate Packet QR
				</button>
				<button
					disabled={!data}
					onClick={handleMemo}
					className="bg-purple-500 text-white px-4 py-2 rounded disabled:opacity-50"
				>
					Generate Memo QR
				</button>
			</div>
		</div>
	);
}

export default App;
