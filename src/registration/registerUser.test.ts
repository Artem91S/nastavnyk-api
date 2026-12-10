import { registerUser } from "./registerUser";
import { userRepository } from "../users/userRepository";

const validInput = {
  email: "new.user@example.com",
  username: "new_user",
  password: "s3cret-pass",
};

beforeEach(() => {
  userRepository.reset();
});

describe("registerUser", () => {
  it("registers a user with valid data", () => {
    const user = registerUser(validInput);

    expect(user).toMatchObject({ email: "new.user@example.com" });
    expect(userRepository.findByEmail("new.user@example.com")).toBeDefined();
  });

  it("rejects an invalid email", () => {
    expect(() => registerUser({ ...validInput, email: "not-an-email" })).toThrow(
      "Please check the highlighted fields",
    );
  });

  it("rejects a password shorter than 8 characters", () => {
    expect(() => registerUser({ ...validInput, password: "short" })).toThrow(
      "Please check the highlighted fields",
    );
  });

  it("rejects an email that is already registered", () => {
    expect(() => registerUser({ ...validInput, email: "John@Example.com" })).toThrow(
      "Email already registered",
    );
  });

  it("rejects a username that is already taken", () => {
    expect(() => registerUser({ ...validInput, username: "John_Doe" })).toThrow(
      "Username already taken",
    );
  });

  it("rejects a username that differs only by letter case", () => {
    expect(() => registerUser({ ...validInput, username: "john_doe" })).toThrow(
      "Username already taken",
    );
    expect(() => registerUser({ ...validInput, username: "JOHN_DOE" })).toThrow(
      "Username already taken",
    );
  });

  it("does not create a user when the username is taken", () => {
    expect(() => registerUser({ ...validInput, username: "john_doe" })).toThrow();

    expect(userRepository.findByEmail("new.user@example.com")).toBeUndefined();
  });

  it("reports the email error first when both email and username are taken", () => {
    expect(() =>
      registerUser({ ...validInput, email: "john@example.com", username: "John_Doe" }),
    ).toThrow("Email already registered");
  });

  it("stores the username with the case it was entered in", () => {
    const user = registerUser({ ...validInput, username: "Mixed_Case" });

    expect(user.username).toBe("Mixed_Case");
  });
});
