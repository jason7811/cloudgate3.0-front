export const bytesToMB = ({ bytes, fixed = 2 }) => {
  return (bytes / (1024 * 1024)).toFixed(fixed)
}
