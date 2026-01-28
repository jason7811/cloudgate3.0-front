// Utility to format AI content strings into HTML with emphasis handling
export default function formatAiContent(aiCntt) {
  if (!aiCntt) return ''

  // Remove CR and LF, then split by the delimiter used in original code
  const paragraphs = aiCntt.replace(/\r|\n/g, '').split('$&$')

  let strAiComment = ''

  paragraphs.forEach((para, idx) => {
    let highlighted = para

    if (para.includes('**')) {
      const emphasisNum = (para.match(/\*\*/g) || []).length
      highlighted = para

      for (let j = 0; j < emphasisNum; j++) {
        if (j % 2 === 0) {
          highlighted = highlighted.replace(
            '**',
            "<span style='color:blue; font-size:16px; font-weight: bolder; text-decoration: underline;'>"
          )
        } else {
          highlighted = highlighted.replace('**', '</span>')
        }
      }
    }

    if (highlighted.trim().length > 0) {
      strAiComment += `<span style='font-size: 15px;'>${highlighted}</span>`
      if (idx < paragraphs.length - 1) strAiComment += '\r\n\r\n'
    }
  })

  return strAiComment
}
