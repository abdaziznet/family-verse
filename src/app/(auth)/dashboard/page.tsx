'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FamilyMember } from '@/lib/types';
import { getAllFamilyMembers } from '@/lib/firebase/firestore';
import { Button } from '@/components/ui/button';
import { signOutUser } from '@/lib/firebase/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, LogOut, Users, User, HeartHandshake } from 'lucide-react';
import { FamilyChart } from '@/components/family-chart';
import { ConnectionSuggestions } from '@/components/connection-suggestions';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

function buildTree(members: FamilyMember[], parentId: string | null): FamilyMember[] {
    return members
      .filter(member => member.parentId === parentId)
      .map(member => ({ ...member, children: buildTree(members, member.id) }));
}

function flattenTree(nodes: any[]): FamilyMember[] {
  let flat: FamilyMember[] = [];
  for (const node of nodes) {
    const { children, ...rest } = node;
    flat.push(rest);
    if (children) {
      flat = flat.concat(flattenTree(children));
    }
  }
  return flat;
}


export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      setLoading(true);
      getAllFamilyMembers()
        .then(members => {
          setFamilyMembers(members);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [user]);

  const handleSignOut = async () => {
    await signOutUser();
    router.push('/login');
  };

  if (authLoading || loading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    );
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }
  
  const rootForUser = user.role === 'Grandfather' 
    ? familyMembers.find(m => m.role === 'Grandfather') || user
    : user;
    
  const userTree = [{ ...rootForUser, children: buildTree(familyMembers, rootForUser.id) }];
  const descendants = flattenTree(userTree[0].children || []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/80 p-4 backdrop-blur-sm">
        <h1 className="text-2xl font-bold text-primary">FamilyVerse Dashboard</h1>
        <Button variant="ghost" size="icon" onClick={handleSignOut}>
          <LogOut className="h-5 w-5" />
        </Button>
      </header>

      <main className="p-4 md:p-8 grid gap-8">
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-primary">
              <AvatarImage src={`https://picsum.photos/seed/${user.id}/200/200`} alt={user.name} data-ai-hint="person portrait" />
              <AvatarFallback className="text-2xl bg-accent">{getInitials(user.name)}</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-3xl">{user.name}</CardTitle>
              <CardDescription className="text-lg">Role: {user.role}</CardDescription>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="shadow-lg h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Users /> Family Chart</CardTitle>
                <CardDescription>Your family structure from your perspective.</CardDescription>
              </CardHeader>
              <CardContent>
                <FamilyChart members={familyMembers} currentUser={user} />
              </CardContent>
            </Card>
          </div>
          <div>
            <Card className="shadow-lg h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><HeartHandshake /> Connection Suggestions</CardTitle>
                <CardDescription>AI-powered ideas to strengthen family bonds.</CardDescription>
              </CardHeader>
              <CardContent>
                <ConnectionSuggestions familyMembers={familyMembers} currentUser={user} />
              </CardContent>
            </Card>
          </div>
        </div>
        
        {descendants.length > 0 && (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><User /> Your Descendants</CardTitle>
              <CardDescription>Family members in your lineage.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Email</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {descendants.map(member => (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell>{member.role}</TableCell>
                      <TableCell>{member.email}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
