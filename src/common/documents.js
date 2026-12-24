import { generateClient } from "aws-amplify/data";
import { downloadData, remove, uploadData } from "aws-amplify/storage";
import { v4 as uuidv4 } from "uuid";

const client = generateClient();

// The data client returns API errors instead of throwing them
const checkErrors = (response) => {
  if (response.errors && response.errors.length !== 0) {
    throw new Error(response.errors[0].message);
  }
  return response;
};

// Extension of a file name: "report.v2.PDF" -> "pdf", "README" -> ""
export const getFileType = (name) => {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
};

// Every upload gets its own id and its own place in the bucket, so a file never
// replaces another one with the same name.
export const saveDocument = async (item, onProgress) => {
  const id = uuidv4();
  const { path } = await uploadData({
    path: ({ identityId }) => `documents/${identityId}/${id}/${item.file}`,
    data: item.data,
    options: { contentType: item.data.type || undefined, onProgress },
  }).result;

  try {
    const { data } = checkErrors(
      await client.models.Document.create({
        id,
        file: item.file,
        folder: item.folder,
        type: item.type,
        size: item.size,
        tag: item.tag,
        path,
      })
    );
    return data;
  } catch (error) {
    // Without its record the file would never show up again
    await remove({ path }).catch(() => {});
    throw error;
  }
};

// All documents of the signed-in user, newest first
export const listDocuments = async () => {
  const docs = [];
  let nextToken;
  do {
    const response = checkErrors(
      await client.models.Document.list({ limit: 1000, nextToken })
    );
    docs.push(...response.data);
    nextToken = response.nextToken;
  } while (nextToken);
  return docs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

// null when the document does not exist
export const getDocument = async (id) => {
  const { data } = checkErrors(await client.models.Document.get({ id }));
  return data;
};

export const deleteDocument = async (doc) => {
  // The file goes first: if this stops halfway the document is still listed
  // and can be deleted again.
  await remove({ path: doc.path });
  checkErrors(await client.models.Document.delete({ id: doc.id }));
};

export const downloadFile = async (doc) => {
  try {
    const { body } = await downloadData({ path: doc.path }).result;
    const url = URL.createObjectURL(await body.blob());
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", doc.file);
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Give the browser time to start the download before the data is released
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (error) {
    alert("Ops! Download fail!");
  }
};

// Used storage and amount of files
export const countDocuments = (docs) => ({
  size: docs.reduce((total, doc) => total + doc.size, 0),
  amount: docs.length,
});

export const formatDate = (date) => new Date(date).toLocaleDateString("en-GB");
