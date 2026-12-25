import { defineStorage } from '@aws-amplify/backend';

/**
 * Uploaded files. {entity_id} is the identity id of the signed-in user, so
 * nobody can reach the folder of another user.
 * @see https://docs.amplify.aws/react/build-a-backend/storage/
 */
export const storage = defineStorage({
  name: 'documentStorage',
  access: (allow) => ({
    'documents/{entity_id}/*': [
      allow.entity('identity').to(['read', 'write', 'delete']),
    ],
  }),
});
