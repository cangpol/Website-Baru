import fs from "fs";
import os from "os";
import path from "path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "@/app/uploads/[...path]/route";

let tmp: string;
beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "uji-uploads-"));
  fs.mkdirSync(path.join(tmp, "uploads"));
  fs.writeFileSync(path.join(tmp, "uploads", "foto.png"), "png");
  fs.writeFileSync(path.join(tmp, "rahasia.txt"), "rahasia"); // di luar folder uploads
  vi.spyOn(process, "cwd").mockReturnValue(tmp);
});
afterAll(() => {
  vi.restoreAllMocks();
  fs.rmSync(tmp, { recursive: true, force: true });
});

const ambil = (...segmen: string[]) => GET(new NextRequest("https://situs.test/uploads/x"), { params: Promise.resolve({ path: segmen }) });

describe("GET /uploads", () => {
  it("menyajikan berkas di folder uploads dengan nosniff", async () => {
    const res = await ambil("foto.png");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
  });
  it("menolak jalur keluar folder dan berkas yang tidak ada", async () => {
    for (const segmen of [["..", "rahasia.txt"], ["../rahasia.txt"], ["..%2Frahasia.txt"], ["ada", "..", "..", "rahasia.txt"], ["tidak-ada.png"], []]) {
      expect((await ambil(...segmen)).status, segmen.join("/")).toBe(404);
    }
  });
});
