'use client';

import { FamilyMember } from "@/lib/types";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Card } from "./ui/card";

interface FamilyChartProps {
  members: FamilyMember[];
  currentUser: FamilyMember;
}

interface TreeNodeData extends FamilyMember {
  children: TreeNodeData[];
}

// Function to build the tree structure from a flat list
function buildTree(members: FamilyMember[], parentId: string | null): TreeNodeData[] {
  return members
    .filter(member => member.parentId === parentId)
    .map(member => ({
      ...member,
      children: buildTree(members, member.id),
    }));
}

const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
}


// Recursive component to render a single node in the tree
const TreeNode = ({ node }: { node: TreeNodeData }) => (
  <li>
    <Card className="inline-flex flex-col items-center p-3 m-1 shadow-md hover:shadow-xl transition-shadow duration-300">
      <Avatar className="w-16 h-16 mb-2 border-2 border-primary/50">
        <AvatarImage src={`https://picsum.photos/seed/${node.id}/200/200`} alt={node.name} data-ai-hint="person portrait" />
        <AvatarFallback className="bg-accent">{getInitials(node.name)}</AvatarFallback>
      </Avatar>
      <div className="text-center">
        <p className="font-bold text-sm">{node.name}</p>
        <p className="text-xs text-muted-foreground">{node.role}</p>
      </div>
    </Card>
    {node.children && node.children.length > 0 && (
      <ul>
        {node.children.map(child => <TreeNode key={child.id} node={child} />)}
      </ul>
    )}
  </li>
);

export function FamilyChart({ members, currentUser }: FamilyChartProps) {
  // Determine the root of the tree based on the current user's role
  const rootNode = currentUser.role === 'Grandfather'
    ? members.find(m => m.role === 'Grandfather')
    : currentUser;

  if (!rootNode) {
    return <p>Could not determine the root of the family tree.</p>;
  }

  // Build the hierarchical data structure
  const treeData: TreeNodeData = {
    ...rootNode,
    children: buildTree(members, rootNode.id),
  };

  return (
    <div className="tree text-center">
      <ul className="flex justify-center">
        <TreeNode node={treeData} />
      </ul>
    </div>
  );
}
