import { http, HttpResponse } from 'msw';
import { SOCKET_API_URL } from '@/services/socket';
import { Tokens } from './mockData';

export const handlers = [
  http.get(`${SOCKET_API_URL}/tokens/list`, ({ request }) => {
    const chainId = new URL(request.url).searchParams.get('chainIds') as string;
    return HttpResponse.json({
      success: true,
      result: { [chainId]: Tokens },
    });
  }),
];
