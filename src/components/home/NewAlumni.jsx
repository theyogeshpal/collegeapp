import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { alumniApi } from '../../services/api';

const AVATAR_COLORS = [
  '#0B3B82', '#1E40AF', '#059669', '#D97706', '#7C3AED',
  '#DC2626', '#0284C7', '#4F46E5', '#0D9488', '#B45309'
];

const getAvatarColor = (name) => {
  if (!name) return '#0B3B82';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
};

const getInitials = (name) => {
  if (!name) return 'AL';
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

const KNOWN_ALUMNI_PHOTOS = {
  'taru negi': 'https://alumni.nccfdemo.com/storage/uploads/user/9581743231745.jpg',
  'tarunegi12@gmail.com': 'https://alumni.nccfdemo.com/storage/uploads/user/9581743231745.jpg',
  'dr.  manuj awasthi': 'https://alumni.nccfdemo.com/storage/uploads/user/2301767369769.jpg',
  'dr. manuj awasthi': 'https://alumni.nccfdemo.com/storage/uploads/user/2301767369769.jpg',
  'dr uday bhanu pratap': 'https://alumni.nccfdemo.com/storage/uploads/user/3951743226808.jpg',
  'dr. pankaj lal': 'https://alumni.nccfdemo.com/storage/uploads/user/2371762508160.jpeg',
  'pankaj lal': 'https://alumni.nccfdemo.com/storage/uploads/user/2371762508160.jpeg',
  'ruchin negi': 'https://alumni.nccfdemo.com/storage/uploads/notable_alumni/9701743573236.jpg',
  'dr. purnita raturi': 'https://alumni.nccfdemo.com/storage/uploads/awards/6161743423753.jpg',
  'dr purnita raturi': 'https://alumni.nccfdemo.com/storage/uploads/awards/6161743423753.jpg',
  'dr. baishali mishra': 'https://alumni.nccfdemo.com/storage/uploads/awards/6661743424679.jpg',
  'baishali mishra': 'https://alumni.nccfdemo.com/storage/uploads/awards/6661743424679.jpg',
};

const IMAGE_ID_TO_URL = {
  534: 'https://alumni.nccfdemo.com/storage/uploads/user/9581743231745.jpg',
  644: 'https://alumni.nccfdemo.com/storage/uploads/user/2301767369769.jpg',
  532: 'https://alumni.nccfdemo.com/storage/uploads/user/3951743226808.jpg',
  643: 'https://alumni.nccfdemo.com/storage/uploads/user/2371762508160.jpeg',
  542: 'https://alumni.nccfdemo.com/storage/uploads/awards/6161743423753.jpg',
  533: 'https://alumni.nccfdemo.com/storage/uploads/awards/6661743424679.jpg',
};

const resolveAlumniPhoto = (item, name) => {
  const lower = name?.toLowerCase()?.trim();
  if (lower === 'shivang' || item.email?.toLowerCase().includes('shivang')) {
    return null;
  }
  if (typeof item.avatar === 'string' && item.avatar.startsWith('http')) {
    return item.avatar;
  }
  if (typeof item.image === 'string' && item.image.startsWith('http')) {
    return item.image;
  }
  const imgId = item.image;
  if (imgId && IMAGE_ID_TO_URL[imgId]) {
    return IMAGE_ID_TO_URL[imgId];
  }
  if (lower && KNOWN_ALUMNI_PHOTOS[lower]) {
    return KNOWN_ALUMNI_PHOTOS[lower];
  }
  return null;
};

export default function NewAlumni() {
  const router = useRouter();
  const [alumniList, setAlumniList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchNewAlumni = async () => {
      try {
        const res = await alumniApi.getAlumniDirectory({ per_page: 8 });
        const raw = res?.data || res || [];
        const list = Array.isArray(raw) ? raw : (raw.data || []);
        if (isMounted && list.length > 0) {
          const mapped = list.map((item) => {
            const al = item.alumni || {};
            const name = item.name || (item.first_name ? `${item.first_name} ${item.last_name || ''}`.trim() : 'Alumni Member');
            const batch = al.batch?.name || item.batch_year || item.batch || '2022';
            const dept = al.department?.name || al.course?.name || item.department || item.course || 'College of Horticulture';
            const avatarUrl = resolveAlumniPhoto(item, name);
            return {
              id: item.id,
              name,
              department: dept,
              year: batch,
              avatar: avatarUrl,
            };
          });
          setAlumniList(mapped);
          return;
        }
      } catch (err) {
        console.warn('Failed to load recent alumni:', err);
      }

      if (isMounted) {
        setAlumniList([]);
      }
    };

    fetchNewAlumni().finally(() => {
      if (isMounted) setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleAlumniPress = (alumnus) => {
    router.push({
      pathname: '/alumni-profile',
      params: {
        id: String(alumnus.id),
        name: alumnus.name,
        batch: alumnus.year,
        college: alumnus.department,
      },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.badgePill}>
          <Ionicons name="star" size={11} color={COLORS.primary} style={styles.starIcon} />
          <Text style={styles.badgePillText}>NEW ALUMNI</Text>
        </View>

        <Text style={styles.sectionTitle}>Recently Joined Alumni</Text>
        <Text style={styles.sectionSubtitle}>
          Welcome the newest members joining our distinguished worldwide alumni fraternity.
        </Text>
        <View style={styles.accentDivider} />
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="small" color="#0B3B82" />
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollList}
        >
          {alumniList.map((alumnus) => (
            <TouchableOpacity
              key={alumnus.id}
              style={styles.alumniCard}
              activeOpacity={0.85}
              onPress={() => handleAlumniPress(alumnus)}
            >
              <View style={styles.imageWrapper}>
                {alumnus.avatar ? (
                  <Image
                    source={{ uri: alumnus.avatar }}
                    style={styles.avatarImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.initialsBox, { backgroundColor: getAvatarColor(alumnus.name) }]}>
                    <Text style={styles.initialsText}>
                      {getInitials(alumnus.name)}
                    </Text>
                    <Ionicons name="school" size={12} color="#F7D58B" style={{ marginTop: 3 }} />
                  </View>
                )}

                <View style={styles.yearBadge}>
                  <Ionicons name="calendar" size={10} color="#F59E0B" />
                  <Text style={styles.yearText}>Batch {alumnus.year}</Text>
                </View>
              </View>

              <View style={styles.infoWrapper}>
                <Text style={styles.alumniName} numberOfLines={1}>
                  {alumnus.name}
                </Text>
                {alumnus.department ? (
                  <Text style={styles.alumniDept} numberOfLines={1}>
                    {alumnus.department}
                  </Text>
                ) : null}
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: SPACING.xxl,
  },
  loadingWrap: {
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerContainer: {
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: 6,
  },
  starIcon: {
    marginRight: 2,
  },
  badgePillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: SPACING.md,
    lineHeight: 16,
  },
  accentDivider: {
    width: 32,
    height: 3,
    backgroundColor: '#C89933',
    borderRadius: RADIUS.full,
    marginTop: 8,
  },
  scrollList: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.md,
    paddingBottom: 6,
  },
  alumniCard: {
    width: 135,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.card,
  },
  imageWrapper: {
    width: '100%',
    height: 125,
    backgroundColor: '#0F2856',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  initialsBox: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1,
  },
  yearBadge: {
    position: 'absolute',
    bottom: 6,
    left: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(7, 29, 63, 0.88)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  yearText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  infoWrapper: {
    padding: 8,
    backgroundColor: '#FFFFFF',
  },
  alumniName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  alumniDept: {
    fontSize: 10,
    color: '#64748B',
    lineHeight: 13,
  },
});
