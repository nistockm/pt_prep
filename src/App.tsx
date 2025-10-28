import { useState } from 'react';
import { Route, Switch } from 'wouter';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ConversationFlow from './components/ConversationFlow';
import TrainerDashboard from './components/TrainerDashboard';
import FeedbackSection from './components/FeedbackSection';
import Footer from './components/Footer';
import SignUpModal from './components/SignUpModal';
import SignInModal from './components/SignInModal';
import ClientsPage from './pages/ClientsPage';

import { useAuth } from './contexts/AuthContext';

function HomePage({ onGetStartedClick }: { onGetStartedClick: () => void }) {
  const { user } = useAuth();

  return (
    <>
      {user ? (
        <>
          <Hero onGetStartedClick={onGetStartedClick} />
          <TrainerDashboard />
          <FeedbackSection />
          <Footer />
        </>
      ) : (
        <>
          <Hero onGetStartedClick={onGetStartedClick} />
          <ConversationFlow />
          <TrainerDashboard />
          <FeedbackSection />
          <Footer />
        </>
      )}
    </>
  );
}

function App() {
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);

  const handleSwitchToSignIn = () => {
    setIsSignUpOpen(false);
    setIsSignInOpen(true);
  };

  const handleSwitchToSignUp = () => {
    setIsSignInOpen(false);
    setIsSignUpOpen(true);
  };

  return (
    <AuthProvider>
      <LanguageProvider>
        <div className="min-h-screen bg-white">
          <Navbar
            onJoinNowClick={() => setIsSignUpOpen(true)}
            onSignInClick={() => setIsSignInOpen(true)}
          />

          <Switch>
            <Route path="/" component={() => <HomePage onGetStartedClick={() => setIsSignUpOpen(true)} />} />
            <Route path="/clients" component={ClientsPage} />
            <Route component={() => <HomePage onGetStartedClick={() => setIsSignUpOpen(true)} />} />
          </Switch>

          <SignUpModal
            isOpen={isSignUpOpen}
            onClose={() => setIsSignUpOpen(false)}
            onSwitchToSignIn={handleSwitchToSignIn}
          />
          <SignInModal
            isOpen={isSignInOpen}
            onClose={() => setIsSignInOpen(false)}
            onSwitchToSignUp={handleSwitchToSignUp}
          />
        </div>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
