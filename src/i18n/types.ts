export type Language = 'en' | 'nl';

export interface Translations {
  nav: {
    home: string;
    clients: string;
    signIn: string;
    signOut: string;
    joinNow: string;
  };
  hero: {
    title: string;
    description: string;
    getStarted: string;
    voiceAgentTitle: string;
    voiceAgentDescription: string;
    tryVoiceAgent: string;
  };
  conversationFlow: {
    title: string;
    subtitle: string;
    step1Title: string;
    step1Description: string;
    step2Title: string;
    step2Description: string;
    step3Title: string;
    step3Description: string;
  };
  trainerDashboard: {
    title: string;
    subtitle: string;
    feature1Title: string;
    feature1Description: string;
    feature2Title: string;
    feature2Description: string;
    feature3Title: string;
    feature3Description: string;
  };
  feedback: {
    title: string;
    subtitle: string;
    yourName: string;
    namePlaceholder: string;
    feedbackType: string;
    yourMessage: string;
    messagePlaceholder: string;
    submit: string;
    submitting: string;
    submitted: string;
    successMessage: string;
    sessionHighlight: string;
    sessionHighlightDesc: string;
    quickNote: string;
    quickNoteDesc: string;
    featureRequest: string;
    featureRequestDesc: string;
    types: {
      sessionHighlight: string;
      quickNote: string;
      featureRequest: string;
      bugReport: string;
      generalFeedback: string;
    };
  };
  auth: {
    signUpTitle: string;
    signInTitle: string;
    email: string;
    emailPlaceholder: string;
    password: string;
    passwordPlaceholder: string;
    fullName: string;
    fullNamePlaceholder: string;
    signUpButton: string;
    signInButton: string;
    signingUp: string;
    signingIn: string;
    alreadyHaveAccount: string;
    dontHaveAccount: string;
    signInLink: string;
    signUpLink: string;
  };
  clients: {
    pageTitle: string;
    addClient: string;
    noClients: string;
    noClientsDescription: string;
    clientName: string;
    clientNamePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    birthDate: string;
    email: string;
    emailPlaceholder: string;
    goal: string;
    goalPlaceholder: string;
    profilePicture: string;
    chooseFile: string;
    cancel: string;
    save: string;
    saving: string;
    close: string;
    clientDetails: string;
    noPhone: string;
    noBirthDate: string;
    noEmail: string;
    noGoal: string;
  };
  common: {
    error: string;
    success: string;
    loading: string;
    enterName: string;
    enterFeedback: string;
    signInRequired: string;
    failedToSubmit: string;
  };
  footer: {
    copyright: string;
  };
}
