import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Dimensions,
  StatusBar,
  Platform,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { adminDashboardApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const REQUEST_DOCUMENT_OPTIONS = [
  'Transcript',
  'Degree',
  'Provisional Degree',
  'Migration Certificate',
  'Character Certificate',
  'Any Other',
];

const DOCUMENT_TYPE_OPTIONS = ['First Copy', 'Second Copy', 'Third Copy'];
const RECEIVING_METHOD_OPTIONS = ['By Post', 'In Person'];
const IN_PERSON_OPTIONS = ['Self', 'Any Other'];

export default function AdminTranscriptPendingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const topInset = Math.max(
    insets.top,
    Platform.OS === 'android' ? (StatusBar.currentHeight || 28) : 20
  );

  const [records, setRecords] = useState([]);
  const [approvedCount, setApprovedCount] = useState(0);
  const [rejectedCount, setRejectedCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [entriesPerPage, setEntriesPerPage] = useState(25);
  const [showEntriesDropdown, setShowEntriesDropdown] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [expandedRows, setExpandedRows] = useState({});

  const [addModalVisible, setAddModalVisible] = useState(false);
  const [requestDoc, setRequestDoc] = useState('');
  const [anyOtherText, setAnyOtherText] = useState('');
  const [docType, setDocType] = useState('');
  const [utrNumber, setUtrNumber] = useState('');
  const [receiptFileName, setReceiptFileName] = useState('');
  const [receivingMethod, setReceivingMethod] = useState('');
  const [byPostAddress, setByPostAddress] = useState('');
  const [inPersonType, setInPersonType] = useState('Self');
  const [personName, setPersonName] = useState('');
  const [personEmail, setPersonEmail] = useState('');
  const [personContactNo, setPersonContactNo] = useState('');
  const [otherPersonDetails, setOtherPersonDetails] = useState('');

  // Dropdown UI toggles
  const [showDocDropdown, setShowDocDropdown] = useState(false);
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [showMethodDropdown, setShowMethodDropdown] = useState(false);
  const [showInPersonDropdown, setShowInPersonDropdown] = useState(false);

  // Fetch live pending records from backend API
  useEffect(() => {
    adminDashboardApi.getTranscriptRequests(0).then((res) => {
      if (res?.success && Array.isArray(res.data)) {
        setRecords(res.data);
      } else {
        setRecords([]);
      }
    });

    // Fetch approved count
    adminDashboardApi.getTranscriptRequests(1).then((res) => {
      if (res?.success && Array.isArray(res.data)) {
        setApprovedCount(res.data.length);
      }
    });

    // Fetch rejected count
    adminDashboardApi.getTranscriptRequests(2).then((res) => {
      if (res?.success && Array.isArray(res.data)) {
        setRejectedCount(res.data.length);
      }
    });
  }, []);

  const toggleRowExpand = (id) => {
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleViewDoc = (name, type) => {
    Alert.alert(type, `Viewing ${name || 'document'} for verification.`);
  };

  // Receipt File Attachment Simulator / Picker
  const handlePickReceipt = () => {
    if (receiptFileName) {
      Alert.alert(
        'Receipt Attached',
        `Currently attached: ${receiptFileName}`,
        [
          { text: 'Replace File', onPress: () => setReceiptFileName(`payment_receipt_${Date.now().toString().slice(-4)}.pdf`) },
          { text: 'Remove', style: 'destructive', onPress: () => setReceiptFileName('') },
          { text: 'OK' },
        ]
      );
    } else {
      const generatedName = `payment_receipt_${Date.now().toString().slice(-4)}.pdf`;
      setReceiptFileName(generatedName);
      Alert.alert('File Attached', `${generatedName} successfully selected.`);
    }
  };

  const handleSaveRequest = async () => {
    if (!requestDoc) {
      Alert.alert('Required Field', 'Please select a Request Document.');
      return;
    }
    if (requestDoc === 'Any Other' && !anyOtherText.trim()) {
      Alert.alert('Required Field', 'Please specify the document name.');
      return;
    }
    if (!docType) {
      Alert.alert('Required Field', 'Please select a Document Type.');
      return;
    }
    if (!utrNumber.trim()) {
      Alert.alert('Required Field', 'Please enter your Payment UTR Number.');
      return;
    }
    if (!receiptFileName) {
      Alert.alert('Required Field', 'Please upload your fee payment receipt.');
      return;
    }
    if (!receivingMethod) {
      Alert.alert('Required Field', 'Please select a Receiving Method.');
      return;
    }
    if (receivingMethod === 'By Post' && !byPostAddress.trim()) {
      Alert.alert('Required Field', 'Please enter complete postal address with PIN code.');
      return;
    }
    if (receivingMethod === 'In Person' && inPersonType === 'Any Other' && !personName.trim()) {
      Alert.alert('Required Field', 'Please enter the authorized person name.');
      return;
    }

    const payload = {
      id: `tr-pending-${Date.now()}`,
      createdBy: user?.name || 'Shivang',
      request_document: requestDoc,
      requestDocument: requestDoc,
      any_other_text: requestDoc === 'Any Other' ? anyOtherText.trim() : '',
      anyOther: requestDoc === 'Any Other' ? anyOtherText.trim() : '',
      document_type: docType,
      documentType: docType,
      utr_no: utrNumber.trim(),
      utrNumber: utrNumber.trim(),
      receipt_file_name: receiptFileName,
      uploadedReceipt: receiptFileName,
      receiving_method: receivingMethod,
      receivingMethod: receivingMethod,
      by_post_address: receivingMethod === 'By Post' ? byPostAddress.trim() : '',
      addressWithPincode: receivingMethod === 'By Post' ? byPostAddress.trim() : '',
      in_person: receivingMethod === 'In Person' ? inPersonType : '',
      inPerson: receivingMethod === 'In Person' ? inPersonType : '',
      person_name: receivingMethod === 'In Person' && inPersonType === 'Any Other' ? personName.trim() : '',
      personName: receivingMethod === 'In Person' && inPersonType === 'Any Other' ? personName.trim() : '-',
      person_email: personEmail.trim(),
      personEmail: personEmail.trim(),
      person_contact_no: personContactNo.trim(),
      personMobileNo: personContactNo.trim(),
      other_details_of_the_person: otherPersonDetails.trim(),
      otherDetailsOfPerson: otherPersonDetails.trim(),
      uploadedDocument: 'documents_bundle.pdf',
      reason: 'Official Verification',
      status: 'Pending',
    };

    try {
      const res = await adminDashboardApi.createTranscriptRequest(payload);
      if (res?.success && res.data) {
        setRecords((prev) => [res.data, ...prev]);
        setAddModalVisible(false);
        setRequestDoc('');
        setAnyOtherText('');
        setDocType('');
        setUtrNumber('');
        setReceiptFileName('');
        setReceivingMethod('');
        setByPostAddress('');
        setInPersonType('Self');
        setPersonName('');
        setPersonEmail('');
        setPersonContactNo('');
        setOtherPersonDetails('');

        Alert.alert(
          'Application Submitted',
          'Your transcript request has been successfully submitted and logged in the verification queue.'
        );
      } else {
        Alert.alert('Submission Failed', res?.message || 'Could not submit request to server.');
      }
    } catch (err) {
      Alert.alert('Error', 'Network error while submitting to server.');
    }
  };

  const filteredList = useMemo(() => {
    if (!searchQuery.trim()) return records;
    const q = searchQuery.toLowerCase().trim();
    return records.filter(
      (item) =>
        (item.createdBy && item.createdBy.toLowerCase().includes(q)) ||
        (item.requestDocument && item.requestDocument.toLowerCase().includes(q)) ||
        (item.utrNumber && item.utrNumber.toLowerCase().includes(q)) ||
        (item.personName && item.personName.toLowerCase().includes(q))
    );
  }, [records, searchQuery]);

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" backgroundColor="#071D3F" translucent />

      
      <View style={[styles.topBar, { paddingTop: topInset + 6 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace('/admin');
            }
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.topBarCenter}>
          <Text style={styles.topBarTitle}>VCSG UUHF</Text>
          <Text style={styles.topBarSubtitle}>TRANSCRIPT PORTAL</Text>
        </View>

        <TouchableOpacity
          style={styles.topBarBadge}
          onPress={() => router.replace('/admin')}
          activeOpacity={0.7}
        >
          <Ionicons name="shield-checkmark" size={13} color="#C89933" />
          <Text style={styles.topBarBadgeText}>PORTAL</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        showsVerticalScrollIndicator={false}
      >
        
        <View style={styles.pageHeaderRow}>
          <Text style={styles.pageTitle}>Transcript</Text>
          <TouchableOpacity
            style={styles.addNewBtn}
            onPress={() => setAddModalVisible(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="add" size={17} color="#FFFFFF" style={{ marginRight: 4 }} />
            <Text style={styles.addNewBtnText}>Add New</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.tabsRow}>
          <TouchableOpacity style={[styles.tabBtn, styles.tabBtnActive]} activeOpacity={0.9}>
            <Ionicons name="time" size={14} color="#FFFFFF" />
            <Text style={[styles.tabBtnText, styles.tabBtnTextActive]}>
              Create/Pending ({records.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/transcript-approved')}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-done-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Approved ({approvedCount})</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabBtn}
            onPress={() => router.replace('/admin/transcript-rejected')}
            activeOpacity={0.8}
          >
            <Ionicons name="close-circle-outline" size={14} color="#64748B" />
            <Text style={styles.tabBtnText}>Rejected ({rejectedCount})</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.cardContainer}>
          
          <View style={styles.controlsRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={17} color="#64748B" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search..."
                placeholderTextColor="#94A3B8"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={16} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.entriesWrapper}>
              <Text style={styles.entriesLabel}>Show</Text>
              <TouchableOpacity
                style={styles.entriesSelector}
                onPress={() => setShowEntriesDropdown(!showEntriesDropdown)}
                activeOpacity={0.8}
              >
                <Text style={styles.entriesValue}>{entriesPerPage}</Text>
                <Ionicons name="chevron-down" size={14} color="#64748B" />
              </TouchableOpacity>
              <Text style={styles.entriesLabel}>entries</Text>
            </View>
          </View>

          
          {showEntriesDropdown && (
            <View style={styles.entriesDropdownMenu}>
              {[10, 25, 50, 100].map((num) => (
                <TouchableOpacity
                  key={num}
                  style={[
                    styles.entriesOption,
                    entriesPerPage === num && styles.entriesOptionActive,
                  ]}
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
                </TouchableOpacity>
              ))}
            </View>
          )}

          
          <View style={styles.viewToggleContainer}>
            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'cards' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('cards')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="apps-outline"
                size={14}
                color={viewMode === 'cards' ? '#0B3B82' : '#64748B'}
                style={{ marginRight: 6 }}
              />
              <Text
                style={[
                  styles.viewToggleText,
                  viewMode === 'cards' && styles.viewToggleTextActive,
                ]}
              >
                Card View
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.viewToggleBtn, viewMode === 'table' && styles.viewToggleBtnActive]}
              onPress={() => setViewMode('table')}
              activeOpacity={0.8}
            >
              <Ionicons
                name="grid-outline"
                size={14}
                color={viewMode === 'table' ? '#0B3B82' : '#64748B'}
                style={{ marginRight: 6 }}
              />
              <Text
                style={[
                  styles.viewToggleText,
                  viewMode === 'table' && styles.viewToggleTextActive,
                ]}
              >
                Table View
              </Text>
            </TouchableOpacity>
          </View>

          
          {viewMode === 'cards' ? (
            <View style={styles.cardsListContainer}>
              {filteredList.length === 0 ? (
                <View style={styles.emptyCardState}>
                  <Ionicons name="document-text-outline" size={42} color="#CBD5E1" style={{ marginBottom: 8 }} />
                  <Text style={styles.emptyCardTitle}>No Data Available</Text>
                  <Text style={styles.emptyCardSubtitle}>No data available in table</Text>
                </View>
              ) : (
                filteredList.map((item) => {
                  const isExpanded = !!expandedRows[item.id];
                  return (
                    <View key={item.id} style={styles.recordCard}>
                      
                      <View style={styles.cardHeaderRow}>
                        <TouchableOpacity
                          style={styles.expandCircleBtn}
                          onPress={() => toggleRowExpand(item.id)}
                          activeOpacity={0.7}
                        >
                          <Ionicons
                            name={isExpanded ? 'remove-circle' : 'add-circle'}
                            size={22}
                            color={isExpanded ? '#64748B' : '#0B3B82'}
                          />
                        </TouchableOpacity>

                        <View style={{ flex: 1, paddingLeft: 10 }}>
                          <Text style={styles.cardUserName}>{item.createdBy}</Text>
                          <View style={styles.cardStatusRow}>
                            <View style={styles.statusPendingBadge}>
                              <Text style={styles.statusPendingText}>{item.status}</Text>
                            </View>
                            <Text style={styles.cardDocTypeText}>
                              {item.requestDocument} • {item.documentType}
                            </Text>
                          </View>
                        </View>
                      </View>

                      
                      <View style={styles.cardMetaGrid}>
                        <View style={styles.metaRow}>
                          <Text style={styles.metaLabel}>Any Other:</Text>
                          <Text style={styles.metaValue}>{item.anyOther || '-'}</Text>
                        </View>
                        <View style={styles.metaRow}>
                          <Text style={styles.metaLabel}>UTR Number:</Text>
                          <Text style={[styles.metaValue, { fontWeight: '700' }]}>{item.utrNumber}</Text>
                        </View>
                        <View style={styles.metaRow}>
                          <Text style={styles.metaLabel}>Receiving Method:</Text>
                          <Text style={styles.metaValue}>{item.receivingMethod}</Text>
                        </View>
                        {item.addressWithPincode ? (
                          <View style={styles.metaRow}>
                            <Text style={styles.metaLabel}>Address:</Text>
                            <Text style={styles.metaValue}>{item.addressWithPincode}</Text>
                          </View>
                        ) : null}
                        <View style={styles.metaRow}>
                          <Text style={styles.metaLabel}>Person Name:</Text>
                          <Text style={styles.metaValue}>{item.personName || '-'}</Text>
                        </View>
                      </View>

                      
                      <View style={styles.docButtonsRow}>
                        <TouchableOpacity
                          style={styles.docViewBlueBtn}
                          onPress={() => handleViewDoc(item.uploadedDocument, 'Uploaded Document')}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="document-text-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                          <Text style={styles.docViewBtnText}>View Document</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.docViewReceiptBtn}
                          onPress={() => handleViewDoc(item.uploadedReceipt, 'Uploaded Receipt')}
                          activeOpacity={0.8}
                        >
                          <Ionicons name="receipt-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                          <Text style={styles.docViewBtnText}>View Receipt</Text>
                        </TouchableOpacity>
                      </View>

                      
                      {isExpanded && (
                        <View style={styles.expandedSubBox}>
                          <View style={styles.expandedItemRow}>
                            <Text style={styles.subItemLabel}>Person Email</Text>
                            <Text style={styles.subItemVal}>{item.personEmail || '-'}</Text>
                          </View>

                          <View style={styles.expandedItemRow}>
                            <Text style={styles.subItemLabel}>Person Mobile No.</Text>
                            <Text style={styles.subItemVal}>{item.personMobileNo || '-'}</Text>
                          </View>

                          <View style={styles.expandedItemRow}>
                            <Text style={styles.subItemLabel}>Other Details</Text>
                            <Text style={styles.subItemVal}>{item.otherDetailsOfPerson || '-'}</Text>
                          </View>
                        </View>
                      )}
                    </View>
                  );
                })
              )}
            </View>
          ) : (
            <>
              
              <View style={styles.scrollHintBadge}>
                <Ionicons name="swap-horizontal" size={14} color="#0B3B82" style={{ marginRight: 6 }} />
                <Text style={styles.scrollHintText}>Swipe horizontally to view all columns</Text>
              </View>

              
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={true}
                persistentScrollbar={true}
                contentContainerStyle={styles.horizontalTableScroll}
              >
                <View style={styles.tableInnerWrapper}>
                  
                  <View style={styles.tableHeaderRow}>
                    <Text style={[styles.tableHeaderCell, { width: 50, textAlign: 'center' }]}></Text>
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>Created By</Text>
                    <Text style={[styles.tableHeaderCell, { width: 140 }]}>Request Document</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110 }]}>Any Other</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>Document Type</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>Reason</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120, textAlign: 'center' }]}>Uploaded Document</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>UTR Number</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120, textAlign: 'center' }]}>Uploaded Receipt</Text>
                    <Text style={[styles.tableHeaderCell, { width: 130 }]}>Receiving Method</Text>
                    <Text style={[styles.tableHeaderCell, { width: 150 }]}>Address with Pincode</Text>
                    <Text style={[styles.tableHeaderCell, { width: 110 }]}>In Person</Text>
                    <Text style={[styles.tableHeaderCell, { width: 120 }]}>Person Name</Text>
                  </View>

                  
                  {filteredList.length === 0 ? (
                    <View style={styles.emptyTableStateRow}>
                      <Text style={styles.emptyTableText}>No data available in table</Text>
                    </View>
                  ) : (
                    filteredList.map((item, index) => {
                      const isExpanded = !!expandedRows[item.id];
                      return (
                        <React.Fragment key={item.id}>
                          <View
                            style={[
                              styles.tableDataRow,
                              index % 2 === 1 && styles.tableDataRowEven,
                            ]}
                          >
                            <View style={[styles.tableDataCell, { width: 50, alignItems: 'center' }]}>
                              <TouchableOpacity
                                onPress={() => toggleRowExpand(item.id)}
                                activeOpacity={0.7}
                              >
                                <Ionicons
                                  name={isExpanded ? 'remove-circle' : 'add-circle'}
                                  size={18}
                                  color={isExpanded ? '#64748B' : '#0B3B82'}
                                />
                              </TouchableOpacity>
                            </View>

                            <View style={[styles.tableDataCell, { width: 140 }]}>
                              <Text style={styles.tableUserLinkText}>{item.createdBy}</Text>
                            </View>

                            <View style={[styles.tableDataCell, { width: 140 }]}>
                              <Text style={styles.tableRegularText}>{item.requestDocument}</Text>
                            </View>

                            <View style={[styles.tableDataCell, { width: 110 }]}>
                              <Text style={styles.tableRegularText}>{item.anyOther || '-'}</Text>
                            </View>

                            <View style={[styles.tableDataCell, { width: 120 }]}>
                              <Text style={styles.tableRegularText}>{item.documentType}</Text>
                            </View>

                            <View style={[styles.tableDataCell, { width: 120 }]}>
                              <Text style={styles.tableRegularText}>{item.reason || '-'}</Text>
                            </View>

                            <View style={[styles.tableDataCell, { width: 120, alignItems: 'center' }]}>
                              <TouchableOpacity
                                style={styles.tableBlueViewBtn}
                                onPress={() => handleViewDoc(item.uploadedDocument, 'Uploaded Document')}
                                activeOpacity={0.8}
                              >
                                <Text style={styles.tableBtnText}>View</Text>
                              </TouchableOpacity>
                            </View>

                            <View style={[styles.tableDataCell, { width: 120 }]}>
                              <Text style={styles.tableRegularText}>{item.utrNumber}</Text>
                            </View>

                            <View style={[styles.tableDataCell, { width: 120, alignItems: 'center' }]}>
                              <TouchableOpacity
                                style={styles.tableReceiptViewBtn}
                                onPress={() => handleViewDoc(item.uploadedReceipt, 'Uploaded Receipt')}
                                activeOpacity={0.8}
                              >
                                <Text style={styles.tableBtnText}>View</Text>
                              </TouchableOpacity>
                            </View>

                            <View style={[styles.tableDataCell, { width: 130 }]}>
                              <Text style={styles.tableRegularText}>{item.receivingMethod}</Text>
                            </View>

                            <View style={[styles.tableDataCell, { width: 150 }]}>
                              <Text style={styles.tableRegularText}>{item.addressWithPincode || '-'}</Text>
                            </View>

                            <View style={[styles.tableDataCell, { width: 110 }]}>
                              <Text style={styles.tableRegularText}>{item.inPerson || '-'}</Text>
                            </View>

                            <View style={[styles.tableDataCell, { width: 120 }]}>
                              <Text style={styles.tableRegularText}>{item.personName || '-'}</Text>
                            </View>
                          </View>

                          
                          {isExpanded && (
                            <View style={styles.tableExpandedRow}>
                              <View style={styles.expandedSubGrid}>
                                <Text style={styles.subGridItem}>
                                  <Text style={{ fontWeight: '700' }}>Email: </Text>
                                  {item.personEmail || '-'}
                                </Text>
                                <Text style={styles.subGridItem}>
                                  <Text style={{ fontWeight: '700' }}>Mobile: </Text>
                                  {item.personMobileNo || '-'}
                                </Text>
                                <Text style={styles.subGridItem}>
                                  <Text style={{ fontWeight: '700' }}>Details: </Text>
                                  {item.otherDetailsOfPerson || '-'}
                                </Text>
                              </View>
                            </View>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </View>
              </ScrollView>
            </>
          )}

          
          <View style={styles.tableFooterRow}>
            <Text style={styles.showingEntriesText}>
              Showing {filteredList.length > 0 ? 1 : 0} to {filteredList.length} of {records.length} entries
            </Text>

            <View style={styles.paginationRow}>
              <TouchableOpacity style={styles.pageBtn} disabled={true}>
                <Text style={styles.pageBtnText}>«</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.pageBtn, { backgroundColor: '#0B3B82' }]}>
                <Text style={[styles.pageBtnText, { color: '#FFFFFF', fontWeight: '700' }]}>1</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.pageBtn} disabled={true}>
                <Text style={styles.pageBtnText}>»</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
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

          <View style={styles.modalCard}>
            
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
              
              <View style={styles.formRowTwoCol}>
                
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>
                    Request Document <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TouchableOpacity
                    style={styles.selectDropdownBtn}
                    onPress={() => {
                      setShowDocDropdown(!showDocDropdown);
                      setShowTypeDropdown(false);
                      setShowMethodDropdown(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.selectDropdownText,
                        !requestDoc && styles.selectDropdownPlaceholder,
                      ]}
                      numberOfLines={1}
                    >
                      {requestDoc || '--- Select ---'}
                    </Text>
                    <Ionicons name={showDocDropdown ? 'chevron-up' : 'chevron-down'} size={16} color="#64748B" />
                  </TouchableOpacity>

                  {showDocDropdown && (
                    <ScrollView style={[styles.dropdownOptionsList, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {REQUEST_DOCUMENT_OPTIONS.map((opt) => (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.dropdownOptionItem, requestDoc === opt && styles.dropdownOptionItemActive]}
                          onPress={() => {
                            setRequestDoc(opt);
                            setShowDocDropdown(false);
                          }}
                        >
                          <Text style={[styles.dropdownOptionText, requestDoc === opt && styles.dropdownOptionTextActive]}>
                            {opt}
                          </Text>
                          {requestDoc === opt && <Ionicons name="checkmark" size={15} color="#0B3B82" />}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>

                
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>
                    Document Type <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TouchableOpacity
                    style={styles.selectDropdownBtn}
                    onPress={() => {
                      setShowTypeDropdown(!showTypeDropdown);
                      setShowDocDropdown(false);
                      setShowMethodDropdown(false);
                    }}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.selectDropdownText,
                        !docType && styles.selectDropdownPlaceholder,
                      ]}
                      numberOfLines={1}
                    >
                      {docType || '--- Select ---'}
                    </Text>
                    <Ionicons name={showTypeDropdown ? 'chevron-up' : 'chevron-down'} size={16} color="#64748B" />
                  </TouchableOpacity>

                  {showTypeDropdown && (
                    <ScrollView style={[styles.dropdownOptionsList, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                      {DOCUMENT_TYPE_OPTIONS.map((opt) => (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.dropdownOptionItem, docType === opt && styles.dropdownOptionItemActive]}
                          onPress={() => {
                            setDocType(opt);
                            setShowTypeDropdown(false);
                          }}
                        >
                          <Text style={[styles.dropdownOptionText, docType === opt && styles.dropdownOptionTextActive]}>
                            {opt}
                          </Text>
                          {docType === opt && <Ionicons name="checkmark" size={15} color="#0B3B82" />}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
              </View>

              
              {requestDoc === 'Any Other' && (
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>
                    Any Other Document Name <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.modalTextInput}
                    placeholder="Specify other document name *"
                    placeholderTextColor="#94A3B8"
                    value={anyOtherText}
                    onChangeText={setAnyOtherText}
                  />
                </View>
              )}

              
              <View style={styles.sectionHeaderBlock}>
                <Text style={styles.sectionHeaderTitle}>Payment Method</Text>
              </View>

              
              <View style={styles.formRowTwoCol}>
                
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>
                    UTR Number <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.modalTextInput}
                    placeholder="Enter UTR Number"
                    placeholderTextColor="#94A3B8"
                    value={utrNumber}
                    onChangeText={setUtrNumber}
                  />
                </View>

                
                <View style={[styles.formGroup, { flex: 1.1 }]}>
                  <Text style={styles.formLabel} numberOfLines={1}>
                    Receipt Upload (pdf,doc,docx,xls,xlsx) <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TouchableOpacity
                    style={[
                      styles.dragDropUploadBox,
                      receiptFileName && styles.dragDropUploadBoxFilled,
                    ]}
                    onPress={handlePickReceipt}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name={receiptFileName ? 'checkmark-circle' : 'cloud-upload-outline'}
                      size={28}
                      color={receiptFileName ? '#0B3B82' : '#64748B'}
                      style={{ marginBottom: 4 }}
                    />
                    <Text
                      style={[
                        styles.dragDropText,
                        receiptFileName && styles.dragDropTextFilled,
                      ]}
                      numberOfLines={1}
                    >
                      {receiptFileName || 'Drag & drop files here'}
                    </Text>
                    {receiptFileName ? (
                      <Text style={styles.dragDropSubtext}>Tap to replace or remove</Text>
                    ) : (
                      <Text style={styles.dragDropSubtext}>Tap to choose file</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  Receiving Method <Text style={styles.requiredStar}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.selectDropdownBtn}
                  onPress={() => {
                    setShowMethodDropdown(!showMethodDropdown);
                    setShowDocDropdown(false);
                    setShowTypeDropdown(false);
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.selectDropdownText,
                      !receivingMethod && styles.selectDropdownPlaceholder,
                    ]}
                  >
                    {receivingMethod || '--- Select ---'}
                  </Text>
                  <Ionicons name={showMethodDropdown ? 'chevron-up' : 'chevron-down'} size={16} color="#64748B" />
                </TouchableOpacity>

                {showMethodDropdown && (
                  <ScrollView style={[styles.dropdownOptionsList, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                    {RECEIVING_METHOD_OPTIONS.map((opt) => (
                      <TouchableOpacity
                        key={opt}
                        style={[styles.dropdownOptionItem, receivingMethod === opt && styles.dropdownOptionItemActive]}
                        onPress={() => {
                          setReceivingMethod(opt);
                          setShowMethodDropdown(false);
                        }}
                      >
                        <Text style={[styles.dropdownOptionText, receivingMethod === opt && styles.dropdownOptionTextActive]}>
                          {opt}
                        </Text>
                        {receivingMethod === opt && <Ionicons name="checkmark" size={15} color="#0B3B82" />}
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                )}
              </View>

              
              {receivingMethod === 'By Post' && (
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>
                    Address with Pincode <Text style={styles.requiredStar}>*</Text>
                  </Text>
                  <TextInput
                    style={[styles.modalTextInput, styles.modalTextarea]}
                    placeholder="Enter complete address with postal code"
                    placeholderTextColor="#94A3B8"
                    value={byPostAddress}
                    onChangeText={setByPostAddress}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                </View>
              )}

              
              {receivingMethod === 'In Person' && (
                <>
                  <View style={styles.formGroup}>
                    <Text style={styles.formLabel}>
                      In Person Collection <Text style={styles.requiredStar}>*</Text>
                    </Text>
                    <TouchableOpacity
                      style={styles.selectDropdownBtn}
                      onPress={() => setShowInPersonDropdown(!showInPersonDropdown)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.selectDropdownText}>{inPersonType}</Text>
                      <Ionicons name={showInPersonDropdown ? 'chevron-up' : 'chevron-down'} size={16} color="#64748B" />
                    </TouchableOpacity>

                    {showInPersonDropdown && (
                      <ScrollView style={[styles.dropdownOptionsList, { maxHeight: 180 }]} nestedScrollEnabled={true} showsVerticalScrollIndicator={true} keyboardShouldPersistTaps="handled">
                        {IN_PERSON_OPTIONS.map((opt) => (
                          <TouchableOpacity
                            key={opt}
                            style={[styles.dropdownOptionItem, inPersonType === opt && styles.dropdownOptionItemActive]}
                            onPress={() => {
                              setInPersonType(opt);
                              setShowInPersonDropdown(false);
                            }}
                          >
                            <Text style={[styles.dropdownOptionText, inPersonType === opt && styles.dropdownOptionTextActive]}>
                              {opt}
                            </Text>
                            {inPersonType === opt && <Ionicons name="checkmark" size={15} color="#0B3B82" />}
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    )}
                  </View>

                  {inPersonType === 'Any Other' && (
                    <>
                      <View style={styles.formGroup}>
                        <Text style={styles.formLabel}>
                          Person Name <Text style={styles.requiredStar}>*</Text>
                        </Text>
                        <TextInput
                          style={styles.modalTextInput}
                          placeholder="Name of authorized person"
                          placeholderTextColor="#94A3B8"
                          value={personName}
                          onChangeText={setPersonName}
                        />
                      </View>

                      <View style={styles.formRowTwoCol}>
                        <View style={[styles.formGroup, { flex: 1 }]}>
                          <Text style={styles.formLabel}>Contact No.</Text>
                          <TextInput
                            style={styles.modalTextInput}
                            placeholder="Phone number"
                            placeholderTextColor="#94A3B8"
                            keyboardType="phone-pad"
                            value={personContactNo}
                            onChangeText={setPersonContactNo}
                          />
                        </View>

                        <View style={[styles.formGroup, { flex: 1 }]}>
                          <Text style={styles.formLabel}>Email ID</Text>
                          <TextInput
                            style={styles.modalTextInput}
                            placeholder="Email address"
                            placeholderTextColor="#94A3B8"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={personEmail}
                            onChangeText={setPersonEmail}
                          />
                        </View>
                      </View>

                      <View style={styles.formGroup}>
                        <Text style={styles.formLabel}>Other Details of the Person</Text>
                        <TextInput
                          style={styles.modalTextInput}
                          placeholder="ID proof details or authorization remarks"
                          placeholderTextColor="#94A3B8"
                          value={otherPersonDetails}
                          onChangeText={setOtherPersonDetails}
                        />
                      </View>
                    </>
                  )}
                </>
              )}

              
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
                  onPress={handleSaveRequest}
                  activeOpacity={0.85}
                >
                  <Text style={styles.modalSaveBtnText}>Save</Text>
                </TouchableOpacity>
              </View>

              <View style={{ height: 20 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  topBar: {
    backgroundColor: '#071D3F',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(200, 153, 51, 0.25)',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarCenter: {
    flex: 1,
    marginLeft: 12,
  },
  topBarTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  topBarSubtitle: {
    fontSize: 10,
    fontWeight: '600',
    color: '#C89933',
    letterSpacing: 0.8,
  },
  topBarBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.15)',
    borderWidth: 1,
    borderColor: '#C89933',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 4,
  },
  topBarBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#C89933',
    letterSpacing: 0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  pageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#071D3F',
  },
  addNewBtn: {
    backgroundColor: '#0B3B82',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#071D3F',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
  },
  addNewBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 5,
  },
  tabBtnActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  tabBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  tabBtnTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#0F172A',
    padding: 0,
  },
  entriesWrapper: {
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
    paddingVertical: 6,
    gap: 4,
  },
  entriesValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
  },
  entriesDropdownMenu: {
    position: 'absolute',
    right: 16,
    top: 60,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    zIndex: 999,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 5,
      },
    }),
  },
  entriesOption: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  entriesOptionActive: {
    backgroundColor: '#EFF6FF',
  },
  entriesOptionText: {
    fontSize: 12,
    color: '#334155',
  },
  entriesOptionTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  viewToggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 3,
    marginBottom: 14,
  },
  viewToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 6,
  },
  viewToggleBtnActive: {
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  viewToggleText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  viewToggleTextActive: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  scrollHintBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginBottom: 10,
  },
  scrollHintText: {
    fontSize: 11,
    color: '#0B3B82',
    fontWeight: '600',
  },
  cardsListContainer: {
    gap: 12,
    marginBottom: 14,
  },
  emptyCardState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 36,
  },
  emptyCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#475569',
    marginBottom: 4,
  },
  emptyCardSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
  },
  recordCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  expandCircleBtn: {
    padding: 2,
  },
  cardUserName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B3B82',
  },
  cardStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 8,
  },
  statusPendingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusPendingText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#B45309',
  },
  cardDocTypeText: {
    fontSize: 12,
    color: '#64748B',
  },
  cardMetaGrid: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    gap: 5,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaLabel: {
    fontSize: 11.5,
    color: '#64748B',
    fontWeight: '600',
  },
  metaValue: {
    fontSize: 11.5,
    color: '#0F172A',
  },
  docButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  docViewBlueBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B3B82',
    paddingVertical: 8,
    borderRadius: 6,
  },
  docViewReceiptBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#071D3F',
    paddingVertical: 8,
    borderRadius: 6,
  },
  docViewBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  expandedSubBox: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 10,
    gap: 6,
  },
  expandedItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subItemLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#475569',
  },
  subItemVal: {
    fontSize: 11.5,
    color: '#0F172A',
  },
  horizontalTableScroll: {
    paddingBottom: 6,
  },
  tableInnerWrapper: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    overflow: 'hidden',
    minWidth: 1540,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  tableHeaderCell: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  tableDataRowEven: {
    backgroundColor: '#FAFAFA',
  },
  tableDataCell: {
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tableUserLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0B3B82',
  },
  tableRegularText: {
    fontSize: 12,
    color: '#475569',
  },
  tableBlueViewBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 4,
  },
  tableReceiptViewBtn: {
    backgroundColor: '#071D3F',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 4,
  },
  tableBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tableExpandedRow: {
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  expandedSubGrid: {
    flexDirection: 'row',
    gap: 20,
  },
  subGridItem: {
    fontSize: 12,
    color: '#334155',
  },
  emptyTableStateRow: {
    paddingVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  emptyTableText: {
    fontSize: 13,
    color: '#64748B',
  },
  tableFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  showingEntriesText: {
    fontSize: 11,
    color: '#64748B',
  },
  paginationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pageBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageBtnText: {
    fontSize: 12,
    color: '#64748B',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalBackdropTap: {
    ...StyleSheet.absoluteFillObject,
  },
  modalCard: {
    width: '100%',
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 22,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 14,
    marginBottom: 16,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFormScroll: {
    maxHeight: 520,
  },
  formRowTwoCol: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 4,
  },
  formGroup: {
    marginBottom: 14,
  },
  formLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
  },
  requiredStar: {
    color: '#EF4444',
    fontWeight: '700',
  },
  selectDropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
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
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    marginTop: 4,
    overflow: 'hidden',
    zIndex: 999,
    maxHeight: 180,
  },
  dropdownOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  dropdownOptionItemActive: {
    backgroundColor: '#EFF6FF',
  },
  dropdownOptionText: {
    fontSize: 12.5,
    color: '#334155',
  },
  dropdownOptionTextActive: {
    fontWeight: '700',
    color: '#0B3B82',
  },
  modalTextInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0F172A',
  },
  modalTextarea: {
    minHeight: 70,
    textAlignVertical: 'top',
  },

  // Payment Method Section Header
  sectionHeaderBlock: {
    marginTop: 6,
    marginBottom: 10,
  },
  sectionHeaderTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: '#475569',
  },

  dragDropUploadBox: {
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    minHeight: 88,
  },
  dragDropUploadBoxFilled: {
    borderColor: '#0B3B82',
    backgroundColor: '#EFF6FF',
    borderStyle: 'solid',
  },
  dragDropText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    textAlign: 'center',
  },
  dragDropTextFilled: {
    color: '#0B3B82',
    fontWeight: '700',
  },
  dragDropSubtext: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2,
    textAlign: 'center',
  },

  // Modal Footer
  modalFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#64748B',
  },
  modalSaveBtn: {
    backgroundColor: '#0B3B82',
    paddingHorizontal: 24,
    paddingVertical: 10,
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
});
