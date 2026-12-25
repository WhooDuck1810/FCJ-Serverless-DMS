import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import {
  confirmUserAttribute,
  fetchMFAPreference,
  fetchUserAttributes,
  updatePassword,
  updateUserAttribute,
} from "aws-amplify/auth";
import MyProfile from "./MyProfile";
import UpdateProfile from "./UpdateProfile";

jest.mock("aws-amplify/auth", () => ({
  confirmUserAttribute: jest.fn(),
  fetchMFAPreference: jest.fn(),
  fetchUserAttributes: jest.fn(),
  updatePassword: jest.fn(),
  updateUserAttribute: jest.fn(),
}));
jest.mock("aws-amplify/storage", () => ({}));
jest.mock("aws-amplify/data", () => ({
  generateClient: () => ({
    models: { Document: { list: async () => ({ data: [] }) } },
  }),
}));

const user = { id: "user-1", username: "duc" };

beforeEach(() => {
  jest.spyOn(window, "alert").mockImplementation(() => {});
  fetchUserAttributes.mockResolvedValue({
    email: "duc@example.com",
    email_verified: "false",
  });
  fetchMFAPreference.mockResolvedValue({});
});

test("the profile shows the real status and no undefined values", async () => {
  render(
    <MyProfile
      user={user}
      genInfor={{ size: 0, amount: 0 }}
      setGenInfor={() => {}}
    />,
    { wrapper: MemoryRouter }
  );

  expect(await screen.findByText("Unconfirmed")).toBeInTheDocument();
  expect(screen.getByText("duc@example.com")).toBeInTheDocument();
  expect(screen.getByText("－")).toBeInTheDocument();
});

test("a new email is only used after its code is entered", async () => {
  updateUserAttribute.mockResolvedValue({
    nextStep: { updateAttributeStep: "CONFIRM_ATTRIBUTE_WITH_CODE" },
  });
  confirmUserAttribute.mockResolvedValue();
  render(<UpdateProfile user={user} />, { wrapper: MemoryRouter });

  const email = await screen.findByDisplayValue("duc@example.com");
  userEvent.clear(email);
  userEvent.type(email, "new@example.com");
  userEvent.click(screen.getByText("Update"));

  userEvent.type(await screen.findByLabelText("Verify code"), "123456");
  expect(window.alert).not.toHaveBeenCalled();
  userEvent.click(screen.getByText("Submit"));

  await waitFor(() =>
    expect(window.alert).toHaveBeenCalledWith("Update profile successful")
  );
  expect(updateUserAttribute).toHaveBeenCalledWith({
    userAttribute: { attributeKey: "email", value: "new@example.com" },
  });
  expect(confirmUserAttribute).toHaveBeenCalledWith({
    userAttributeKey: "email",
    confirmationCode: "123456",
  });
  expect(updatePassword).not.toHaveBeenCalled();
});

test("the password can be changed without touching the email", async () => {
  updatePassword.mockResolvedValue();
  render(<UpdateProfile user={user} />, { wrapper: MemoryRouter });
  await screen.findByDisplayValue("duc@example.com");

  userEvent.type(screen.getByLabelText("Old Password"), "OldPassw0rd!");
  userEvent.type(screen.getByLabelText("New password"), "NewPassw0rd!");
  userEvent.type(screen.getByLabelText("Confirm password"), "NewPassw0rd");
  userEvent.click(screen.getByText("Update"));
  expect(screen.getByText(/aren't matching/)).toBeInTheDocument();
  expect(updatePassword).not.toHaveBeenCalled();

  userEvent.type(screen.getByLabelText("Confirm password"), "!");
  userEvent.click(screen.getByText("Update"));
  await waitFor(() =>
    expect(window.alert).toHaveBeenCalledWith("Update profile successful")
  );
  expect(updatePassword).toHaveBeenCalledWith({
    oldPassword: "OldPassw0rd!",
    newPassword: "NewPassw0rd!",
  });
  expect(updateUserAttribute).not.toHaveBeenCalled();
});
