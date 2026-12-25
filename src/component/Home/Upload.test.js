import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { generateClient } from "aws-amplify/data";
import { remove, uploadData } from "aws-amplify/storage";
import { MAX_FILES, MAX_FILE_SIZE } from "../../constant";
import Upload from "./Upload";

jest.mock("aws-amplify/storage", () => ({
  uploadData: jest.fn(),
  remove: jest.fn(),
}));
jest.mock("aws-amplify/data", () => {
  const client = { models: { Document: { create: jest.fn() } } };
  return { generateClient: () => client };
});

const Document = generateClient().models.Document;

const createFile = (name, size) => {
  const file = new File(["content"], name);
  if (size) Object.defineProperty(file, "size", { value: size });
  return file;
};
const addFiles = (...files) =>
  userEvent.upload(screen.getByLabelText("Choose files"), files);
const clickUpload = () => userEvent.click(screen.getByText("Upload"));
const savedDocuments = () => Document.create.mock.calls.map(([doc]) => doc);

beforeEach(() => {
  jest.spyOn(window, "alert").mockImplementation(() => {});
  uploadData.mockImplementation(({ path }) => ({
    result: Promise.resolve({ path: path({ identityId: "identity-1" }) }),
  }));
  remove.mockResolvedValue({});
  Document.create.mockImplementation(async (doc) => ({ data: doc }));
  render(<Upload />, { wrapper: MemoryRouter });
});

test("uploads the file and saves its details", async () => {
  addFiles(createFile("report.v2.PDF"));
  userEvent.type(screen.getByLabelText("Tag of report.v2.PDF"), "work");
  clickUpload();

  await waitFor(() => expect(Document.create).toHaveBeenCalledTimes(1));
  const [doc] = savedDocuments();
  expect(doc).toMatchObject({
    file: "report.v2.PDF",
    type: "pdf",
    size: 7,
    tag: "work",
    path: `documents/identity-1/${doc.id}/report.v2.PDF`,
  });
  await waitFor(() =>
    expect(screen.queryByLabelText("Tag of report.v2.PDF")).toBeNull()
  );
});

test("keeps two files with the same name apart", async () => {
  addFiles(createFile("notes.txt"), createFile("notes.txt"));
  clickUpload();

  await waitFor(() => expect(Document.create).toHaveBeenCalledTimes(2));
  const [first, second] = savedDocuments();
  expect(first.path).not.toBe(second.path);
});

test("a tag stays with its file when more files are added", async () => {
  addFiles(createFile("first.txt"));
  userEvent.type(screen.getByLabelText("Tag of first.txt"), "one");
  addFiles(createFile("second.txt"));
  clickUpload();

  await waitFor(() => expect(Document.create).toHaveBeenCalledTimes(2));
  const tags = savedDocuments().map((doc) => [doc.file, doc.tag]);
  expect(Object.fromEntries(tags)).toEqual({
    "first.txt": "one",
    "second.txt": "",
  });
});

test("does not add a file that is larger than the limit", () => {
  addFiles(
    createFile("limit.zip", MAX_FILE_SIZE),
    createFile("big.zip", MAX_FILE_SIZE + 1)
  );

  expect(screen.getByText("limit.zip")).toBeInTheDocument();
  expect(screen.queryByText("big.zip")).toBeNull();
  expect(window.alert).toHaveBeenCalledWith(expect.stringContaining("big.zip"));
});

test("does not add more files than the limit", () => {
  const files = Array.from({ length: MAX_FILES }, (_, i) =>
    createFile(`${i}.txt`)
  );
  addFiles(...files);
  expect(screen.getAllByLabelText(/^Tag of/)).toHaveLength(MAX_FILES);

  addFiles(createFile("one-too-many.txt"));
  expect(screen.queryByText("one-too-many.txt")).toBeNull();
  expect(window.alert).toHaveBeenCalledTimes(1);
});

test("removes the file again when its details cannot be saved", async () => {
  Document.create.mockResolvedValue({
    data: null,
    errors: [{ message: "Not Authorized" }],
  });
  addFiles(createFile("lost.txt"));
  clickUpload();

  await waitFor(() => expect(window.alert).toHaveBeenCalledTimes(1));
  const [doc] = savedDocuments();
  expect(remove).toHaveBeenCalledWith({ path: doc.path });
  // Still in the list, to try again
  expect(screen.getByLabelText("Tag of lost.txt")).toBeInTheDocument();
});
