import { Link, Navigate } from "react-router-dom";
import { useSession } from "../api/useSession";
import { Loading } from "../../../shared/ui/feedback";
import { route, workspaceHome } from "../../../components/routes/route";
import LoginForm from "../components/LoginForm";
import LoginStory from "../components/LoginStory";
export default function LoginPage() {
  const session = useSession();
  if (session.isPending) return <Loading full />;
  if (session.data)
    return <Navigate to={workspaceHome(session.data.role)} replace />;
  return (
    <main id="main-content" className="login-page">
      <LoginStory />
      <div className="login-panel">
        <Link className="login-menu-link" to={route.homePath}>
          Explore the menu
        </Link>
        <LoginForm sessionError={session.isError} />
        <p className="login-copyright">
          A little more organized. A lot more hospitable.
        </p>
      </div>
    </main>
  );
}
