import { type ClientSchema, a, defineData } from '@aws-amplify/backend';

/**
 * One record per uploaded file. A user can only create, read and delete their
 * own records. The app never edits a record, so update is not allowed.
 * Because of that the "owners may reassign ownership" warning that Amplify
 * prints does not apply here.
 * @see https://docs.amplify.aws/react/build-a-backend/data/
 */
const schema = a.schema({
  Document: a
    .model({
      file: a.string().required(), // file name
      folder: a.string(), // folder the file was picked from, if any
      type: a.string(), // file extension
      size: a.integer().required(), // bytes
      tag: a.string(),
      path: a.string().required(), // where the file is in the storage bucket
    })
    .authorization((allow) => [allow.owner().to(['create', 'read', 'delete'])]),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
});
