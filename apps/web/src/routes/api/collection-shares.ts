import { createFileRoute } from '@tanstack/react-router';
import { listCollectionShares, publishCollectionShare } from '~/server/collection-shares';
import { errorResponse } from '~/server/http';

export const Route = createFileRoute('/api/collection-shares')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        try {
          return Response.json(await listCollectionShares(request), { headers: { 'Cache-Control': 'no-store' } });
        } catch (error) {
          return errorResponse(error);
        }
      },
      POST: async ({ request }) => {
        try {
          return Response.json(await publishCollectionShare(request), { headers: { 'Cache-Control': 'no-store' } });
        } catch (error) {
          return errorResponse(error);
        }
      },
    },
  },
});
