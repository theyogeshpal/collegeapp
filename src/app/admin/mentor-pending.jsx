import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
  StatusBar,
  Dimensions,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function AdminMentorPendingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [pendingList, setPendingList] = useState([]);
  const [approvedCount, setApprovedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(25);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [selectedMentor, setSelectedMentor] = useState(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);

  // Fetch live mentor requests from backend
  useEffect(() => {
    adminDashboardApi.getMentorRequests(0).then((res) => {
      if (res?.success && Array.isArray(res.data)) {
        const mapped = res.data.map((item, idx) => ({
          id: String(item.id || `mentor-${idx}`),
          createdById: item.user?.id || item.created_by || 18024,
          createdBy: item.user?.name || item.name || 'Alumni Member',
          areasOfMentoring: item.areas_of_mentoring || item.area_of_mentoring || 'Career Guidance',
          anyOther: item.any_other || '',
          menteeLevel: item.mentee_level || item.level || 'Undergraduate Students',
          availability: item.availability || 'N/A',
          modeOfCommunication: item.mode_of_communication || 'Online',
          additionalInformation: item.additional_information || '',
          status: 'Pending',
          reason: item.reason || '',
        }));
        setPendingList(mapped);
      } else {
        setPendingList([]);
      }
    });

    adminDashboardApi.getMentorRequests(1).then((res) => {
      if (res?.success && Array.isArray(res.data)) {
        setApprovedCount(res.data.length);
      }
    });

    adminDashboardApi.getMentorRequests(2).then((res) => {
      if (res?.success && Array.isArray(res.data)) {
        setRejectedCount(res.data.length);
      }
    });
  }, []);

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [areaOfMentoring, setAreaOfMentoring] = useState('');
  const [anyOtherText, setAnyOtherText] = useState('');
  const [availability, setAvailability] = useState('');
  const [menteeLevels, setMenteeLevels] = useState(['Undergraduate Students']);
  const [modeOfCommunication, setModeOfCommunication] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  const [showModeDropdown, setShowModeDropdown] = useState(false);

  const toggleMenteeLevel = (level) => {
    setMenteeLevels((prev) => {
      if (prev.includes(level)) {
        if (prev.length === 1) return prev; // keep at least one
        return prev.filter((l) => l !== level);
      } else {
        return [...prev, level];
      }
    });
  };

  const handleSaveMentorRequest = async () => {
    if (!areaOfMentoring) {
      Alert.alert('Required Field', 'Please select an Area of Mentoring.');
      return;
    }
    if (areaOfMentoring === 'Any Other' && !anyOtherText.trim()) {
      Alert.alert('Required Field', 'Please specify your other area of mentoring.');
      return;
    }
    if (!availability.trim()) {
      Alert.alert('Required Field', 'Please specify your availability.');
      return;
    }
    if (menteeLevels.length === 0) {
      Alert.alert('Required Field', 'Please select at least one preferred mentee level.');
      return;
    }
    if (!modeOfCommunication) {
      Alert.alert('Required Field', 'Please select a mode of communication.');
      return;
    }
    if (!additionalInfo.trim()) {
      Alert.alert('Required Field', 'Please enter additional information about your mentoring.');
      return;
    }

    try {
      await adminDashboardApi.createMentorRequest({
        area_of_mentoring: areaOfMentoring === 'Any Other' ? (anyOtherText || 'Other Mentoring') : areaOfMentoring,
        any_other: anyOtherText || null,
        availability: availability.trim(),
        mentee_level: menteeLevels.join(', '),
        mode_of_communication: modeOfCommunication,
        additional_information: additionalInfo.trim(),
      });
    } catch (err) {
      console.warn('Failed to submit mentor request to API:', err);
    }

    const newMentor = {
      id: `mentor-${Date.now()}`,
      createdById: user?.idNumber || 18024,
      createdBy: user?.name || 'Shivang',
      areasOfMentoring: areaOfMentoring === 'Any Other' ? (anyOtherText || 'Other Mentoring') : areaOfMentoring,
      anyOther: anyOtherText || '',
      menteeLevel: menteeLevels.join(', '),
      availability: availability.trim(),
      modeOfCommunication: modeOfCommunication,
      additionalInformation: additionalInfo.trim(),
      status: 'Pending',
      reason: '',
    };

    setPendingList([newMentor, ...pendingList]);
    setAddModalVisible(false);
    // Reset form
    setAreaOfMentoring('');
    setAnyOtherText('');
    setAvailability('');
    setMenteeLevels(['Undergraduate Students']);
    setModeOfCommunication('');
    setAdditionalInfo('');
    Alert.alert(
      'Application Submitted',
      'Your request to Be a Mentor has been submitted successfully and is pending administrative review.'
    );
  };

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return pendingList;
    const q = searchQuery.toLowerCase().trim();
    return pendingList.filter(
      (m) =>
        m.createdBy.toLowerCase().includes(q) ||
        m.areasOfMentoring.toLowerCase().includes(q) ||
        m.menteeLevel.toLowerCase().includes(q) ||
        m.modeOfCommunication.toLowerCase().includes(q)
    );
  }, [pendingList, searchQuery]);

  // Actions with Live Backend API
  const handleApprove = (item) => {
    Alert.alert(
      'Approve Mentor Application',
      `Approve "${item.createdBy}" as an official VCSG UUHF alumni mentor?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: async () => {
            try {
              await adminDashboardApi.updateMentorStatus(item.id, 1);
              setPendingList((prev) => prev.filter((m) => m.id !== item.id));
              setApprovedCount((c) => c + 1);
              Alert.alert('Approved', `"${item.createdBy}" is now an approved mentor.`);
            } catch {
              Alert.alert('Error', 'Failed to approve mentor on server.');
            }
          },
        },
      ]
    );
  };

  const handleReject = (item) => {
    Alert.alert(
      'Reject Mentor Application',
      `Reject mentorship proposal from "${item.createdBy}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              await adminDashboardApi.updateMentorStatus(item.id, 2);
              setPendingList((prev) => prev.filter((m) => m.id !== item.id));
              setRejectedCount((c) => c + 1);
              Alert.alert('Rejected', 'Application declined.');
            } catch {
              Alert.alert('Error', 'Failed to reject mentor on server.');
            }
          },
        },
      ]
    );
  };

  // Add demo pending request
  // const handleSimulateRequest = () => {
  //   const newDemo = {
  //     id: `mentor-pending-${Date.now()}`,
  //     createdById: 12,
  //     createdBy: 'Dr. Vivek Bhatt',
  //     areasOfMentoring: 'Higher Education & Post-Doc',
  //     anyOther: '',
  //     menteeLevel: 'Postgraduate Students, PhD Scholars',
  //     availability: '25-11-2025 04:00 PM',
  //     modeOfCommunication: 'Video Calls',
  //     additionalInformation: 'Guiding scholars for ICAR research fellowships and overseas doctoral programs.',
  //     status: 'Pending',
  //   };
  //   setPendingList((prev) => [newDemo, ...prev]);
  //   Alert.alert('New Request Added', 'Simulated pending mentorship application added.');
  // };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent={false} />

      
      <View style={[styles.topHeader, { paddingTop: topInset + 6 }]}>
        <View style={styles.topHeaderContent}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace('/admin');
              }
            }}
            activeOpacity={0.8}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerUniTitle}>VCSG UUHF BHARSAR</Text>
            <Text style={styles.headerPageTitle}>Be a Mentor</Text>
          </View>

          <TouchableOpacity
            style={styles.portalNavBtn}
            onPress={() => router.replace('/admin')}
            activeOpacity={0.7}
          >
            <Ionicons name="home-outline" size={16} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.portalNavBtnText}>Portal</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollBody}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.subHeaderBanner}>
          <Text style={styles.pageTitle}>Be a Mentor</Text>
          <TouchableOpacity
            style={styles.addNewMentorBtn}
            onPress={() => setAddModalVisible(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.addNewMentorBtnText}>Add New</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity
            style={[styles.tabBtn, styles.tabBtnActive]}
            activeOpacity={0.9}
          >
            <Ionicons name="time" size={14} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Pending ({pendingList.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/mentor-approved')}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-done-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>
              Approved ({approvedCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/mentor-rejected')}
            activeOpacity={0.8}
          >
            <Ionicons name="close-circle-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>
              Rejected ({rejectedCount})
            </Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.tableCardContainer}>
          
          <View style={styles.controlsBar}>
            
            <View style={styles.searchBox}>
              <Ionicons name="search" size={16} color="#94A3B8" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search mentors..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            
            <View style={styles.rightControlsRow}>
              <View style={styles.entriesPickerWrap}>
                <Text style={styles.entriesLabel}>Show</Text>
                <TouchableOpacity
                  style={styles.entriesSelector}
                  onPress={() => setShowEntriesDropdown(!showEntriesDropdown)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.entriesVal}>{entriesPerPage}</Text>
                  <Ionicons name="chevron-down" size={12} color="#475569" style={{ marginLeft: 4 }} />
                </TouchableOpacity>
                <Text style={styles.entriesLabel}>entries</Text>
              </View>

              
              <View style={styles.viewToggleWrap}>
                <TouchableOpacity
                  style={[styles.toggleBtn, viewMode === 'cards' && styles.toggleBtnActive]}
                  onPress={() => setViewMode('cards')}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="grid-outline"
                    size={14}
                    color={viewMode === 'cards' ? '#FFFFFF' : '#475569'}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleBtn, viewMode === 'table' && styles.toggleBtnActive]}
                  onPress={() => setViewMode('table')}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="list-outline"
                    size={15}
                    color={viewMode === 'table' ? '#FFFFFF' : '#475569'}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          
          {showEntriesDropdown && (
            <View style={styles.entriesDropdownMenu}>
              {[10, 25, 50, 100].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[styles.entriesOption, entriesPerPage === num && styles.entriesOptionActive]}
                  onPress={() => {
                    setEntriesPerPage(num);
                    setShowEntriesDropdown(false);
                  }}
                >
                  <Text
                    style={[
                      styles.entriesOptionText,
                      entriesPerPage === num && styles.entriesOptionTextActive,
                    ]}
                  >
                    {num} entries
                  </Text>
                  {entriesPerPage === num && <Ionicons name="checkmark" size={14} color="#0B3B82" />}
                </TouchableOpacity>
              ))}
            </View>
          )}

          
          <View style={styles.resultsHeaderRow}>
            <Text style={styles.resultsCountText}>
              Showing {filteredList.length === 0 ? 0 : 1} to {Math.min(filteredList.length, entriesPerPage)} of{' '}
              {filteredList.length} entries
            </Text>
            
          </View>

          
          {viewMode === 'table' ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableScrollHorizontal}>
              <View style={styles.tableContainer}>
                
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.thCell, { width: 140 }]}>Created By</Text>
                  <Text style={[styles.thCell, { width: 140 }]}>Areas of Mentoring</Text>
                  <Text style={[styles.thCell, { width: 100 }]}>Any Other</Text>
                  <Text style={[styles.thCell, { width: 220 }]}>Mentee Level</Text>
                  <Text style={[styles.thCell, { width: 140 }]}>Availability</Text>
                  <Text style={[styles.thCell, { width: 150 }]}>Mode of Communication</Text>
                  <Text style={[styles.thCell, { width: 180 }]}>Additional Information</Text>
                  <Text style={[styles.thCell, { width: 100 }]}>Status</Text>
                  <Text style={[styles.thCell, { width: 110, textAlign: 'center' }]}>Action</Text>
                </View>

                
                {filteredList.length === 0 ? (
                  <View style={styles.emptyTableState}>
                    <Ionicons name="document-text-outline" size={32} color="#CBD5E1" />
                    <Text style={styles.emptyTableText}>No data available in table</Text>
                  </View>
                ) : (
                  filteredList.slice(0, entriesPerPage).map((item, index) => (
                    <View
                      key={item.id}
                      style={[styles.tableDataRow, index % 2 === 1 && styles.tableDataRowAlt]}
                    >
                      <TouchableOpacity
                        style={[styles.tdCellWrap, { width: 140 }]}
                        onPress={() => {
                          setSelectedMentor(item);
                          setDetailsModalVisible(true);
                        }}
                      >
                        <Text style={styles.createdByBlueText} numberOfLines={1}>
                          {item.createdBy}
                        </Text>
                      </TouchableOpacity>

                      <View style={[styles.tdCellWrap, { width: 140 }]}>
                        <Text style={styles.tdText} numberOfLines={1}>
                          {item.areasOfMentoring}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 100 }]}>
                        <Text style={styles.tdTextMuted}>{item.anyOther || '-'}</Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 220 }]}>
                        <Text style={styles.tdText} numberOfLines={2}>
                          {item.menteeLevel}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 140 }]}>
                        <Text style={styles.tdText} numberOfLines={1}>
                          {item.availability}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 150 }]}>
                        <Text style={styles.tdText} numberOfLines={1}>
                          {item.modeOfCommunication}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 180 }]}>
                        <Text style={styles.tdText} numberOfLines={2}>
                          {item.additionalInformation || '-'}
                        </Text>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 100 }]}>
                        <View style={styles.pendingBadge}>
                          <Text style={styles.pendingBadgeText}>Pending</Text>
                        </View>
                      </View>

                      <View style={[styles.tdCellWrap, { width: 110, justifyContent: 'center', alignItems: 'center' }]}>
                        {user?.isAdmin ? (
                          <View style={{ flexDirection: 'row', gap: 6 }}>
                            <TouchableOpacity
                              style={styles.approveBtn}
                              onPress={() => handleApprove(item)}
                              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                            >
                              <Ionicons name="checkmark" size={15} color="#166534" />
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={styles.rejectBtn}
                              onPress={() => handleReject(item)}
                              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                            >
                              <Ionicons name="close" size={15} color="#991B1B" />
                            </TouchableOpacity>
                          </View>
                        ) : (
                          <TouchableOpacity
                            style={styles.alumniTableDetailsBtn}
                            onPress={() => {
                              setSelectedMentor(item);
                              setDetailsModalVisible(true);
                            }}
                          >
                            <Ionicons name="eye-outline" size={16} color="#0B3B82" />
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  ))
                )}
              </View>
            </ScrollView>
          ) : (
            /* VIEW MODE B: CARDS VIEW */
            <View style={styles.cardsListContainer}>
              {filteredList.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="time-outline" size={42} color="#CBD5E1" />
                  <Text style={styles.emptyCardTitle}>No Pending Mentors</Text>
                  <Text style={styles.emptyCardSubtitle}>
                    All alumni mentorship applications have been reviewed.
                  </Text>
                </View>
              ) : (
                filteredList.slice(0, entriesPerPage).map((item) => (
                  <View key={item.id} style={styles.mentorCard}>
                    <View style={styles.cardHeaderRow}>
                      <View style={styles.avatarInitialBox}>
                        <Text style={styles.avatarInitialText}>
                          {item.createdBy.charAt(0)}
                        </Text>
                      </View>

                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={styles.cardMentorName}>{item.createdBy}</Text>
                        <View style={styles.areaRow}>
                          <Ionicons name="sparkles" size={12} color="#0B3B82" />
                          <Text style={styles.cardAreaText}>{item.areasOfMentoring}</Text>
                        </View>
                      </View>

                      <View style={styles.pendingBadge}>
                        <Text style={styles.pendingBadgeText}>Pending</Text>
                      </View>
                    </View>

                    <View style={styles.menteeTargetBox}>
                      <Text style={styles.targetLabel}>PREFERRED MENTEE LEVEL:</Text>
                      <Text style={styles.targetVal}>{item.menteeLevel}</Text>
                    </View>

                    <View style={styles.cardMetaGrid}>
                      <View style={styles.metaCol}>
                        <Text style={styles.metaColLabel}>Availability</Text>
                        <Text style={styles.metaColVal}>{item.availability}</Text>
                      </View>
                      <View style={styles.metaCol}>
                        <Text style={styles.metaColLabel}>Mode</Text>
                        <Text style={styles.metaColVal}>{item.modeOfCommunication}</Text>
                      </View>
                    </View>

                    
                    {user?.isAdmin ? (
                      <View style={styles.cardActionsRow}>
                        <TouchableOpacity
                          style={styles.cardApproveBtn}
                          onPress={() => handleApprove(item)}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="checkmark-circle" size={16} color="#FFFFFF" />
                          <Text style={styles.cardApproveBtnText}>Approve</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.cardRejectBtn}
                          onPress={() => handleReject(item)}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="close-circle" size={16} color="#DC2626" />
                          <Text style={styles.cardRejectBtnText}>Reject</Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View style={styles.alumniCardActionsRow}>
                        <View style={styles.alumniPendingPill}>
                          <Ionicons name="time" size={12} color="#D97706" style={{ marginRight: 4 }} />
                          <Text style={styles.alumniPendingPillText}>Pending Review</Text>
                        </View>
                        <TouchableOpacity
                          style={styles.alumniCardViewBtn}
                          onPress={() => {
                            setSelectedMentor(item);
                            setDetailsModalVisible(true);
                          }}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="eye-outline" size={14} color="#0B3B82" style={{ marginRight: 4 }} />
                          <Text style={styles.alumniCardViewBtnText}>View Details</Text>
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))
              )}
            </View>
          )}

          
          <View style={styles.paginationFooter}>
            <Text style={styles.paginationInfo}>
              Showing 0 to 0 of 0 entries
            </Text>
            <View style={styles.paginationButtons}>
              <TouchableOpacity style={styles.pageArrowBtn} disabled={true}>
                <Ionicons name="play-back" size={12} color="#CBD5E1" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.pageArrowBtn} disabled={true}>
                <Ionicons name="play-forward" size={12} color="#CBD5E1" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      
      <Modal
        visible={addModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdropTap}
            activeOpacity={1}
            onPress={() => setAddModalVisible(false)}
          />

          <View style={[styles.modalCard, { maxHeight: '90%' }]}>
            
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Add New</Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setAddModalVisible(false)}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalFormScroll}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Areas of Mentoring <Text style={styles.requiredStar}>*</Text>
                </Text>

                <TouchableOpacity
                  style={styles.selectDropdownBtn}
                  onPress={() => setShowAreaDropdown(!showAreaDropdown)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.selectDropdownText,
                      !areaOfMentoring && styles.selectDropdownPlaceholder,
                    ]}
                  >
                    {areaOfMentoring || '--- Select ---'}
                  </Text>
                  <Ionicons
                    name={showAreaDropdown ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {showAreaDropdown && (
                  <ScrollView style={[styles.dropdownOptionsList, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {[
                      'Research',
                      'Higher Studies & Research',
                      'Career Guidance',
                      'Civil Services & Competitive Exams',
                      'Agri-Business & Entrepreneurship',
                      'Horticulture Industry Skills',
                      'Forestry & Silviculture',
                      'Any Other',
                    ].map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[
                          styles.dropdownOptionItem,
                          areaOfMentoring === opt && styles.dropdownOptionItemActive,
                        ]}
                        onPress={() => {
                          setAreaOfMentoring(opt);
                          setShowAreaDropdown(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownOptionText,
                            areaOfMentoring === opt && styles.dropdownOptionTextActive,
                          ]}
                        >
                          {opt}
                        </Text>
                        {areaOfMentoring === opt && (
                          <Ionicons name="checkmark" size={15} color="#0B3B82" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}

                {areaOfMentoring === 'Any Other' && (
                  <TextInput
                    style={[styles.modalTextInput, { marginTop: 8 }]}
                    placeholder="Please specify other mentoring area *"
                    placeholderTextColor="#94A3B8"
                    value={anyOtherText}
                    onChangeText={setAnyOtherText}
                  />
                )}
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Availability <Text style={styles.requiredStar}>*</Text>
                </Text>
                <View style={styles.inputWithIconWrap}>
                  <TextInput
                    style={styles.inputWithIconField}
                    placeholder="dd-mm-yyyy --:--"
                    placeholderTextColor="#94A3B8"
                    value={availability}
                    onChangeText={setAvailability}
                  />
                  <Ionicons name="calendar-outline" size={18} color="#64748B" />
                </View>
                <View style={styles.quickDateChipsRow}>
                  {['Tomorrow 2:00 PM', 'Saturday 11:00 AM', 'Flexible Weekday'].map((chip) => (
                    <TouchableOpacity
                      key={chip}
                      style={styles.quickDateChip}
                      onPress={() => setAvailability(chip)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.quickDateChipText}>{chip}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Mentee Level <Text style={styles.requiredStar}>*</Text>
                </Text>

                <View style={styles.checkboxGroup}>
                  {[
                    'Undergraduate Students',
                    'Postgraduate Students',
                    'PhD Scholars',
                  ].map((level) => {
                    const isChecked = menteeLevels.includes(level);
                    return (
                      <TouchableOpacity
                        key={level}
                        style={styles.checkboxRow}
                        onPress={() => toggleMenteeLevel(level)}
                        activeOpacity={0.7}
                      >
                        <View
                          style={[
                            styles.checkboxBox,
                            isChecked && styles.checkboxBoxChecked,
                          ]}
                        >
                          {isChecked && (
                            <Ionicons name="checkmark" size={13} color="#FFFFFF" />
                          )}
                        </View>
                        <Text style={styles.checkboxLabel}>{level}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Mode of Communication <Text style={styles.requiredStar}>*</Text>
                </Text>

                <TouchableOpacity
                  style={styles.selectDropdownBtn}
                  onPress={() => setShowModeDropdown(!showModeDropdown)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.selectDropdownText,
                      !modeOfCommunication && styles.selectDropdownPlaceholder,
                    ]}
                  >
                    {modeOfCommunication || '--- Select ---'}
                  </Text>
                  <Ionicons
                    name={showModeDropdown ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color="#64748B"
                  />
                </TouchableOpacity>

                {showModeDropdown && (
                  <ScrollView style={[styles.dropdownOptionsList, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {[
                      'Video Calls',
                      'Phone Calls',
                      'In-Person / Campus Visits',
                      'Email / Online Messages',
                    ].map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[
                          styles.dropdownOptionItem,
                          modeOfCommunication === opt && styles.dropdownOptionItemActive,
                        ]}
                        onPress={() => {
                          setModeOfCommunication(opt);
                          setShowModeDropdown(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.dropdownOptionText,
                            modeOfCommunication === opt && styles.dropdownOptionTextActive,
                          ]}
                        >
                          {opt}
                        </Text>
                        {modeOfCommunication === opt && (
                          <Ionicons name="checkmark" size={15} color="#0B3B82" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Additional Information <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TextInput
                  style={[styles.modalTextInput, styles.modalTextarea]}
                  placeholder="Enter details, topics to cover, or expectations..."
                  placeholderTextColor="#94A3B8"
                  value={additionalInfo}
                  onChangeText={setAdditionalInfo}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              
              <View style={styles.modalFooterRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setAddModalVisible(false)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.modalCancelBtnText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.modalSaveBtn}
                  onPress={handleSaveMentorRequest}
                  activeOpacity={0.85}
                >
                  <Text style={styles.modalSaveBtnText}>Save</Text>
                </TouchableOpacity>
              </View>

              <View style={{ height: 16 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      
      <Modal
        visible={detailsModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalBackdropTap}
            activeOpacity={1}
            onPress={() => setDetailsModalVisible(false)}
          />
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Mentor Application</Text>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setDetailsModalVisible(false)}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            {selectedMentor && (
              <ScrollView style={{ padding: 16 }} showsVerticalScrollIndicator={false}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Applicant:</Text>
                  <Text style={styles.detailValue}>{selectedMentor.createdBy}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Area of Mentoring:</Text>
                  <Text style={styles.detailValue}>{selectedMentor.areasOfMentoring}</Text>
                </View>
                {selectedMentor.anyOther ? (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Other Area:</Text>
                    <Text style={styles.detailValue}>{selectedMentor.anyOther}</Text>
                  </View>
                ) : null}
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Mentee Level:</Text>
                  <Text style={styles.detailValue}>{selectedMentor.menteeLevel}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Availability:</Text>
                  <Text style={styles.detailValue}>{selectedMentor.availability}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Mode:</Text>
                  <Text style={styles.detailValue}>{selectedMentor.modeOfCommunication}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Information:</Text>
                  <Text style={styles.detailValue}>{selectedMentor.additionalInformation || 'N/A'}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Status:</Text>
                  <View style={styles.pendingBadge}>
                    <Text style={styles.pendingBadgeText}>{selectedMentor.status}</Text>
                  </View>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topHeader: {
    backgroundColor: '#071D3F',
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(200, 153, 51, 0.3)',
  },
  topHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    marginHorizontal: 12,
  },
  headerUniTitle: {
    fontSize: 11,
    color: '#C89933',
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  headerPageTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  adminBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.4)',
    gap: 4,
  },
  adminBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#C89933',
    letterSpacing: 0.5,
  },
  portalNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  portalNavBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  scrollBody: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  subHeaderBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#071D3F',
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    padding: 3,
    marginBottom: 16,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: 8,
    gap: 5,
  },
  tabBtnActive: {
    backgroundColor: '#0B3B82',
    shadowColor: '#0B3B82',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  tabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  tableCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  controlsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  searchBox: {
    flex: 1,
    minWidth: 180,
    height: 42,
    backgroundColor: '#F8FAFC',
    borderRadius: 21,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
  },
  rightControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  entriesPickerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  entriesLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  entriesSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  entriesVal: {
    fontSize: 12,
    fontWeight: '700',
    color: '#071D3F',
  },
  entriesDropdownMenu: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 4,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  entriesOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  entriesOptionActive: {
    backgroundColor: '#F0FDF4',
  },
  entriesOptionText: {
    fontSize: 13,
    color: '#334155',
  },
  entriesOptionTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  viewToggleWrap: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 2,
  },
  toggleBtn: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 6,
  },
  toggleBtnActive: {
    backgroundColor: '#0B3B82',
  },
  resultsHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  resultsCountText: {
    fontSize: 12,
    color: '#64748B',
  },
  simulatePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  simulatePillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  tableScrollHorizontal: {
    marginBottom: 12,
  },
  tableContainer: {
    minWidth: 1190,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  thCell: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },
  tableDataRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  tableDataRowAlt: {
    backgroundColor: '#FAFCFF',
  },
  tdCellWrap: {
    paddingRight: 8,
  },
  createdByBlueText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0284C7',
    textDecorationLine: 'underline',
  },
  tdText: {
    fontSize: 12,
    color: '#334155',
  },
  tdTextMuted: {
    fontSize: 12,
    color: '#94A3B8',
  },
  pendingBadge: {
    backgroundColor: '#FEF3C7',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  pendingBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  approveBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rejectBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTableState: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTableText: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 8,
  },
  cardsListContainer: {
    gap: 12,
  },
  emptyCardState: {
    paddingVertical: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#475569',
    marginTop: 10,
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 4,
  },
  mentorCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarInitialBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitialText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#B45309',
  },
  cardMentorName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
  },
  areaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  cardAreaText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },
  menteeTargetBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  targetLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  targetVal: {
    fontSize: 12,
    color: '#1E293B',
    fontWeight: '600',
  },
  cardMetaGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  metaCol: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 8,
  },
  metaColLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  metaColVal: {
    fontSize: 12,
    color: '#0F172A',
    fontWeight: '600',
    marginTop: 2,
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  cardApproveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16A34A',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  cardApproveBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardRejectBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  cardRejectBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
  paginationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  paginationInfo: {
    fontSize: 12,
    color: '#64748B',
  },
  paginationButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pageArrowBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },

  // ADD NEW MENTOR BUTTON (University Theme)
  addNewMentorBtn: {
    backgroundColor: '#0B3B82',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 8,
    gap: 6,
    elevation: 2,
    shadowColor: '#071D3F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
  },
  addNewMentorBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13.5,
  },

  // Alumni Table Details Action
  alumniTableDetailsBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },

  // Alumni Card Action Row
  alumniCardActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  alumniPendingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  alumniPendingPillText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#B45309',
  },
  alumniCardViewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  alumniCardViewBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B3B82',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  modalBackdropTap: {
    ...StyleSheet.absoluteFillObject,
  },
  modalCard: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalFormScroll: {
    maxHeight: 520,
  },

  // FORM CONTROLS
  formGroup: {
    marginBottom: 14,
  },
  formLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 6,
  },
  requiredStar: {
    color: '#EF4444',
  },
  selectDropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  selectDropdownText: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '500',
  },
  selectDropdownPlaceholder: {
    color: '#94A3B8',
  },
  dropdownOptionsList: {
    marginTop: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  dropdownOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  dropdownOptionItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownOptionText: {
    fontSize: 12.5,
    color: '#334155',
    fontWeight: '500',
  },
  dropdownOptionTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },

  // INPUTS
  modalTextInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  modalTextarea: {
    height: 75,
    textAlignVertical: 'top',
  },
  inputWithIconWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 9,
    paddingHorizontal: 12,
  },
  inputWithIconField: {
    flex: 1,
    paddingVertical: 9,
    fontSize: 13,
    color: '#0F172A',
  },
  quickDateChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  quickDateChip: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  quickDateChipText: {
    fontSize: 11,
    color: '#1D4ED8',
    fontWeight: '600',
  },

  checkboxGroup: {
    gap: 8,
    paddingTop: 2,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkboxBox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 9,
  },
  checkboxBoxChecked: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  checkboxLabel: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '500',
  },

  // MODAL FOOTER
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  modalCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  modalSaveBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 22,
    paddingVertical: 9,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#071D3F',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  modalSaveBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // DETAILS MODAL
  detailRow: {
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 13.5,
    color: '#0F172A',
    fontWeight: '500',
  },
});
