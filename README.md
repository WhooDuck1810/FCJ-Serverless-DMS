# FCJ Document Management System

A personal document store on AWS. Users sign up with their email, upload files, tag them, search them by name, type or tag, download them and delete them. Everybody only sees their own files.

The first version (2023) was built for the AWS First Cloud Journey workshop with API Gateway, Lambda, DynamoDB and OpenSearch. That backend no longer exists. This version runs on AWS Amplify Gen 2.

## How it works

| Part | Where | What it is |
| --- | --- | --- |
| Frontend | `src/` | React 18 (Create React App) with `aws-amplify` v6 |
| Sign-in | `amplify/auth` | Amazon Cognito: sign-in with email, the username is only shown on screen |
| Files | `amplify/storage` | Amazon S3 bucket, one folder per user |
| File details | `amplify/data` | AWS AppSync API with one DynamoDB table, `Document` |

Deploying creates these resources, plus the IAM roles, helper Lambda functions and helper buckets that Amplify needs. They can cost money once you are outside the free tier.

A file is stored at `documents/<identity id>/<random id>/<file name>`. The bucket policy of a signed-in user only covers their own `documents/<identity id>/` folder, and the API only returns records to their owner.

### Rules of the app

- Every upload is a new document. Two files with the same name are both kept, each with its own date. Nothing is overwritten.
- One upload takes at most 80 files of at most 5 MB (5,242,880 bytes) each. Larger files are left out, and a selection that goes over 80 files is not added.
- Used storage and amount of files are added up from the list of documents.
- Deleting a document deletes the file first and then its record.
- A new email address is used only after the code sent to it is entered.
- A password needs at least 8 characters with upper case, lower case, a digit and a symbol.

## Setup

You need Node.js 20.6 or newer (20.x, 22 or later) and an AWS account with credentials on your machine, see [Configure AWS for local development](https://docs.amplify.aws/react/start/account-setup/).

```bash
npm ci
npx ampx sandbox --outputs-out-dir src
```

`ampx sandbox` deploys a private copy of the backend to your account and keeps running to follow your changes. It writes `src/amplify_outputs.json`, which tells the app where the backend is. The file is ignored by git, and the app does not start or build without it.

In a second terminal:

```bash
npm start
```

The app opens at http://localhost:3000. Remove the sandbox with `npx ampx sandbox delete` when you are done.

`.npmrc` turns on `legacy-peer-deps`, because `react-scripts` 5 asks for TypeScript 4 and the Amplify backend needs TypeScript 5. Without it `npm ci` fails.

## Tests and build

```bash
npm test -- --watchAll=false
npm run build
npx tsc --noEmit -p amplify
```

The tests replace Amplify with fakes, so they need no AWS account and no `amplify_outputs.json`. The last command checks the types of the backend.

## Deploy

`amplify.yml` is the build file for AWS Amplify Hosting. When a branch is connected there, every push to it is deployed:

1. Backend: `npx ampx pipeline-deploy` creates or updates the backend of that branch, and `amplify_outputs.json` is copied to `src/`.
2. Frontend: `npm run build`, and the `build/` folder is published.

Addresses such as `/document` only open directly with this rule under **Hosting > Rewrites and redirects** in the Amplify console:

```json
[
  {
    "source": "</^[^.]+$|\\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>",
    "status": "200",
    "target": "/index.html",
    "condition": null
  }
]
```

## Known limits

- The 80 files and 5 MB limits are checked in the browser only.
- The search runs in the browser on the loaded list, and loading the list reads the whole `Document` table. That is fine for a demo, not for many users.
- Deleting a sandbox or the backend of a branch also deletes the stored files.
- Files from the 2023 version are not moved over.
