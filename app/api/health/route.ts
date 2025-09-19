import { withCors, corsOptionsResponse } from '@/lib/cors';

export async function GET() {
  return withCors({ status: 'ok' });
}

export async function OPTIONS() {
  return corsOptionsResponse();
}
