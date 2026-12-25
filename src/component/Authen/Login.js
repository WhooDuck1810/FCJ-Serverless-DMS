import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { resendSignUpCode, signIn } from "aws-amplify/auth";
import { getSignedInUser } from "../../common/user";

import "./Authen.css";

function Login(props) {
  const {setCheckAuthen, setCurrentUser } = props;
  const [unm, setUnm] = useState("");
  const [pwd, setPwd] = useState("");
  const navigate = useNavigate();
  const redirectPage = () => {
    navigate("/");
  };

  const redirectSignUpPage = () => {
    navigate("/signup");
  }
  async function handleSignIn(event) {
    event.preventDefault();
    try {
      const { isSignedIn, nextStep } = await signIn({
        username: unm,
        password: pwd,
      });
      if (nextStep.signInStep === "CONFIRM_SIGN_UP") {
        // The account exists but the code from the email was never entered
        await resendSignUpCode({ username: unm });
        navigate("/signup", { state: { email: unm } });
        return;
      }
      if (!isSignedIn) {
        throw new Error(`${nextStep.signInStep} is not supported`);
      }
      setCurrentUser(await getSignedInUser());
      setCheckAuthen(true);
      redirectPage();
    } catch (error) {
      alert(`Sign in fail. ${error.message}`);
    }
  }
  return (
    <div className="container pt-5" style={{ textAlign: "left" }}>
      <div className="d-flex justify-content-center">
        <div className="col-md-7">
          <span className="text-header">Login</span>
          <div className="mb-3 mt-3">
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
              onChange={(e) => setUnm(e.target.value)}
              value={unm}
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
          <div className="login-footer">
            <button type="button" className="btn btn-cancel text-normal" onClick={redirectSignUpPage}>
              Sign up
            </button>
            &nbsp;&nbsp;
            <button type="button" className="btn btn-blue text-normal" onClick={handleSignIn}>
              Sign in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
