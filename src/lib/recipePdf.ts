/**
 * Turns a rendered recipe card (PrintOneRecipe) into a one-page PDF the size of the card,
 * for sharing. Loaded only when someone shares a PDF, since the libraries are large.
 */
export async function cardToPdf(card: HTMLElement): Promise<Blob> {
  const [{ toCanvas }, { jsPDF }] = await Promise.all([import('html-to-image'), import('jspdf')])
  await document.fonts.ready
  const canvas = await toCanvas(card, { pixelRatio: 3, backgroundColor: '#ffffff' })
  const margin = 0.3 // inches of white around the card
  const w = card.offsetWidth / 96
  const h = card.offsetHeight / 96
  const pdf = new jsPDF({ unit: 'in', format: [w + 2 * margin, h + 2 * margin], orientation: w > h ? 'landscape' : 'portrait' })
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', margin, margin, w, h)
  return pdf.output('blob')
}
