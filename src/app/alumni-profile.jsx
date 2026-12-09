import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Share,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { alumniApi } from '../services/api';
import ContactCardModal from '../components/common/ContactCardModal';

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

export default function AlumniProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const [alumni, setAlumni] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        if (params.id) {
          const res = await alumniApi.getAlumniDetail(params.id);
          const u = res?.data || res;
          if (u) {
            const al = u.alumni || {};
            setAlumni({
              id: u.id,
              userId: u.id,
              name: u.name || params.name || 'Alumni Member',
              nickName: al.nick_name || '-',
              email: u.email || params.email || '-',
              phone: u.mobile || params.mobile || '-',
              mobile: u.mobile || params.mobile || '-',
              batch: al.batch?.name || (u.batch_year ? `Batch ${u.batch_year}` : (params.batch || '-')),
              courseDegree: al.course?.name || u.course || params.course || '-',
              discipline: al.discipline?.name || u.discipline || '-',
              passingYear: al.passing_year?.name || (u.passing_year ? String(u.passing_year) : (params.passingYear || '-')),
              college: al.college?.name || u.college || params.college || 'VCSG UUHF',
              idNumber: al.id_number || '-',
              dateOfBirth: al.dob || u.dob || '-',
              gender: al.gender || u.gender || '-',
              city: al.city || u.city || '-',
              state: al.state || u.state || '-',
              country: al.country || 'India',
              pinCode: al.pincode || u.pincode || '-',
            });
            return;
          }
        }
        if (params.name) {
          setAlumni({
            id: params.id,
            userId: params.id,
            name: params.name,
            nickName: '-',
            email: params.email || '-',
            phone: params.mobile || '-',
            mobile: params.mobile || '-',
            batch: params.batch || '-',
            courseDegree: params.degree || params.course || '-',
            discipline: params.discipline || '-',
            passingYear: params.passingYear || '-',
            college: params.college || 'VCSG UUHF',
            idNumber: '-',
            dateOfBirth: '-',
            gender: '-',
            city: params.city || '-',
            state: params.state || '-',
            country: 'India',
            pinCode: '-',
          });
        }
      } catch (err) {
        console.warn('Failed to load alumni profile detail:', err);
        if (params.name) {
          setAlumni({
            id: params.id,
            userId: params.id,
            name: params.name,
            nickName: '-',
            email: params.email || '-',
            phone: params.mobile || '-',
            mobile: params.mobile || '-',
            batch: params.batch || '-',
            courseDegree: params.degree || params.course || '-',
            discipline: params.discipline || '-',
            passingYear: params.passingYear || '-',
            college: params.college || 'VCSG UUHF',
            idNumber: '-',
            dateOfBirth: '-',
            gender: '-',
            city: params.city || '-',
            state: params.state || '-',
            country: 'India',
            pinCode: '-',
          });
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [params.id]);

  // Contact Card Modal
  const [contactCard, setContactCard] = useState({
    visible: false,
    type: 'call',
    name: '',
    value: '',
  });

  const handleCall = () => {
    const phone = alumni?.phone || alumni?.mobile;
    if (phone && phone !== '-') {
      Linking.openURL(`tel:${phone}`).catch(() => {
        setContactCard({
          visible: true,
          type: 'call',
          name: alumni?.name || 'Alumni',
          value: phone,
        });
      });
    } else {
      Alert.alert('Phone Unavailable', 'No phone number registered.');
    }
  };

  const handleEmail = () => {
    const email = alumni?.email;
    if (email && email !== '-') {
      Linking.openURL(`mailto:${email}`).catch(() => {
        setContactCard({
          visible: true,
          type: 'mail',
          name: alumni?.name || 'Alumni',
          value: email,
        });
      });
    } else {
      Alert.alert('Email Unavailable', 'No email registered.');
    }
  };

  const handleShare = () => {
    if (!alumni) return;
    Share.share({
      message: `${alumni.name} | Batch ${alumni.batch} (${alumni.college || 'VCSG UUHF'})\nContact: ${alumni.email} | ${alumni.phone || alumni.mobile}`,
    });
  };

  const bioFields = alumni
    ? [
        { label: 'Full Name :', value: alumni.name || '-' },
        { label: 'Nick Name :', value: alumni.nickName || '-' },
        { label: 'Email :', value: alumni.email || '-', isLink: true, onPress: handleEmail },
        { label: 'Phone :', value: alumni.phone || alumni.mobile || '-', isLink: true, onPress: handleCall },
        { label: 'Batch :', value: alumni.batch || '-' },
        {
          label: 'Course / Degree :',
          value: alumni.courseDegree || alumni.course || 'Bachelors of Science (B.Sc.) / B.Sc. (Hons.)',
        },
        { label: 'Discipline :', value: alumni.discipline || 'Horticulture' },
        { label: 'Passing Year :', value: alumni.passingYear || '-' },
        { label: 'College Name :', value: alumni.college || '-' },
        { label: 'ID Number :', value: alumni.idNumber || '-' },
        { label: 'Date of Birth :', value: alumni.dateOfBirth || alumni.dob || '-' },
        { label: 'Gender :', value: alumni.gender || '-' },
        { label: 'City :', value: alumni.city || '-' },
        { label: 'State :', value: alumni.state || '-' },
        { label: 'Country :', value: alumni.country || '-' },
        { label: 'Pin Code :', value: alumni.pinCode || '-' },
      ]
    : [];

  return (
    <View style={styles.screen}>
      
      <View style={[styles.topBar, { paddingTop: Math.max(insets.top, 12) + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
          accessibilityLabel="Go Back"
        >
          <Ionicons name="arrow-back" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>Alumni Profile View</Text>
          <Text style={styles.topBarSub}>
            alumni/profile/{alumni?.userId || params.id || ''}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.shareHeaderBtn}
          onPress={handleShare}
          activeOpacity={0.7}
          accessibilityLabel="Share Profile"
        >
          <Ionicons name="share-social-outline" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 36 }]}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={{ paddingVertical: 60, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#0B3B82" />
            <Text style={{ marginTop: 12, color: '#64748B', fontSize: 14, fontWeight: '500' }}>
              Loading Alumni Profile...
            </Text>
          </View>
        ) : !alumni ? (
          <View style={{ paddingVertical: 60, alignItems: 'center', paddingHorizontal: 24 }}>
            <Ionicons name="person-circle-outline" size={60} color="#CBD5E1" />
            <Text style={{ marginTop: 12, color: '#0F172A', fontSize: 16, fontWeight: '700' }}>
              Alumni Record Not Found
            </Text>
            <Text style={{ marginTop: 6, color: '#64748B', fontSize: 13, textAlign: 'center' }}>
              The requested profile could not be loaded or is awaiting verification.
            </Text>
          </View>
        ) : (
          <>
            
            <View style={styles.identityCard}>
              
              <View style={styles.identityLeft}>
                {alumni.avatar && typeof alumni.avatar === 'string' && alumni.avatar.startsWith('http') ? (
                  <Image source={{ uri: alumni.avatar }} style={styles.avatarPlaceholder} />
                ) : (
                  <View style={[styles.avatarPlaceholder, { backgroundColor: getAvatarColor(alumni.name) }]}>
                    <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 20 }}>{getInitials(alumni.name)}</Text>
                  </View>
                )}
                <Text style={styles.alumniNameText} numberOfLines={2}>
                  {alumni.name}
                </Text>
              </View>

              
              <View style={styles.identityRight}>
                <TouchableOpacity
                  style={styles.identityContactRow}
                  onPress={handleCall}
                  activeOpacity={0.7}
                >
                  <Ionicons name="call" size={15} color="#475569" style={styles.contactIcon} />
                  <Text style={styles.identityContactText}>
                    {alumni.phone || alumni.mobile || '-'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.identityContactRow}
                  onPress={handleEmail}
                  activeOpacity={0.7}
                >
                  <Ionicons name="mail" size={15} color="#475569" style={styles.contactIcon} />
                  <Text style={styles.identityContactText} numberOfLines={1}>
                    {alumni.email || '-'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

        
        <View style={styles.contentCard}>
          <Text style={styles.cardHeaderTitle}>Profile Bio</Text>
          <View style={styles.cardHeaderDivider} />

          <View style={styles.fieldsList}>
            {bioFields.map((field, index) => (
              <View
                key={index}
                style={[
                  styles.fieldRow,
                  index === bioFields.length - 1 && styles.fieldRowLast,
                ]}
              >
                <Text style={styles.fieldLabel}>{field.label}</Text>
                {field.isLink ? (
                  <TouchableOpacity
                    onPress={field.onPress}
                    activeOpacity={0.7}
                    style={styles.fieldValueTouch}
                  >
                    <Text
                      style={[
                        styles.fieldValue,
                        field.value !== '-' && styles.fieldValueLink,
                      ]}
                      numberOfLines={2}
                    >
                      {field.value}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.fieldValue} numberOfLines={3}>
                    {field.value}
                  </Text>
                )}
              </View>
            ))}
          </View>
        </View>

        
        <View style={styles.contentCard}>
          <Text style={styles.cardHeaderTitle}>Educational Info</Text>
          <View style={styles.cardHeaderDivider} />

          {alumni.educationalInfo && alumni.educationalInfo.length > 0 ? (
            alumni.educationalInfo.map((edu, idx) => (
              <View key={idx} style={styles.eduItem}>
                <Ionicons name="school-outline" size={18} color="#0B3B82" style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.eduDegreeText}>{edu.degree}</Text>
                  <Text style={styles.eduInstitutionText}>{edu.institution}</Text>
                  <Text style={styles.eduYearText}>{edu.year}</Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No Educational Info Found</Text>
            </View>
          )}
        </View>

        
        <View style={styles.contentCard}>
          <Text style={styles.cardHeaderTitle}>Professional Info</Text>
          <View style={styles.cardHeaderDivider} />

          <View style={styles.fieldsList}>
            <View style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>Company Name :</Text>
              <Text style={styles.fieldValue}>
                {alumni.professionalInfo?.companyName || alumni.companyName || '-'}
              </Text>
            </View>

            <View style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>Designation :</Text>
              <Text style={styles.fieldValue}>
                {alumni.professionalInfo?.designation || alumni.designation || '-'}
              </Text>
            </View>

            <View style={[styles.fieldRow, styles.fieldRowLast]}>
              <Text style={styles.fieldLabel}>Office Address :</Text>
              <Text style={styles.fieldValue}>
                {alumni.professionalInfo?.officeAddress || alumni.officeAddress || '-'}
              </Text>
            </View>
          </View>
        </View>
        </>
        )}
      </ScrollView>

      
      <ContactCardModal
        visible={contactCard.visible}
        type={contactCard.type}
        name={contactCard.name}
        value={contactCard.value}
        onClose={() => setContactCard((prev) => ({ ...prev, visible: false }))}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F6F9FD', // Standard App Theme Background
  },

  topBar: {
    backgroundColor: '#071D3F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    alignItems: 'center',
  },
  topBarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  topBarSub: {
    fontSize: 11,
    color: '#93C5FD',
    marginTop: 1,
  },
  shareHeaderBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // SCROLL CONTAINER
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
  },

  identityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E8EAE6',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  identityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    minWidth: 160,
  },
  avatarPlaceholder: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#EAEFF5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: '#D8E0EB',
  },
  alumniNameText: {
    fontSize: 19,
    fontWeight: '700',
    color: '#1E293B',
    letterSpacing: -0.2,
  },
  identityRight: {
    gap: 8,
    alignItems: 'flex-start',
    minWidth: 180,
  },
  identityContactRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactIcon: {
    marginRight: 8,
  },
  identityContactText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#334155',
  },

  // 3, 4, 5. SECTION CARDS
  contentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E8EAE6',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardHeaderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 10,
  },
  cardHeaderDivider: {
    height: 1,
    backgroundColor: '#F1F3EE',
    marginBottom: 14,
  },

  // FIELDS LIST
  fieldsList: {
    gap: 2,
  },
  fieldRow: {
    flexDirection: 'row',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9F6',
    alignItems: 'flex-start',
  },
  fieldRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  fieldLabel: {
    width: 138,
    fontSize: 13,
    fontWeight: '500',
    color: '#64748B',
    lineHeight: 18,
  },
  fieldValueTouch: {
    flex: 1,
  },
  fieldValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: '#1E293B',
    lineHeight: 18,
  },
  fieldValueLink: {
    color: '#0B3B82',
  },

  // EDUCATIONAL ITEMS
  eduItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  eduDegreeText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#1E293B',
  },
  eduInstitutionText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  eduYearText: {
    fontSize: 11.5,
    color: '#0B3B82',
    fontWeight: '600',
    marginTop: 2,
  },

  // EMPTY CONTAINER
  emptyContainer: {
    paddingVertical: 18,
    alignItems: 'flex-start',
  },
  emptyText: {
    fontSize: 13,
    color: '#94A3B8',
    fontWeight: '500',
    fontStyle: 'normal',
  },
});
