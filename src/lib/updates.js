/*
 * 「更新のお知らせ」。意見をもとに直したことなどを、このタグを付けた Diary として書く。
 */
export const UPDATE_TAG = '更新のお知らせ'
export const updatesUrl = `/diary?tag=${encodeURIComponent(UPDATE_TAG)}`
export const isUpdate = entry => entry.tags?.includes(UPDATE_TAG) ?? false
