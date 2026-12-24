import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  confirmUserAttribute,
  fetchUserAttributes,
  updatePassword,
  updateUserAttribute,
} from "aws-amplify/auth";
import "./MyProfile.css";
import {checkValidPwd} from "../../constant";

function UpdateProfile(props) {
  const { user } = props;
  const [email, setEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [oldPwd, setOldPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  // A new email is only used after the code sent to it is entered here
  const [isVerifying, setIsVerifying] = useState(false);
  const [code, setCode] = useState("");
  const [warningStatus, setWarningStatus] = useState("");
  const navigate = useNavigate()

  useEffect(() => {
    fetchUserAttributes()
      .then((attributes) => {
        setEmail(attributes.email);
        setNewEmail(attributes.email);
      })
      .catch(() => alert("Error occured while load the profile"));
  }, []);

  const backPage = () => {
    navigate("/profile");
  }

  // Returns what is wrong with the form, or "" when it can be sent
  const checkInputData = (isNewPwd, isNewEmail) => {
    if (!newEmail) {
      return "Email cannot be empty";
    }
    if (!isNewPwd && !isNewEmail) {
      return "Please enter a new email or a new password";
    }
    if (isNewPwd && !(oldPwd && newPwd && confirmPwd)) {
      return "Please fill in all the information";
    }
    if (newPwd !== confirmPwd) {
      return "New password and Confirm password aren't matching";
    }
    return isNewPwd ? checkValidPwd(newPwd) : "";
  };

  const updateProfile = async () => {
    const isNewPwd = Boolean(oldPwd || newPwd || confirmPwd);
    const isNewEmail = newEmail !== email;
    const warningCheck = checkInputData(isNewPwd, isNewEmail);
    setWarningStatus(warningCheck);
    if (warningCheck) return;

    if (isNewPwd) {
      try {
        await updatePassword({ oldPassword: oldPwd, newPassword: newPwd });
      } catch (error) {
        alert(`Update password fail. ${error.message}`);
        return;
      }
      setOldPwd("");
      setNewPwd("");
      setConfirmPwd("");
    }

    if (isNewEmail) {
      try {
        const { nextStep } = await updateUserAttribute({
          userAttribute: { attributeKey: "email", value: newEmail },
        });
        if (nextStep.updateAttributeStep === "CONFIRM_ATTRIBUTE_WITH_CODE") {
          setIsVerifying(true);
          return;
        }
      } catch (error) {
        alert(`Update email fail. ${error.message}`);
        return;
      }
      setEmail(newEmail);
    }
    alert("Update profile successful");
  };

  const verifyEmail = async () => {
    try {
      await confirmUserAttribute({
        userAttributeKey: "email",
        confirmationCode: code,
      });
    } catch (error) {
      alert(`Verify fail! ${error.message}`);
      return;
    }
    setEmail(newEmail);
    setIsVerifying(false);
    setCode("");
    alert("Update profile successful");
  };

  return (
    <div className="upload-body">
      <div className="title content-header">Update Profile</div>
      <div className="content-body">
        <div className="update-content">
          <div className="infor-item">
            <label className="text-normal text-line text-black">
              User name
            </label>
            <br />
            <span className="text-normal text-line">{user.username}</span>
          </div>
          {isVerifying && (
            <div className="infor-item">
              <label className="text-normal text-line text-black" htmlFor="code">
                Verify code
              </label>
              <br />
              <input
                id="code"
                className="text-normal text-line input-short"
                onChange={(e) => setCode(e.target.value)}
                value={code}
              ></input>
              <br />
              <label className="text-yellow">
                Note: Get code from {newEmail} and enter it.
              </label>
            </div>
          )}
          {!isVerifying && (
            <>
              <div className="infor-item">
                <label className="text-normal text-line text-black" htmlFor="email">
                  Email
                </label>
                <br />
                <input
                  id="email"
                  className="text-normal text-line input-short"
                  onChange={(e) => setNewEmail(e.target.value)}
                  value={newEmail}
                ></input>
              </div>
              <div className="infor-item">
                <label className="text-normal text-line text-black" htmlFor="oldPwd">
                  Old Password
                </label>
                <br />
                <input
                  id="oldPwd"
                  type="password"
                  className="text-normal text-line input-short"
                  placeholder="••••••••"
                  onChange={(e) => setOldPwd(e.target.value)}
                  value={oldPwd}
                ></input>
              </div>
              <div className="infor-item">
                <label className="text-normal text-line text-black" htmlFor="newPwd">
                  New password
                </label>
                <br />
                <input
                  id="newPwd"
                  type="password"
                  className="text-normal text-line input-short"
                  onChange={(e) => setNewPwd(e.target.value)}
                  value={newPwd}
                ></input>
              </div>
              <div className="infor-item">
                <label className="text-normal text-line text-black" htmlFor="confirmPwd">
                  Confirm password
                </label>
                <br />
                <input
                  id="confirmPwd"
                  type="password"
                  className="text-normal text-line input-short"
                  onChange={(e) => setConfirmPwd(e.target.value)}
                  value={confirmPwd}
                ></input>
              </div>
            </>
          )}
          <div className={warningStatus ? "check-data active" : "check-data"}>
            <i className="fa-solid fa-triangle-exclamation text-red"></i>
            &nbsp;&nbsp;
            <label className="text-red">{warningStatus}</label>
          </div>
        </div>
      </div>
      <div className="content-footer">
        <button
          type="button"
          className="btn btn-cancel text-normal"
          onClick={backPage}
        >
          Cancel
        </button>
        &nbsp;&nbsp;
        <button
          type="button"
          className="btn btn-blue text-normal"
          onClick={isVerifying ? verifyEmail : updateProfile}
        >
          {isVerifying ? "Submit" : "Update"}
        </button>
      </div>
    </div>
  );
}

export default UpdateProfile;
