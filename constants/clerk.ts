// The login forms stand on the page itself, so they need no card or shadow
export const clerkForm = {
  elements: {
    rootBox: { width: '100%', maxWidth: '440px' },
    cardBox: { width: '100%', boxShadow: 'none', border: '0' },
    card: { boxShadow: 'none', border: '0', background: 'transparent' },
    headerTitle: { fontSize: '34px', fontWeight: 500, lineHeight: 1.1 },
    headerSubtitle: { fontSize: '16px' },
    formFieldLabel: { fontSize: '15px' },
    formFieldInput: { minHeight: '48px', fontSize: '16px' },
    formButtonPrimary: {
      minHeight: '48px',
      fontSize: '16px',
      backgroundImage: 'none',
      boxShadow: 'none',
      '&::after': { display: 'none' },
    },
    socialButtonsIconButton: { minHeight: '48px' },
    footer: { background: 'transparent' },
  },
};

// Clerk would show the name from its own settings here
const signInText = {
  title: 'Log in to Room',
  titleCombined: 'Log in to Room',
  subtitle: 'Welcome back.',
  subtitleCombined: 'Welcome back.',
};
const signUpText = {
  title: 'Create your account',
  titleCombined: 'Create your account',
  subtitle: 'Then open your first room.',
  subtitleCombined: 'Then open your first room.',
};

export const clerkText = {
  signIn: { start: signInText },
  signUp: { start: signUpText },
};
