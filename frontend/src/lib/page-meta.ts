export function pageMeta(title: string, description: string) {
 return { meta: [{ title: `${title} – SmartStock` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} – SmartStock` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] };
}
