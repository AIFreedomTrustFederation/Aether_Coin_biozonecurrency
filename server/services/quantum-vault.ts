// Legacy vault operations are unavailable until a recoverable, independently
// accepted secret-managed encryption and migration implementation exists.
// Do not create, overwrite or delete legacy ciphertext/metadata automatically.
function vaultUnavailable(): never {
  throw Object.assign(new Error('Legacy vault unavailable; authorized credential rotation and migration required'), { code: 'VAULT_UNAVAILABLE' });
}
export const storeApiKey = async (_userId: number, _service: string, _apiKey: string): Promise<{ keyId: string; isSuccess: boolean }> => vaultUnavailable();
export const retrieveApiKey = async (_userId: number, _keyId: string): Promise<{ apiKey: string; isSuccess: boolean }> => vaultUnavailable();
export const deleteApiKey = async (_userId: number, _keyId: string): Promise<boolean> => vaultUnavailable();
export const listApiKeysForUser = async (_userId: number): Promise<{ keyId: string }[]> => vaultUnavailable();
