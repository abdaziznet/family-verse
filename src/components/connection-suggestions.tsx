'use client';

import { useEffect, useState, useMemo } from 'react';
import { FamilyMember } from '@/lib/types';
import { suggestFamilyConnections } from '@/ai/flows/suggest-family-connections';
import { Loader2, Wand2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface ConnectionSuggestionsProps {
  familyMembers: FamilyMember[];
  currentUser: FamilyMember;
}

function buildChartString(members: FamilyMember[], parentId: string | null, prefix = ''): string {
  const children = members.filter(member => member.parentId === parentId);
  let chartString = '';
  children.forEach((child, index) => {
    const isLast = index === children.length - 1;
    chartString += `${prefix}${isLast ? '└──' : '├──'} ${child.name} (${child.role})\n`;
    chartString += buildChartString(members, child.id, `${prefix}${isLast ? '    ' : '│   '}`);
  });
  return chartString;
}

export function ConnectionSuggestions({ familyMembers, currentUser }: ConnectionSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const familyChartString = useMemo(() => {
    const root = familyMembers.find(m => m.role === 'Grandfather');
    if (!root) return 'Family tree data is incomplete.';
    return `${root.name} (${root.role})\n` + buildChartString(familyMembers, root.id);
  }, [familyMembers]);

  useEffect(() => {
    const getSuggestions = async () => {
      setLoading(true);
      setError(null);
      try {
        const input = {
          userRole: currentUser.role,
          familyChart: familyChartString,
          familyMembers: familyMembers.map(({ id, name, email, role, parentId }) => ({ id, name, email, role, parentId })),
        };
        const result = await suggestFamilyConnections(input);
        setSuggestions(result.suggestions);
      } catch (e) {
        console.error('Failed to get AI suggestions:', e);
        setError('Could not generate suggestions at this time.');
      } finally {
        setLoading(false);
      }
    };

    getSuggestions();
  }, [familyMembers, currentUser, familyChartString]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        <p>Generating ideas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      {suggestions.length > 0 ? (
        <ul className="space-y-3 list-none">
          {suggestions.map((suggestion, index) => (
            <li key={index} className="flex items-start gap-3">
              <Wand2 className="h-5 w-5 text-primary flex-shrink-0 mt-1" />
              <p className="text-sm">{suggestion}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground text-center">No suggestions available right now.</p>
      )}
    </div>
  );
}
