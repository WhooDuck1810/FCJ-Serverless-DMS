import { defineAuth } from '@aws-amplify/backend';

/**
 * Users sign in with their email. The username typed on the Register page is
 * stored as preferred_username and is only used for display.
 * It stays optional: Cognito cannot change a required attribute later.
 * @see https://docs.amplify.aws/react/build-a-backend/auth/
 */
export const auth = defineAuth({
  loginWith: {
    email: true,
  },
  userAttributes: {
    preferredUsername: {
      mutable: true,
      required: false,
    },
  },
});
