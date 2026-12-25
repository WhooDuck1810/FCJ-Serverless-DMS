import { fetchAuthSession } from "aws-amplify/auth";

// null when nobody is signed in
export const getSignedInUser = async () => {
  const { tokens } = await fetchAuthSession();
  if (!tokens) return null;

  const { payload } = tokens.idToken;
  return {
    username: payload["preferred_username"] || payload["cognito:username"],
    id: payload["sub"],
  };
};
