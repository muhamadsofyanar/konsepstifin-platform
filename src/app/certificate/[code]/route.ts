const certificateCode = /^[A-Z]{3}-[A-Z]{3}-\d{2}-\d{4}-\d{4}$/;

export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code.toUpperCase();
  const headers = {
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex',
  };
  if (!certificateCode.test(code)) return new Response(null, { status: 404, headers });

  return new Response(null, {
    status: 302,
    headers: { ...headers, Location: `https://stifin.com/certificate/${code}` },
  });
}
