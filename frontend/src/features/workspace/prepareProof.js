// Sisakan ruang di bawah batas badan permintaan Vercel. Server tetap memvalidasi isi gambar.
export async function prepareProof(file) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 10000000)
    throw new Error('Pilih JPG, PNG atau WebP hingga 10 MB.');
  if (file.size <= 4000000) return file;
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1,1600 / Math.max(bitmap.width,bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(bitmap.width * scale));
    canvas.height = Math.max(1,Math.round(bitmap.height * scale));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    const image = await new Promise(resolve => canvas.toBlob(resolve,'image/webp',0.85));
    if (!image || image.size > 4000000) throw new Error('Pilih gambar yang lebih kecil.');
    return image;
  } finally {
    bitmap.close();
  }
}
