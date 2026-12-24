/**
 * Admins may write HTML or Markdown. Only headings and text are kept, never the HTML itself,
 * so nothing typed in the admin can run a script on the shop.
 */
export function toBlocks(content: string): { heading: boolean; text: string }[] {
  if (/<(p|h[1-6]|ul|ol|div|br)\b/i.test(content)) {
    const parsed = new DOMParser().parseFromString(content, 'text/html');
    const nodes = parsed.body.querySelectorAll('h1,h2,h3,h4,p,li');
    return [...nodes]
      .map((node) => ({ heading: /^H\d$/.test(node.tagName), text: node.textContent?.trim() ?? '' }))
      .filter((block) => block.text);
  }
  return content
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => ({ heading: /^#{1,4}\s/.test(block), text: block.replace(/^#{1,4}\s+/, '') }));
}
