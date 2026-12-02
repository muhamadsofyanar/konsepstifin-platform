type TestResult = { certificateId: string; name: string; result: string };

export function readBranchAdminData(raw: string | undefined) {
  const promoterPhones = new Map<string, string>();
  const testResults = new Map<string, TestResult>();
  let invalidConfiguration = false;

  try {
    const data: unknown = JSON.parse(raw?.trim() || '{}');
    if (!isRecord(data)) throw new Error('Invalid branch data');
    if (data.promoterPhones !== undefined) {
      if (!isRecord(data.promoterPhones)) throw new Error('Invalid phone map');
      for (const [code, phone] of Object.entries(data.promoterPhones)) {
        if (typeof phone !== 'string' || !/^628\d{7,11}$/.test(phone)) {
          invalidConfiguration = true;
          continue;
        }
        promoterPhones.set(code, phone);
      }
    }
    if (data.testResults !== undefined) {
      if (!Array.isArray(data.testResults)) throw new Error('Invalid test result list');
      for (const row of data.testResults) {
        if (!isRecord(row) || typeof row.certificateId !== 'string' || !/^[A-Z]{3}-[A-Z]{3}-\d{2}-\d{4}-\d{4}$/.test(row.certificateId)
          || typeof row.name !== 'string' || !row.name.trim() || typeof row.result !== 'string' || !row.result.trim()
          || testResults.has(row.certificateId)) {
          invalidConfiguration = true;
          continue;
        }
        testResults.set(row.certificateId, { certificateId: row.certificateId, name: row.name.trim(), result: row.result.trim() });
      }
    }
  } catch {
    invalidConfiguration = true;
  }
  return { promoterPhones, testResults: [...testResults.values()], invalidConfiguration };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
