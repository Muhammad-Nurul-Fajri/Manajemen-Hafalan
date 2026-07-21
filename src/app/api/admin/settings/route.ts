import { NextRequest } from "next/server";
import { checkRole, errorResponse, successResponse } from "@/lib/auth-middleware";
import fs from "fs/promises";
import path from "path";

const settingsFilePath = path.join(process.cwd(), "src/data/settings.json");

const defaultSettings = {
  institutionName: "Yayasan Pondok Pesantren Subulussalam",
  subHeader: "Madrasah Tahfidz Al-Qur'an Subulussalam",
  address: "Jl. Subulussalam No. 123, Kec. Sukamaju, Kota Semarang",
  phone: "(024) 1234567",
  headOfTahfidz: "Ustadz Muhammad Yusuf, Lc.",
  academicYear: "2026/2027",
  minPassingScore: 70,
  enableWaNotifications: true,
};

async function readSettings() {
  try {
    await fs.mkdir(path.dirname(settingsFilePath), { recursive: true });
    const data = await fs.readFile(settingsFilePath, "utf-8");
    return JSON.parse(data);
  } catch {
    // If file doesn't exist, create it with defaults
    await fs.writeFile(settingsFilePath, JSON.stringify(defaultSettings, null, 2), "utf-8");
    return defaultSettings;
  }
}

async function writeSettings(settings: typeof defaultSettings) {
  await fs.mkdir(path.dirname(settingsFilePath), { recursive: true });
  await fs.writeFile(settingsFilePath, JSON.stringify(settings, null, 2), "utf-8");
}

export async function GET(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const settings = await readSettings();
    return successResponse(settings, "Settings retrieved successfully");
  } catch (error) {
    console.error("GET /api/admin/settings error:", error);
    return errorResponse("Internal server error", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await checkRole(["ADMIN"]);
    if (!user) return errorResponse("Unauthorized", 401);

    const body = await request.json();
    const settings = await readSettings();

    const newSettings = {
      ...settings,
      ...body,
    };

    await writeSettings(newSettings);
    return successResponse(newSettings, "Settings updated successfully");
  } catch (error) {
    console.error("POST /api/admin/settings error:", error);
    return errorResponse("Internal server error", 500);
  }
}
