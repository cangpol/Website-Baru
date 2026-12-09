export type UploadResult = {
  ok?: boolean;
  message?: string;
  data: { url: string; altText?: string; filename?: string };
};

function send(formData: FormData, onProgress?: (percent: number) => void) {
  return new Promise<{ ok: boolean; result: UploadResult }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/upload");
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) onProgress?.(Math.round((ev.loaded / ev.total) * 100));
    };
    xhr.onload = () => {
      try {
        resolve({ ok: xhr.status >= 200 && xhr.status < 300, result: JSON.parse(xhr.responseText) });
      } catch {
        reject(new Error("Respons server tidak valid. Muat ulang halaman lalu coba lagi."));
      }
    };
    xhr.onerror = () => reject(new NetworkError());
    xhr.send(formData);
  });
}

class NetworkError extends Error {
  constructor() {
    super("Tidak dapat terhubung ke server. Periksa koneksi internet, atau tunggu sebentar bila situs sedang diperbarui, lalu coba lagi.");
  }
}

/** Unggah ke /api/admin/upload dengan progres; sekali ulang otomatis bila koneksi putus (mis. server sedang restart saat deploy). */
export async function uploadFile(formData: FormData, onProgress?: (percent: number) => void) {
  let res;
  try {
    res = await send(formData, onProgress);
  } catch (err) {
    if (!(err instanceof NetworkError)) throw err;
    await new Promise((r) => setTimeout(r, 2000));
    onProgress?.(0);
    res = await send(formData, onProgress);
  }
  if (!res.ok || !res.result.ok) throw new Error(res.result.message || "Gagal mengunggah berkas.");
  return res.result.data;
}
