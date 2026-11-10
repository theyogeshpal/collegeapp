import React, { createContext, useContext, useState } from 'react';

const KNOWN_ACCOUNTS = {
  'bhattshwetafri@gmail.com': {
    name: 'SHWETA',
    role: 'Alumni Member',
    batch: '2018',
    college: 'College of Forestry, Ranichauri',
    degree: 'B.Sc. Forestry',
    phone: '9458327192',
    idNumber: '15058',
    isLifeMember: true,
    membershipId: 'VCSG-LIFE-15058',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  },
  'vm6715115@gmail.com': {
    name: 'Vishal Kumar',
    role: 'Alumni Member',
    batch: '2014',
    college: 'College of Forestry, Ranichauri',
    degree: 'B.Sc. Horticulture',
    phone: '9511081531',
    idNumber: '123456',
    isLifeMember: true,
    membershipId: 'VCSG-LIFE-123456',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
  },
  'tarunegi12@gmail.com': {
    name: 'TARU NEGI',
    role: 'Assistant Professor',
    batch: '2012',
    college: 'College of Horticulture, Bharsar',
    degree: 'Ph.D. Post Harvest Management',
    phone: '+918894601523',
    idNumber: '12012',
    isLifeMember: true,
    membershipId: 'VCSG-LIFE-12012',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
  },
  'admin@gmail.com': {
    name: 'Administrator Alumni',
    role: 'Administrator',
    batch: 'Staff',
    college: 'VCSG UUHF Bharsar Campus',
    degree: 'Admin Directorate',
    phone: '8287205505',
    idNumber: 'ADMIN-001',
    isLifeMember: true,
    membershipId: 'VCSG-ADMIN-001',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
  },
  'superadmin@gmail.com': {
    name: 'Super Admin',
    role: 'Super Administrator',
    batch: 'Staff',
    college: 'VCSG UUHF Bharsar Campus',
    degree: 'Central Portal Governance',
    phone: '+0000123456',
    idNumber: 'ROOT-001',
    isLifeMember: true,
    membershipId: 'VCSG-ROOT-001',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
  },
  'shivang.niam18@gmail.com': {
    name: 'Shivang',
    role: 'Alumni Member',
    batch: '2018',
    college: 'College of Horticulture, Bharsar',
    degree: 'B.Sc. Horticulture',
    phone: '(+65)81948141',
    idNumber: '18024',
    isLifeMember: true,
    membershipId: 'VCSG-LIFE-18024',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
  },
};

const AuthContext = createContext({
  isLoggedIn: false,
  user: null,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const login = (userData) => {
    const rawEmail = (userData?.email || '').trim().toLowerCase();
    const matched = KNOWN_ACCOUNTS[rawEmail];

    const isExplicitAdmin =
      rawEmail.includes('admin') ||
      matched?.role === 'Administrator' ||
      matched?.role === 'Super Administrator';

    if (matched) {
      const u = {
        name: matched.name,
        email: rawEmail,
        role: matched.role,
        isAdmin: isExplicitAdmin,
        batch: matched.batch,
        college: matched.college,
        degree: matched.degree,
        phone: matched.phone,
        idNumber: matched.idNumber,
        isLifeMember: matched.isLifeMember,
        membershipId: matched.membershipId,
        avatar: matched.avatar,
      };
      setUser(u);
      return u;
    } else {
      // General dynamic user fallback
      const derivedName = userData?.email
        ? userData.email.split('@')[0].toUpperCase()
        : 'Alumni Member';
      const u = {
        name: userData?.name || derivedName,
        email: userData?.email || 'alumniuuhf@gmail.com',
        role: isExplicitAdmin ? 'Administrator' : 'Alumni Member',
        isAdmin: isExplicitAdmin,
        batch: userData?.batch || (isExplicitAdmin ? 'Staff' : '2015'),
        college: userData?.college || 'VCSG UUHF Bharsar Campus',
        degree: userData?.degree || (isExplicitAdmin ? 'Administration Directorate' : 'M.Sc. Silviculture & Agroforestry'),
        phone: userData?.phone || '+91 9876543210',
        idNumber: userData?.idNumber || (isExplicitAdmin ? 'ADMIN-001' : 'UUHF-2015-092'),
        isLifeMember: true,
        membershipId: isExplicitAdmin ? 'VCSG-ADMIN-001' : 'VCSG-LIFE-0482',
        avatar: isExplicitAdmin
          ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
          : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      };
      setUser(u);
      return u;
    }
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn: !!user,
        user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
