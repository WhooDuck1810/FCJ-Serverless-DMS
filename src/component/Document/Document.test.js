import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { generateClient } from "aws-amplify/data";
import { remove } from "aws-amplify/storage";
import Document from "./Document";
import DocumentDetail from "./DocumentDetail";

jest.mock("aws-amplify/storage", () => ({ remove: jest.fn() }));
jest.mock("aws-amplify/data", () => {
  const client = {
    models: { Document: { list: jest.fn(), get: jest.fn(), delete: jest.fn() } },
  };
  return { generateClient: () => client };
});

const api = generateClient().models.Document;
const setGenInfor = jest.fn();

const createDoc = (id, file, type, tag) => ({
  id,
  file,
  type,
  tag,
  size: 100,
  path: `documents/identity-1/${id}/${file}`,
  createdAt: `2026-01-0${id}T00:00:00Z`,
  updatedAt: `2026-01-0${id}T00:00:00Z`,
});

let docs;

beforeEach(() => {
  docs = [
    createDoc("1", "Budget.xlsx", "xlsx", "money"),
    createDoc("2", "notes.txt", "txt", "school"),
    createDoc("3", "notes.txt", "txt", "work"),
    createDoc("4", "photo.png", "png", null),
  ];
  jest.spyOn(window, "confirm").mockReturnValue(true);
  jest.spyOn(window, "alert").mockImplementation(() => {});
  remove.mockResolvedValue({});
  // Two pages, to check that both are read
  api.list.mockImplementation(async ({ nextToken }) =>
    nextToken
      ? { data: docs.slice(2) }
      : { data: docs.slice(0, 2), nextToken: "page-2" }
  );
  api.get.mockImplementation(async ({ id }) => ({
    data: docs.find((doc) => doc.id === id) || null,
  }));
  api.delete.mockImplementation(async ({ id }) => {
    docs = docs.filter((doc) => doc.id !== id);
    return { data: { id } };
  });
});

const renderPage = (address = "/document") =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path="/document" element={<Document setGenInfor={setGenInfor} />} />
        <Route
          path="/document/detail/:id"
          element={<DocumentDetail username="duc" />}
        />
      </Routes>
    </MemoryRouter>
  );

const shownFiles = () =>
  screen
    .queryAllByRole("button", { name: /^Download / })
    .map((button) => button.getAttribute("aria-label").slice(9));

test("lists all pages, newest first, and counts them", async () => {
  renderPage();

  expect(await screen.findByText("photo.png")).toBeInTheDocument();
  expect(shownFiles()).toEqual([
    "photo.png",
    "notes.txt",
    "notes.txt",
    "Budget.xlsx",
  ]);
  expect(setGenInfor).toHaveBeenCalledWith({ size: 400, amount: 4 });
});

test("searches by name, type and tag", async () => {
  renderPage();
  await screen.findByText("photo.png");
  const search = screen.getByPlaceholderText("Search...");

  userEvent.type(search, "budget");
  expect(shownFiles()).toEqual(["Budget.xlsx"]);

  userEvent.clear(search);
  userEvent.type(search, "png");
  userEvent.click(screen.getByLabelText("Type"));
  expect(shownFiles()).toEqual(["photo.png"]);

  userEvent.clear(search);
  userEvent.type(search, "school");
  expect(screen.getByText("Files not found")).toBeInTheDocument();
  userEvent.click(screen.getByLabelText("Tag"));
  expect(shownFiles()).toEqual(["notes.txt"]);
});

test("deletes the selected documents and nothing else", async () => {
  renderPage();
  await screen.findByText("photo.png");
  userEvent.click(screen.getByText("Select"));

  // Rows: photo.png (4), notes.txt (3), notes.txt (2), Budget.xlsx (1)
  const checkboxes = screen.getAllByRole("checkbox");
  userEvent.click(checkboxes[3]);
  userEvent.click(checkboxes[0]);
  userEvent.click(checkboxes[2]);
  userEvent.click(checkboxes[0]);
  userEvent.click(screen.getByText("Delete"));

  await waitFor(() => expect(shownFiles()).toEqual(["photo.png", "notes.txt"]));
  expect(remove.mock.calls.map(([{ path }]) => path)).toEqual([
    "documents/identity-1/1/Budget.xlsx",
    "documents/identity-1/2/notes.txt",
  ]);
  expect(api.delete.mock.calls.map(([{ id }]) => id)).toEqual(["1", "2"]);
});

test("keeps the document when its file cannot be deleted", async () => {
  remove.mockRejectedValue(new Error("Access Denied"));
  renderPage();
  await screen.findByText("photo.png");
  userEvent.click(screen.getByText("Select"));
  userEvent.click(screen.getByLabelText("Select photo.png"));
  userEvent.click(screen.getByText("Delete"));

  await waitFor(() => expect(window.alert).toHaveBeenCalled());
  expect(api.delete).not.toHaveBeenCalled();
  expect(shownFiles()).toContain("photo.png");
});

test("opens the document that was clicked in the search results", async () => {
  renderPage();
  await screen.findByText("photo.png");
  userEvent.type(screen.getByPlaceholderText("Search..."), "budget");
  userEvent.click(screen.getByText("Budget.xlsx"));

  expect(await screen.findByText("Document Detail")).toBeInTheDocument();
  expect(await screen.findByText("money")).toBeInTheDocument();
});

test("the detail page works when it is opened directly", async () => {
  renderPage("/document/detail/2");

  expect(await screen.findByText("school")).toBeInTheDocument();
  expect(screen.getByText("02/01/2026")).toBeInTheDocument();
});

test("the detail page does not show the document of somebody else", async () => {
  api.get.mockResolvedValue({
    data: null,
    errors: [{ message: "Not Authorized to access getDocument" }],
  });
  renderPage("/document/detail/99");

  expect(await screen.findByText("File not found")).toBeInTheDocument();
});
