import { createFileRoute } from '@tanstack/react-router';
import { getCollectionShare, revokeCollectionShare } from '~/server/collection-shares';
import { errorResponse } from '~/server/http';
import { HttpError } from '~/server/packs';

export const Route = createFileRoute('/api/collection-shares/$id')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        try {
          const share = await getCollectionShare(params.id);
          if (!share) throw new HttpError(404, 'collection_share_not_found');
          return Response.json(share, { headers: { 'Cache-Control': 'no-store' } });
        } catch (error) {
          return errorResponse(error);
        }
      },
      DELETE: async ({ params, request }) => {
        try {
          await revokeCollectionShare(request, params.id);
          return new Response(null, { status: 204 });
        } catch (error) {
          return errorResponse(error);
        }
      },
    },
  },
});
