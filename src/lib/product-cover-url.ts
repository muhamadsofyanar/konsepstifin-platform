export const uploadedCoverName = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpg|jpeg|png|webp)$/;
export function isUploadedCoverUrl(value: unknown): value is string {
  if(typeof value==='string'&&/^\/pg19\/(9PG|[STIF][ie]|In)\.webp$/.test(value))return true;
  return typeof value === 'string' && value.startsWith('/api/learning/covers/') && uploadedCoverName.test(value.slice('/api/learning/covers/'.length));
}
