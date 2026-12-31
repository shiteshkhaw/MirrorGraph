import "server-only";

export type Role = "owner" | "admin" | "member";

export interface PermissionMap {
  "entries:write": boolean;
  "entries:delete": boolean;
  "entries:create": boolean;
  "profile:read": boolean;
  "profile:update": boolean;
  "circle:join": boolean;
  "circle:read": boolean;
  "account:delete": boolean;
  "account:export": boolean;
  "admin:manage_members": boolean;
}

const PERMISSIONS: Record<Role, PermissionMap> = {
  owner: {
    "entries:write": true,
    "entries:delete": true,
    "entries:create": true,
    "profile:read": true,
    "profile:update": true,
    "circle:join": true,
    "circle:read": true,
    "account:delete": true,
    "account:export": true,
    "admin:manage_members": true,
  },
  admin: {
    "entries:write": true,
    "entries:delete": true,
    "entries:create": true,
    "profile:read": true,
    "profile:update": true,
    "circle:join": true,
    "circle:read": true,
    "account:delete": true,
    "account:export": true,
    "admin:manage_members": false,
  },
  member: {
    "entries:write": true,
    "entries:delete": false,
    "entries:create": true,
    "profile:read": true,
    "profile:update": true,
    "circle:join": true,
    "circle:read": true,
    "account:delete": true,
    "account:export": true,
    "admin:manage_members": false,
  },
};

const DEFAULT_ROLE: Role = "member";

export function resolveRole(value: unknown): Role {
  if (value === "owner" || value === "admin" || value === "member") {
    return value;
  }
  return DEFAULT_ROLE;
}

export function hasPermission(role: Role, permission: keyof PermissionMap): boolean {
  const perms = PERMISSIONS[role] ?? PERMISSIONS[DEFAULT_ROLE];
  return perms[permission] === true;
}

export function canAccess(roles: readonly Role[], permission: keyof PermissionMap): boolean {
  return roles.some((role) => hasPermission(role, permission));
}