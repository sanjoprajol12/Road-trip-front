// Every text a person reads on the public website (Q-17: no hard-coded interface text; English is the default
// and the fallback). A Nepali catalogue is added only when a human translator supplies it; nothing is
// machine-translated. Copied per app, never shared with the staff portal (TD-01).
import { ApiError } from '../lib/api/client';

export const en = {
  reveal: 'Show password',
  conceal: 'Hide password',
  brand: 'My Ride Nepal',
  maintenance: {
    title: 'We’re updating the site',
    body: 'Please check back in a few minutes. This page will refresh automatically.',
    preview: 'Maintenance preview. Changes are disabled.',
  },
  skipToContent: 'Skip to content',
  loading: 'Loading…',
  tryAgain: 'Try again',
  reference: (id: string) => `Reference: ${id}`,

  header: {
    label: 'Site',
    menu: 'Menu',
    explore: 'Explore Nepal',
    account: 'Your account',
    signIn: 'Sign in',
    signUp: 'Create an account',
    signOut: 'Sign out',
    signingOut: 'Signing out…',
    signedInAs: (name: string) => `Signed in as ${name}`,
  },

  publicRider: {
    homeCity: 'Home city',
    joined: 'Joined',
    about: 'About',
    emptyBio: 'This rider hasn’t added a bio yet.',
    view: 'View public profile',
  },

  home: {
    explore: 'Explore Nepal',
    places: 'Discover stops along the way.',
    events: 'Find upcoming rides and meetups.',
    guides: 'Read practical advice for your trip.',
    contact: 'Contact',
    eyebrow: 'My Ride Nepal',
    title: 'Plan better. Ride prepared.',
    intro: 'Explore routes, check recent road reports and plan your next ride across Nepal.',
    statusHeading: 'Service status',
  },

  status: {
    checking: 'Checking the service…',
    unavailable: 'Service unavailable.',
    unavailableDetail: 'The API or its database is not answering.',
    available: 'Service available.',
    availableDetail: 'The API and its database answered just now.',
    checkingAgain: 'Checking…',
  },

  notFound: {
    title: 'Page not found',
    body: 'This address does not match any page.',
    back: 'Go to the home page',
  },

  signUp: {
    closed: 'Registration is currently closed.',
    title: 'Create an account',
    intro: 'We send a link to confirm your email address, so use an address you can open now.',
    name: 'Your name',
    nameHint: 'Shown to other riders. 2 to 60 characters.',
    email: 'Email address',
    emailHint: 'Never shown to other riders.',
    password: 'Choose a password',
    passwordHint: '12 to 128 characters. A passphrase of several words works well.',
    submit: 'Create account',
    submitting: 'Creating your account…',
    haveAccount: 'Already have an account?',
    signIn: 'Sign in',
    // The same answer whether or not the address already has an account (D2): both get an email.
    sentTitle: 'Check your email',
    sent: (email: string) => `We sent a message to ${email}. Open the link in it to continue.`,
    sentNote:
      'If nothing arrives within a few minutes, check your spam folder. The link expires, so use it soon.',
    signedInTitle: 'You are already signed in',
    signedIn: (name: string) => `You are signed in as ${name}. Sign out first to create another account.`,
    home: 'Go to the home page',
    // Local demonstration only (RIDER_EMAIL_VERIFICATION_MODE=local-demo): no email is sent.
    demoTitle: 'Account ready: sign in',
    demo: (email: string) =>
      `This is a local demonstration and email delivery is switched off, so no confirmation email was sent to ${email}. Sign in with your password to continue.`,
    demoNote:
      'Your email address stays unconfirmed. On the real site you would confirm it from the link we email you.',
  },

  signIn: {
    title: 'Sign in',
    email: 'Email address',
    password: 'Password',
    submit: 'Sign in',
    submitting: 'Signing in…',
    forgot: 'Forgot your password?',
    noAccount: 'New to My Ride Nepal?',
    signUp: 'Create an account',
    neededTitle: 'Sign in to continue',
    needed: 'That page is for signed-in riders. Sign in and you will be taken there.',
    signedInTitle: 'You are signed in',
    signedIn: (name: string) => `You are signed in as ${name}.`,
    home: 'Go to the home page',
    passwordRequired: 'Enter your password.',
  },

  verify: {
    title: 'Confirm your email address',
    working: 'Confirming your email address…',
    doneTitle: 'Email address confirmed',
    done: 'Thank you. You can now post and make changes.',
    doneSignIn: 'Sign in to continue.',
    home: 'Go to the home page',
    signIn: 'Sign in',
    noLinkTitle: 'Open the link from your email',
    noLink: 'Confirmation starts from the link in the email we sent you. Open it from your email.',
    invalidTitle: 'This link cannot be used',
    invalid:
      'The link has expired (links last 24 hours), has already been used, or a newer one was sent. Ask for a new link.',
    askSignedOut: 'Sign in to ask for a new link.',
    unsentTitle: 'The server could not be reached',
    unsent:
      'Your address was not confirmed. Check your connection, then open the link from your email again.',
  },

  forgot: {
    title: 'Reset your password',
    intro: 'Enter the email address of your account. We send a link to choose a new password.',
    email: 'Email address',
    submit: 'Send the link',
    submitting: 'Sending…',
    // The same answer for every address (J4): it never says whether an account exists.
    sentTitle: 'Check your email',
    sent: 'If an account uses this address, a link to choose a new password is on its way. It works once, within 30 minutes.',
    back: 'Back to sign-in',
  },

  reset: {
    title: 'Choose a new password',
    intro: 'Every device signed in to your account will be signed out, this one included.',
    password: 'New password',
    passwordHint: '12 to 128 characters. A passphrase of several words works well.',
    submit: 'Save the new password',
    submitting: 'Saving…',
    doneTitle: 'Password changed',
    done: 'Sign in with your new password. Every device that was signed in has been signed out.',
    signIn: 'Go to sign-in',
    noLinkTitle: 'Open your reset link',
    noLink: 'Open the link from the password reset email, or ask for a new one.',
    invalidTitle: 'This reset link cannot be used',
    invalid:
      'The link has expired (links last 30 minutes), has already been used, or a newer one was sent. Ask for a new one.',
    again: 'Ask for a new link',
  },

  // S1.4-P6, J3. The language setting is not offered until a Nepali catalogue exists (plan decision 3).
  profile: {
    title: 'Your account',
    intro: 'Your profile is what other riders see. Your email address is never shown to them.',
    heading: 'Profile',
    confirmFirst: 'Confirm your email address before editing your profile.',
    loading: 'Loading your profile…',
    email: 'Email address',
    emailNote: 'Only you can see this.',
    name: 'Display name',
    nameHint: 'Shown to other riders. 2 to 60 characters.',
    username: 'Username (optional)',
    usernameHint: '3 to 30 lower-case letters, numbers or _. Leave empty for none.',
    usernameFormat: 'Use 3 to 30 lower-case letters, numbers or _.',
    homeCity: 'Home city (optional)',
    homeCityHint: 'Up to 80 characters.',
    homeCityLength: 'Use 80 characters or fewer.',
    bio: 'About you (optional)',
    bioHint: 'Up to 500 characters.',
    bioLength: 'Use 500 characters or fewer.',
    submit: 'Save profile',
    submitting: 'Saving…',
    saved: 'Profile saved.',
  },

  // S1.4-P7: change the password while signed in. Every other device is signed out; this one stays.
  password: {
    heading: 'Password',
    intro: 'Changing your password signs you out on every other device. You stay signed in here.',
    current: 'Current password',
    currentRequired: 'Enter your current password.',
    next: 'New password',
    nextHint: '12 to 128 characters. A passphrase of several words works well.',
    nextRequired: 'Choose a new password.',
    same: 'Choose a password different from the current one.',
    submit: 'Change password',
    submitting: 'Changing…',
    done: 'Password changed. Every other device has been signed out; you are still signed in here.',
  },

  // S1.4-P8: the devices where this rider is signed in. This device signs out with the header's Sign out.
  devices: {
    heading: 'Devices',
    intro:
      'Where your account is signed in now. Sign out a device you do not recognise, then change your password.',
    loading: 'Loading your devices…',
    listLabel: 'Signed-in devices',
    thisDevice: 'This device',
    thisDeviceNote: 'To sign out here, use Sign out at the top of the page.',
    unknown: 'Unknown browser',
    on: (browser: string, os: string) => `${browser} on ${os}`,
    signedIn: (when: string) => `Signed in ${when}`,
    lastActive: (when: string) => `Last active ${when}`,
    signOut: 'Sign out',
    signOutNamed: (device: string) => `Sign out ${device}`,
    signOutOthers: 'Sign out every other device',
    onlyThis: 'You are not signed in anywhere else.',
    confirmOneTitle: 'Sign out this device?',
    confirmOne: (device: string) =>
      `${device} will be signed out. Whoever uses it must sign in again with your password.`,
    confirmOthersTitle: 'Sign out every other device?',
    confirmOthers: (n: number) =>
      `${n === 1 ? '1 other device' : `${n} other devices`} will be signed out. You stay signed in here.`,
    confirm: 'Sign out',
    signingOut: 'Signing out…',
    cancel: 'Cancel',
    doneOne: 'That device has been signed out.',
    goneOne: 'That device was already signed out.',
    doneOthers: 'Every other device has been signed out.',
  },

  // S1.4-P9: the last 20 sign-in attempts on this account, newest first (MB §6).
  activity: {
    heading: 'Sign-in activity',
    intro:
      'The last 20 attempts to sign in to your account. If you see one you do not recognise, change your password and sign out every other device.',
    loading: 'Loading your sign-in activity…',
    listLabel: 'Recent sign-in attempts',
    empty: 'No sign-in attempts recorded yet.',
    outcomes: {
      success: 'Signed in',
      bad_credentials: 'Wrong password',
      account_inactive: 'Refused: the account was not active',
    } as Record<string, string>,
    other: 'Sign-in attempt',
    from: (device: string) => `From ${device}`,
  },

  unconfirmed: {
    label: 'Email confirmation',
    title: 'Confirm your email address',
    body: (email: string) =>
      `Until you do, you can read but not post or change anything. We sent a link to ${email}.`,
    resend: 'Send a new link',
    resending: 'Sending…',
    resent: (email: string) => `A new link is on its way to ${email}. Earlier links no longer work.`,
    demoTitle: 'Local demonstration',
    demoBody:
      'Email delivery is switched off here, so confirming your email address is not required on this machine. Your address remains unconfirmed.',
  },

  form: {
    summary: 'Please correct the following:',
    nameRequired: 'Enter your name.',
    nameLength: 'Use 2 to 60 characters.',
    emailRequired: 'Enter your email address.',
    email: 'Enter a valid email address.',
    passwordRequired: 'Choose a password.',
    passwordLength: 'Use 12 to 128 characters.',
  },

  errors: {
    network_error: 'Could not reach the server. Check your connection and try again.',
    rate_limited: 'Too many attempts. Please wait a few minutes and try again.',
    invalid_credentials: 'The email or password is not correct.',
    account_deactivated: 'This account has been deactivated and cannot be used.',
    invalid_token:
      'This link cannot be used: it has expired, was already used, or a newer one was sent. Ask for a new one.',
    email_unconfirmed: 'Confirm your email address first. Use the link we sent, or ask for a new one.',
    account_suspended: 'This account is suspended and cannot make changes.',
    unauthenticated: 'You are signed out. Sign in again to continue.',
    csrf_failed: 'Your session token is out of date. Reload the page and try again.',
    validation_failed: 'Some fields need attention.',
    conflict: 'Some fields need attention.',
    invalid_journey:
      'Choose up to 40 segments, including the original. Remove any segments that are no longer published.',
    generic: 'Something went wrong. Please try again.',
  } as Record<string, string>,
} as const;

export const t = en;

/** A message for an API failure, chosen by its stable error code; never echoes what was sent. */
export function errorText(err: unknown): string {
  if (err instanceof ApiError) return en.errors[err.code] ?? en.errors.generic!;
  return en.errors.generic!;
}
