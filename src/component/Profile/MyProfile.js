import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchMFAPreference, fetchUserAttributes } from "aws-amplify/auth";
import { filesize } from "filesize";
import { countDocuments, listDocuments } from "../../common/documents";
import "./MyProfile.css";

function MyProfile(props) {
  const { user, genInfor, setGenInfor } = props;
  const [myProfile, setMyProfile] = useState({});
  const navigate = useNavigate();
  const redirectPage = () => {
    navigate("/profile/update");
  };

  useEffect(() => {
    Promise.all([fetchUserAttributes(), fetchMFAPreference()])
      .then(([attributes, mfa]) => {
        setMyProfile({
          email: attributes.email,
          // Cognito sends the text "true" or "false"
          status:
            attributes.email_verified === "true" ? "Confirmed" : "Unconfirmed",
          mfa: mfa.preferred,
        });
      })
      .catch(() => alert("Error occured while load the profile"));
  }, []);

  useEffect(() => {
    listDocuments()
      .then((docs) => setGenInfor(countDocuments(docs)))
      .catch(() => alert("Error occured while load the documents"));
  }, [setGenInfor]);

  const handleChangeProfile = (e) => {
    redirectPage();
  }
  return (
    <div className="upload-body">
      <div className="title content-header">My Profile</div>
      <div className="content-body">
        <button
          type="button"
          className="btn btn-gray text-normal"
          onClick={handleChangeProfile}
        >
          Update profile
        </button>
        <div className="profile-detail">
          <div className="col-50" style={{ borderRight: "1px solid #00ABD0" }}>
            <div className="infor-item">
              <label className="text-normal text-line text-black">
                User name
              </label>
              <br />
              <span className="text-normal text-line">
                {user.username}
              </span>
            </div>
            <div className="infor-item">
              <label className="text-normal text-line text-black">
                User ID
              </label>
              <br />
              <span className="text-normal text-line">
                {user.id}
              </span>
            </div>
            <div className="infor-item">
              <label className="text-normal text-line text-black">Email</label>
              <br />
              <span className="text-normal text-line">
                {myProfile.email}
              </span>
            </div>
            <div className="infor-item">
              <label className="text-normal text-line text-black">
                Used Storage
              </label>
              <br />
              <span className="text-normal text-line">
              {filesize(genInfor.size, { base: 1, standard: "jedec" })}
              </span>
            </div>
            <div className="infor-item">
              <label className="text-normal text-line text-black">
                Amount of Files
              </label>
              <br />
              <span className="text-normal text-line">{genInfor.amount > 0 ? genInfor.amount + " files" : 0 + " file"}</span>
            </div>
          </div>
          <div className="col-50" style={{ paddingLeft: "2%" }}>
            <div className="infor-item">
              <label className="text-normal text-line text-black">
                MFA methods
              </label>
              <br />
              <span className="text-normal text-line">{myProfile.mfa || "－"}</span>
            </div>
            <div className="infor-item">
              <label className="text-normal text-line text-black">
                Confirmation status
              </label>
              <br />
              <span className="text-normal text-line text-green">
                {myProfile.status}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyProfile;
