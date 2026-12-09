import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isUserAdmin } from '../constants/adminData';
import { authApi } from '../services/api';

const STORAGE_KEY = '@vcsg_auth_user';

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
    batch: '2014',
    passingYear: '2018',
    college: 'College of Horticulture, Bharsar',
    degree: 'Forestry',
    phone: '(+65)81948141',
    idNumber: '14082',
    isLifeMember: true,
    membershipId: 'VCSG-LIFE-14082',
    avatar: null,
  },
  'alumni@gmail.com': {
    name: 'Shivang',
    role: 'Alumni Member',
    batch: '2014',
    passingYear: '2018',
    college: 'College of Horticulture, Bharsar',
    degree: 'Forestry',
    phone: '(+65)81948141',
    idNumber: '14082',
    isLifeMember: true,
    membershipId: 'VCSG-LIFE-14082',
    avatar: null,
  },
};

const AuthContext = createContext({
  isLoggedIn: false,
  isLoading: true,
  user: null,
  login: () => {},
  logout: () => {},
  updateUser: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore authenticated session from AsyncStorage on app launch
  useEffect(() => {
    let isMounted = true;
    const restoreSession = async () => {
      try {
        const storedJson = await AsyncStorage.getItem(STORAGE_KEY);
        if (storedJson && isMounted) {
          const parsedUser = JSON.parse(storedJson);
          if (parsedUser && typeof parsedUser === 'object') {
            if (parsedUser.email?.toLowerCase().includes('shivang')) {
              parsedUser.avatar = null;
            }
            const adminStatus = isUserAdmin(parsedUser);
            setUser({ ...parsedUser, isAdmin: adminStatus });
          }
        }

        // Background profile sync with /auth/me
        authApi.me().then((res) => {
          if (isMounted && res && res.success && res.data) {
            const serverUser = res.data.user || res.data;
            if (serverUser && serverUser.name) {
              const liveAvatar = (typeof serverUser.avatar === 'string' && serverUser.avatar.startsWith('http'))
                ? serverUser.avatar
                : (typeof serverUser.image === 'string' && serverUser.image.startsWith('http'))
                ? serverUser.image
                : null;
              setUser((prev) => {
                if (!prev) return prev;
                const updated = {
                  ...prev,
                  name: serverUser.name || prev.name,
                  email: serverUser.email || prev.email,
                  avatar: (serverUser.email?.toLowerCase().includes('shivang') || prev.email?.toLowerCase().includes('shivang')) ? null : (liveAvatar || prev.avatar),
                  batch: serverUser.batch || (serverUser.alumni?.batch?.name) || prev.batch,
                  college: serverUser.college || (serverUser.alumni?.college?.name) || prev.college,
                  role: serverUser.role_name || serverUser.role || prev.role,
                  isAdmin: isUserAdmin({ ...prev, ...serverUser, role: serverUser.role_name || serverUser.role || prev.role }),
                };
                AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(() => {});
                return updated;
              });
            }
          }
        }).catch(() => {});
      } catch (err) {
        console.warn('Failed to restore authentication session from AsyncStorage:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = (userData) => {
    let emailStr = '';
    if (typeof userData === 'string') {
      emailStr = userData;
    } else if (userData && typeof userData === 'object') {
      if (typeof userData.email === 'string') {
        emailStr = userData.email;
      }
    }
    const rawEmail = emailStr.trim().toLowerCase();
    const matched = KNOWN_ACCOUNTS[rawEmail];

    // Explicit role discrimination: Admins get console management suite, Alumni get community portal
    const isExplicitAdmin = isUserAdmin({
      ...(typeof userData === 'object' ? userData : {}),
      email: rawEmail,
      role: matched?.role || userData?.role,
      role_name: userData?.role_name,
    });

    const resolvedAvatar = (typeof userData?.avatar === 'string' && userData.avatar.startsWith('http'))
      ? userData.avatar
      : (typeof userData?.image === 'string' && userData.image.startsWith('http'))
      ? userData.image
      : (typeof matched?.avatar === 'string' && matched.avatar.startsWith('http'))
      ? matched.avatar
      : null;

    let u;
    if (matched) {
      u = {
        name: userData?.name || matched.name,
        email: rawEmail,
        role: userData?.role || matched.role,
        isAdmin: isExplicitAdmin,
        batch: userData?.batch || (userData?.alumni?.batch?.name) || matched.batch,
        passingYear: userData?.passingYear || (userData?.alumni?.passing_year?.name) || matched?.passingYear || '2018',
        college: userData?.college || (userData?.alumni?.college?.name) || matched.college,
        degree: userData?.degree || (userData?.alumni?.course?.name) || matched.degree,
        phone: userData?.phone || userData?.mobile || matched.phone,
        idNumber: userData?.idNumber || userData?.alumni?.id_number || matched.idNumber,
        isLifeMember: matched.isLifeMember !== undefined ? matched.isLifeMember : true,
        membershipId: matched.membershipId || (isExplicitAdmin ? 'VCSG-ADMIN-001' : 'VCSG-LIFE-0482'),
        avatar: resolvedAvatar,
      };
    } else {
      const derivedName = userData?.email
        ? userData.email.split('@')[0].toUpperCase()
        : 'Alumni Member';
      u = {
        name: userData?.name || derivedName,
        email: userData?.email || 'alumniuuhf@gmail.com',
        role: isExplicitAdmin ? 'Administrator' : (userData?.role || 'Alumni Member'),
        isAdmin: isExplicitAdmin,
        batch: userData?.batch || (userData?.alumni?.batch?.name) || (isExplicitAdmin ? 'Staff' : '2015'),
        college: userData?.college || (userData?.alumni?.college?.name) || 'VCSG UUHF Bharsar Campus',
        degree: userData?.degree || (userData?.alumni?.course?.name) || (isExplicitAdmin ? 'Administration Directorate' : 'M.Sc. Silviculture & Agroforestry'),
        phone: userData?.phone || userData?.mobile || '+91 9876543210',
        idNumber: userData?.idNumber || userData?.alumni?.id_number || (isExplicitAdmin ? 'ADMIN-001' : 'UUHF-2015-092'),
        isLifeMember: true,
        membershipId: isExplicitAdmin ? 'VCSG-ADMIN-001' : 'VCSG-LIFE-0482',
        avatar: resolvedAvatar,
      };
    }

    setUser(u);
    // Persist session to AsyncStorage
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(u)).catch((err) => {
      console.warn('Failed to persist user session to AsyncStorage:', err);
    });

    return u;
  };

  const logout = () => {
    setUser(null);
    AsyncStorage.removeItem(STORAGE_KEY).catch((err) => {
      console.warn('Failed to clear user session from AsyncStorage:', err);
    });
  };

  const updateUser = (updatedFields) => {
    setUser((prev) => {
      if (!prev) return null;
      const next = { ...prev, ...updatedFields };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch((err) => {
        console.warn('Failed to persist updated user session:', err);
      });
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn: !!user,
        isLoading,
        user,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
