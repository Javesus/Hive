export interface OrgNode {
  id: string;
  name: string;
  parentIds?: string[]; // immediate parents
  childIds?: string[];  // immediate children
  contact?: string; // single string contact field (email or phone)
  isManager?: boolean;
  isActive?: boolean;
}
