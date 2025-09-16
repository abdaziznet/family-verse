export type Role = 'Grandfather' | 'Father' | 'Child' | 'Grandchild' | 'Great-grandchild';

export const roles: Role[] = ['Grandfather', 'Father', 'Child', 'Grandchild', 'Great-grandchild'];

export interface FamilyMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  parentId: string | null;
}
