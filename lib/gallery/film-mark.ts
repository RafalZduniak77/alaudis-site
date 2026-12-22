// Przy „contain” pionowy film na szerokim ekranie ma pasy po bokach.
// Przy „cover” (Rzemiosło) obraz wypełnia całą ramkę.
export function filmMarkPosition(
  boxWidth: number, boxHeight: number, videoWidth: number, videoHeight: number,
  contain: boolean, banner: boolean,
) {
  const scale = contain ? Math.min(boxWidth / videoWidth, boxHeight / videoHeight) : 1;
  const width = contain ? videoWidth * scale : boxWidth;
  const height = contain ? videoHeight * scale : boxHeight;
  return {
    right: (boxWidth - width) / 2 + width * 0.03,
    top: (boxHeight - height) / 2 + height * (banner ? 0.22 : 0.05),
    width: Math.min(144, width * 0.25, height * 0.3, Math.max(54, width * 0.1)),
  };
}
