export async function resizePhoto(file) {
  const image = await createImageBitmap(file)
  const scale = Math.min(1, 800 / image.width)
  const canvas = document.createElement('canvas')
  canvas.width = image.width * scale
  canvas.height = image.height * scale
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.7)
}