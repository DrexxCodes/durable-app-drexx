import { useDispatch } from "react-redux";
import { loadUser, logoutUser } from "@/Data/Actions/AuthActions";

/** Shown when a saved login could not be checked (offline / server unreachable). The login is kept. */
export default function SessionRetry() {
  const dispatch = useDispatch();

  return (
    <div className="session-retry" role="alert">
      <div className="session-retry-card">
        <h5>We couldn&rsquo;t confirm your login</h5>
        <p>Check your internet connection, then try again.</p>
        <button type="button" className="btn btn-primary1 w-100 py-3" onClick={() => dispatch(loadUser())}>
          Try again
        </button>
        <button type="button" className="btn btn-link w-100 mt-2" onClick={() => dispatch(logoutUser())}>
          Log out
        </button>
      </div>
    </div>
  );
}
