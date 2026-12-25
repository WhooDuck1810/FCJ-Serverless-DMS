import { useEffect } from "react";
import { signOut } from "aws-amplify/auth";

function Logout(props) {
  const { setCheckAuthen, setGenInfor } = props;

  useEffect(() => {
    signOut()
      .catch(() => {})
      .finally(() => {
        // Do not show the numbers of this user to the next one
        setGenInfor({ size: 0, amount: 0 });
        setCheckAuthen(false);
      });
  }, [setCheckAuthen, setGenInfor]);

  return null;
}

export default Logout;
