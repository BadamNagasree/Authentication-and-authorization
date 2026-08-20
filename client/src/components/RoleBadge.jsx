import React from 'react';
import { User, ShieldAlert, Crown } from 'lucide-react';

const RoleBadge = ({ role }) => {
  const normalizedRole = (role || 'user').toLowerCase();

  switch (normalizedRole) {
    case 'admin':
      return (
        <span className="badge-role badge-admin">
          <Crown size={12} /> Admin
        </span>
      );
    case 'manager':
      return (
        <span className="badge-role badge-manager">
          <ShieldAlert size={12} /> Manager
        </span>
      );
    case 'user':
    default:
      return (
        <span className="badge-role badge-user">
          <User size={12} /> Employee
        </span>
      );
  }
};

export default RoleBadge;
