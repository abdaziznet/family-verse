import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from './config';
import { addFamilyMember } from './firestore';
import type { Role } from '../types';

export const signUpWithEmail = async (
  email: string,
  password: string,
  name: string,
  role: Role,
  parentId: string | null
) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const { user } = userCredential;

  const newMember = {
    id: user.uid,
    name,
    email,
    role,
    parentId,
  };

  await addFamilyMember(newMember);
  return user;
};

export const signInWithEmail = async (email: string, password: string) => {
  return signInWithEmailAndPassword(auth, email, password);
};

export const signOutUser = async () => {
  return signOut(auth);
};
