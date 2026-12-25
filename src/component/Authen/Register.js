import React, { useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { confirmSignUp, signUp } from "aws-amplify/auth";
import { checkValidPwd } from "../../constant";

function Resgister() {
  // The login page sends people here who still have to enter their code
  const unconfirmedEmail = useLocation().state?.email;
  const [isRegister, setIsRegister] = useState(Boolean(unconfirmedEmail));
  const [warningStatus, setWarningStatus] = useState("");
  const [unm, setUnm] = useState("");
  const [email, setEmail] = useState(unconfirmedEmail || "");
  const [pwd, setPwd] = useState("");
  const [code, setCode] = useState("");
  const navigate = useNavigate();
  const warning = useRef(null);

  const redirectPage = () => {
    navigate("/signin");
  };

  const handleSignUp = async (event) => {
    event.preventDefault();
    const checkInputResult = checkInputData();
    if (!checkInputResult) return;

    try {
      await signUp({
        username: email,
        password: pwd,
        options: {
          userAttributes: {
            email,
            preferred_username: unm,
          },
        },
      });
      warning.current.classList.remove("active");
      setIsRegister(true);
    } catch (error) {
      warning.current.classList.add("active");
      if (error.name === "UsernameExistsException") {
        setWarningStatus("Email already exists");
      } else {
        setWarningStatus(error.message || "Sign up failed");
      }
    }
  };

  const checkInputData = () => {
    let warningCheck = checkValidPwd(pwd);

    if (unm.length === 0 || email.length === 0 || pwd.length === 0) {
      warningCheck = "Username, email and password can't blank";
    }

    if (warningCheck.length !== 0) {
      warning.current.classList.add("active");
      setWarningStatus(warningCheck);
      return false;
    }
    return true;
  };

  async function handleConfirmSignUp(e) {
    e.preventDefault();
    if (!code || code.length < 6) {
      alert("Please enter code again");
      return;
    }

    try {
      // The account is created with the email, not with the username
      await confirmSignUp({ username: email, confirmationCode: code });
    } catch (error) {
      alert(`Verify fail! ${error.message}`);
      return;
    }
    redirectPage();
  }

  return (
    <div className="container pt-5" style={{ textAlign: "left" }}>
      <div className="d-flex justify-content-center">
        {!isRegister && (
          <div className="col-md-7">
            <span className="text-header">Register</span>
            <div className="mb-3 mt-3">
              <label className="text-normal" htmlFor="unm">
                Username
              </label>
              <br />
              <input
                className="text-normal text-black"
                id="unm"
                placeholder="Enter username"
                name="unm"
                onChange={(e) => setUnm(e.target.value)}
                value={unm}
              />
            </div>
            <div className="mb-3">
              <label className="text-normal" htmlFor="email">
                Email
              </label>
              <br />
              <input
                type="email"
                className="text-normal text-black"
                id="email"
                placeholder="Enter email"
                name="email"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
              />
            </div>
            <div className="mb-3">
              <label className="text-normal" htmlFor="pwd">
                Password
              </label>
              <br />
              <input
                type="password"
                className="text-normal text-black"
                id="pwd"
                placeholder="Enter password"
                name="pswd"
                onChange={(e) => setPwd(e.target.value)}
                value={pwd}
              />
            </div>
            <div className="form-check mb-3">
              <label className="form-check-label">
                <input
                  className="form-check-input"
                  type="checkbox"
                  name="remember"
                />{" "}
                Remember me
              </label>
            </div>
            <div className="check-data" ref={warning}>
              <i className="fa-solid fa-triangle-exclamation text-red"></i>
              &nbsp;&nbsp;
              <label className="text-red">{warningStatus}</label>
            </div>
            <div className="login-footer">
              <button type="button" className="btn btn-cancel text-normal" onClick={redirectPage}>
                Sign in
              </button>
              &nbsp;&nbsp;
              <button
                type="button"
                className="btn btn-blue text-normal"
                onClick={handleSignUp}
              >
                Sign up
              </button>
            </div>
          </div>
        )}
        {isRegister && (
          <div className="col-md-7">
            <span className="text-header">Verify Account</span>
            <div>
              <div className="mb-5 mt-5">
                <label className="text-normal" htmlFor="code">
                  Verify code
                </label>
                <input
                  className="text-normal text-black"
                  id="code"
                  name="code"
                  onChange={(e) => setCode(e.target.value)}
                  value={code}
                />
              </div>
              <div>
                <label className="text-yellow">
                  Note: Get code from email and enter it.
                </label>
              </div>
              <div className="login-footer">
                <button
                  className="btn btn-blue text-normal"
                  onClick={handleConfirmSignUp}
                >
                  Submit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Resgister;
