import StudentDashboard from "./studentDashboard";
import ProfessorDashboard from "./professorDashboard";

function DashboardPage({ user, onLogout }) {
  return (
    <main className="dashboard-page">
      <nav className="navbar">
        <h2>QuizCoyote</h2>

        <button
          className="navbar-logout"
          onClick={onLogout}
        >
          Log Out
        </button>
      </nav>

      <section className="dashboard-content">
        {user.role === "student" ? (
          <StudentDashboard user={user} />
        ) : (
          <ProfessorDashboard user={user} />
        )}
      </section>
    </main>
  );
}

export default DashboardPage;