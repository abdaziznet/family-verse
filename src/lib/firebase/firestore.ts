import { collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { db } from './config';
import type { FamilyMember } from '../types';

const FAMILY_COLLECTION = 'familyMembers';

export const addFamilyMember = async (member: FamilyMember) => {
  await setDoc(doc(db, FAMILY_COLLECTION, member.id), member);
};

export const getFamilyMember = async (id: string): Promise<FamilyMember | null> => {
  const docRef = doc(db, FAMILY_COLLECTION, id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as FamilyMember;
  }
  return null;
};

export const getAllFamilyMembers = async (): Promise<FamilyMember[]> => {
  const querySnapshot = await getDocs(collection(db, FAMILY_COLLECTION));
  return querySnapshot.docs.map(doc => doc.data() as FamilyMember);
};
