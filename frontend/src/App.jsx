import { useState } from "react";
import "./App.css";
import LoginPage from "./pages/loginPage";
import RegistrationPage from "./pages/registrationPage";
import DashboardPage from "./pages/dashboardPage";

function App() {
  const [user, setUser] = useState(null);
  const [showRegistration, setShowRegistration] = useState(false);

  function handleLogout() {
    setUser(null);
  }

  if (showRegistration) {
    return (
      <RegistrationPage
        onBackToLogin={() => setShowRegistration(false)}
      />
    );
  }

  if (user) {
    return <DashboardPage user={user} onLogout={handleLogout} />;
  }

  return (
    <LoginPage
      onLogin={setUser}
      onShowRegistration={() => setShowRegistration(true)}
    />
  );
}

export default App;