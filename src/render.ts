// Tiny, safe renderer: escape everything, then highlight line references.
export function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

export function renderAnswer(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^(SUMMARY|TOP ISSUES|LIKELY FIRST FAILURE|FIRST REPORTED ERROR|EARLIEST RELEVANT CLUE|HOW IT UNFOLDED|DID IT RECOVER|NOISE|WHAT THE LOG SHOWS|POSSIBLE CAUSES|NEXT CHECK|IF CONFIRMED):/gm, '<strong>$1:</strong>')
    .replace(/\bline (\d+)\b/gi, '<a href="#L$1" class="lineref" data-line="$1">line $1</a>');
}
