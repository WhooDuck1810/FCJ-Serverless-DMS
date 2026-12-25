import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import {
  confirmSignUp,
  resendSignUpCode,
  signIn,
  signUp,
} from "aws-amplify/auth";
import Login from "./Login";
import Register from "./Register";

jest.mock("aws-amplify/auth", () => ({
  confirmSignUp: jest.fn(),
  resendSignUpCode: jest.fn(),
  signIn: jest.fn(),
  signUp: jest.fn(),
}));

const renderPage = (address) =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path="/signin" element={<Login />} />
        <Route path="/signup" element={<Register />} />
      </Routes>
    </MemoryRouter>
  );

const enterCode = async () => {
  userEvent.type(await screen.findByLabelText("Verify code"), "123456");
  userEvent.click(screen.getByText("Submit"));
};

test("confirms the account with the email it was created with", async () => {
  signUp.mockResolvedValue({});
  confirmSignUp.mockResolvedValue({});
  renderPage("/signup");

  userEvent.type(screen.getByLabelText("Username"), "duc");
  userEvent.type(screen.getByLabelText("Email"), "duc@example.com");
  userEvent.type(screen.getByLabelText("Password"), "Passw0rd!");
  userEvent.click(screen.getByText("Sign up"));
  await enterCode();

  expect(await screen.findByText("Login")).toBeInTheDocument();
  expect(signUp).toHaveBeenCalledWith({
    username: "duc@example.com",
    password: "Passw0rd!",
    options: {
      userAttributes: { email: "duc@example.com", preferred_username: "duc" },
    },
  });
  expect(confirmSignUp).toHaveBeenCalledWith({
    username: "duc@example.com",
    confirmationCode: "123456",
  });
});

test("a password without a symbol is refused before it is sent", () => {
  renderPage("/signup");

  userEvent.type(screen.getByLabelText("Username"), "duc");
  userEvent.type(screen.getByLabelText("Email"), "duc@example.com");
  userEvent.type(screen.getByLabelText("Password"), "Passw0rd");
  userEvent.click(screen.getByText("Sign up"));

  expect(screen.getByText("At least one symbol")).toBeInTheDocument();
  expect(signUp).not.toHaveBeenCalled();
});

test("an account without a code can still be confirmed from the login page", async () => {
  signIn.mockResolvedValue({
    isSignedIn: false,
    nextStep: { signInStep: "CONFIRM_SIGN_UP" },
  });
  resendSignUpCode.mockResolvedValue({});
  confirmSignUp.mockResolvedValue({});
  renderPage("/signin");

  userEvent.type(screen.getByLabelText("Email"), "duc@example.com");
  userEvent.type(screen.getByLabelText("Password"), "Passw0rd!");
  userEvent.click(screen.getByText("Sign in"));
  await enterCode();

  await waitFor(() =>
    expect(confirmSignUp).toHaveBeenCalledWith({
      username: "duc@example.com",
      confirmationCode: "123456",
    })
  );
  expect(resendSignUpCode).toHaveBeenCalledWith({ username: "duc@example.com" });
});
