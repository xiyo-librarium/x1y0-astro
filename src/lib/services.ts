import { getCollection } from 'astro:content'

/*
 * 意見フォームで選べるサービス。Lab の作品は自動で入るので、
 * ここには Lab に載せていないものだけを書く。
 */
const extra = [
  // 旧名はココイコ！。アプリからのリンクが ?s=cocoico なので slug は変えない
  { slug: 'cocoico', title: 'ドーコーカイ' },
  { slug: 'x1y0', title: 'x1y0.net' },
]

export async function getServices() {
  const lab = (await getCollection('lab'))
    .sort((a, b) => b.data.date.localeCompare(a.data.date))
    .map(p => ({ slug: p.id, title: p.data.title }))
  return [...lab, ...extra.filter(e => !lab.some(p => p.slug === e.slug))]
}
