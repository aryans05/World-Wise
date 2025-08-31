import { useAuth } from "../contexts/FakeAuthContext";
import styles from "./User.module.css";
import { useNavigate } from "react-router-dom";

function User() {
  const { user, logout } = useAuth(); // make sure logout is available
  const navigate = useNavigate();

  function handleClick() {
    logout(); // log the user out
    navigate("/"); // navigate back to login page
  }

  // If no user is logged in, don't render the component
  if (!user) return null;

  return (
    <div className={styles.user}>
      <img src={user.avatar} alt={user.name} />
      <span>Welcome, {user.name}</span>
      <button onClick={handleClick}>Logout</button>
    </div>
  );
}

export default User;
