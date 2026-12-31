import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';

const firebaseConfig = {
  apiKey: 'AIzaSyBXD3yyuKWNsn4bAZaLBrXucl_9Z-eauF0',
  authDomain: 'shatkonalife-saas.firebaseapp.com',
  projectId: 'shatkonalife-saas',
  storageBucket: 'shatkonalife-saas.firebasestorage.app',
  messagingSenderId: '491921572098',
  appId: '1:491921572098:web:2d3db9b80a48cb89e6421b',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app, 'asia-south1'); // match your deployed region
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
