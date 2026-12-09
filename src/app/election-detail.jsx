import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Dimensions,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { electionApi } from '../services/api/electionApi';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ElectionDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const { isLoggedIn, user } = useAuth();

  const electionId = params?.id;

  const [activeTab, setActiveTab] = useState(params?.tab || 'ballot'); // 'ballot' | 'results' | 'nomination'
  const [election, setElection] = useState(null);
  const [results, setResults] = useState(null);
  const [nominations, setNominations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [votingInProgress, setVotingInProgress] = useState(false);

  // Candidate Detail & Manifesto Modal
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [candidateDetailModalVisible, setCandidateDetailModalVisible] = useState(false);
  const [candidateComments, setCandidateComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Nomination Modal
  const [nominationModalVisible, setNominationModalVisible] = useState(false);
  const [selectedDesignationId, setSelectedDesignationId] = useState('');
  const [nominationManifesto, setNominationManifesto] = useState('');
  const [submittingNomination, setSubmittingNomination] = useState(false);

  const fetchElectionData = useCallback(async () => {
    if (!electionId) return;
    try {
      const [elRes, resultsRes, nomRes] = await Promise.all([
        electionApi.getElectionDetail(electionId).catch(() => null),
        electionApi.getElectionResults(electionId).catch(() => null),
        electionApi.getNominationForms().catch(() => null),
      ]);

      if (elRes?.data) {
        setElection(elRes.data);
      }
      if (resultsRes?.data) {
        setResults(resultsRes.data);
      }
      if (nomRes?.data) {
        const nomData = Array.isArray(nomRes.data) ? nomRes.data : (nomRes.data.data || []);
        setNominations(nomData);
      }
    } catch (err) {
      console.warn('Failed to load election details', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [electionId]);

  useEffect(() => {
    fetchElectionData();
  }, [fetchElectionData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchElectionData();
  };

  const handleOpenCandidate = async (candidate) => {
    setSelectedCandidate(candidate);
    setCandidateDetailModalVisible(true);
    try {
      const res = await electionApi.getCandidateDetail(candidate.id);
      if (res?.data) {
        setSelectedCandidate(res.data);
        setCandidateComments(res.data.comments || []);
      }
    } catch (err) {
      console.warn('Failed to fetch full candidate details', err);
    }
  };

  const handleAddComment = async () => {
    if (!isLoggedIn) {
      Alert.alert('Sign In Required', 'Please sign in to endorse or comment on candidates.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign In', onPress: () => router.push('/login') },
      ]);
      return;
    }
    if (!newComment.trim()) {
      Alert.alert('Error', 'Please enter your comment or endorsement message.');
      return;
    }
    try {
      setSubmittingComment(true);
      const res = await electionApi.addCandidateComment(selectedCandidate.id, {
        comment: newComment.trim(),
      });
      if (res?.data) {
        setCandidateComments((prev) => [res.data, ...prev]);
        setNewComment('');
        Alert.alert('Success', 'Your endorsement comment has been posted.');
      }
    } catch (err) {
      Alert.alert('Error', err?.message || 'Failed to post comment.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleCastVote = (candidate, designation) => {
    if (!isLoggedIn) {
      Alert.alert('Authentication Required', 'You must be signed in with your verified alumni account to vote.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign In', onPress: () => router.push('/login') },
      ]);
      return;
    }

    if (!election?.is_live) {
      Alert.alert('Voting Closed', 'Voting for this election is not currently open.');
      return;
    }

    if (designation.user_voted) {
      Alert.alert('Already Voted', `You have already cast your ballot for the position of "${designation.designation_name}".`);
      return;
    }

    Alert.alert(
      'Confirm Confidential Vote',
      `Are you sure you want to cast your official ballot for:\n\nCandidate: ${candidate.name}\nPosition: ${designation.designation_name}\n\nNote: Your vote is encrypted and confidential. Once cast, it cannot be changed or revoked.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm & Cast Vote',
          style: 'default',
          onPress: async () => {
            try {
              setVotingInProgress(true);
              const res = await electionApi.castVote({
                election_id: election.id,
                candidate_id: candidate.id,
              });

              Alert.alert(
                'Vote Recorded! 🎉',
                `Your vote for ${candidate.name} as ${designation.designation_name} has been securely logged on the alumni ledger.`,
                [{ text: 'OK' }]
              );

              // Immediate optimistic UI update
              setElection((prev) => {
                if (!prev) return prev;
                const updatedDesignations = prev.designations.map((d) => {
                  if (d.designation_id === designation.designation_id) {
                    return {
                      ...d,
                      user_voted: true,
                      candidates: d.candidates.map((c) => ({
                        ...c,
                        user_voted_for_this: c.id === candidate.id,
                      })),
                    };
                  }
                  return d;
                });
                return {
                  ...prev,
                  total_votes: (prev.total_votes || 0) + 1,
                  designations: updatedDesignations,
                };
              });

              // Also refresh in background
              fetchElectionData();
            } catch (err) {
              Alert.alert('Voting Error', err?.message || 'Failed to record vote. Please try again.');
            } finally {
              setVotingInProgress(false);
            }
          },
        },
      ]
    );
  };

  const handleSubmitNomination = async () => {
    if (!isLoggedIn) {
      Alert.alert('Sign In Required', 'Please sign in to submit a candidate nomination.');
      return;
    }
    if (!selectedDesignationId) {
      Alert.alert('Required Field', 'Please select the position you wish to contest.');
      return;
    }
    if (!nominationManifesto.trim() || nominationManifesto.trim().length < 20) {
      Alert.alert('Required Field', 'Please write an election manifesto of at least 20 characters.');
      return;
    }

    try {
      setSubmittingNomination(true);
      const res = await electionApi.submitNomination({
        election_id: election.id,
        designation_id: selectedDesignationId,
        election_manifesto: nominationManifesto.trim(),
      });

      Alert.alert(
        'Nomination Submitted',
        'Your candidate nomination application has been submitted to the University Election Committee for scrutiny. You will receive an in-app notification once verified.',
        [{ text: 'OK', onPress: () => setNominationModalVisible(false) }]
      );
      setNominationManifesto('');
      setSelectedDesignationId('');
    } catch (err) {
      Alert.alert('Submission Error', err?.message || 'Failed to submit nomination application.');
    } finally {
      setSubmittingNomination(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0B3B82" />
        <Text style={styles.loadingText}>Loading election ballot...</Text>
      </View>
    );
  }

  if (!election) {
    return (
      <View style={styles.loadingContainer}>
        <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
        <Text style={styles.errorTitle}>Election Not Found</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      
      <View style={[styles.headerBar, { paddingTop: insets.top + 6 }]}>
        <TouchableOpacity style={styles.headerBackBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {election.title}
          </Text>
          <Text style={styles.headerSubtitle}>Official Certified Ballot</Text>
        </View>
        <View style={[styles.headerStatusPill, { backgroundColor: election.status_color + '26' }]}>
          <Text style={[styles.headerStatusText, { color: election.status_color }]}>
            {election.status_label}
          </Text>
        </View>
      </View>

      
      <LinearGradient
        colors={['#071D3F', '#0B3B82']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroCard}
      >
        <View style={styles.heroSessionRow}>
          <View style={styles.heroSessionBadge}>
            <Ionicons name="ribbon-outline" size={13} color="#F7D58B" style={{ marginRight: 4 }} />
            <Text style={styles.heroSessionText}>Session: {election.session || '2026-2028'}</Text>
          </View>
          <Text style={styles.heroVotesCounter}>
            <Ionicons name="checkbox-outline" size={12} color="#CBD5E1" /> {election.total_votes || 0} Total Ballots Cast
          </Text>
        </View>

        <Text style={styles.heroMainTitle}>{election.title}</Text>
        {election.details ? (
          <Text style={styles.heroDetailsText} numberOfLines={3}>
            {election.details.replace(/<[^>]*>/g, '')}
          </Text>
        ) : null}

        
        <View style={styles.votingWindowBar}>
          <Ionicons name="time-outline" size={14} color="#C89933" />
          <Text style={styles.votingWindowText}>
            Voting Window:{' '}
            {election.vote_start_date ? new Date(election.vote_start_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : 'Start'}
            {' '}-{' '}
            {election.vote_end_date ? new Date(election.vote_end_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'End'}
          </Text>
        </View>
      </LinearGradient>

      
      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'ballot' && styles.tabBtnActive]}
          onPress={() => setActiveTab('ballot')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="ballot-outline"
            size={15}
            color={activeTab === 'ballot' ? '#071D3F' : '#64748B'}
            style={{ marginRight: 5 }}
          />
          <Text style={[styles.tabBtnText, activeTab === 'ballot' && styles.tabBtnTextActive]}>
            Voting Ballot ({election.designations?.length || 0})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'results' && styles.tabBtnActive]}
          onPress={() => setActiveTab('results')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="trophy-outline"
            size={15}
            color={activeTab === 'results' ? '#071D3F' : '#64748B'}
            style={{ marginRight: 5 }}
          />
          <Text style={[styles.tabBtnText, activeTab === 'results' && styles.tabBtnTextActive]}>
            Results & Winners
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'nomination' && styles.tabBtnActive]}
          onPress={() => setActiveTab('nomination')}
          activeOpacity={0.8}
        >
          <Ionicons
            name="document-text-outline"
            size={15}
            color={activeTab === 'nomination' ? '#071D3F' : '#64748B'}
            style={{ marginRight: 5 }}
          />
          <Text style={[styles.tabBtnText, activeTab === 'nomination' && styles.tabBtnTextActive]}>
            Nomination
          </Text>
        </TouchableOpacity>
      </View>

      
      <ScrollView
        style={styles.scrollArea}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 40 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0B3B82']} />}
        showsVerticalScrollIndicator={false}
      >
        
        {activeTab === 'ballot' && (
          <View>
            
            <View style={styles.noticeBox}>
              <Ionicons name="shield-checkmark" size={18} color="#059669" style={{ marginRight: 8 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.noticeTitle}>Cryptographically Verified Secret Ballot</Text>
                <Text style={styles.noticeSubtitle}>
                  You may cast 1 vote per executive designation. Once a vote is confirmed, it is permanently locked and anonymized.
                </Text>
              </View>
            </View>

            {(!election.designations || election.designations.length === 0) ? (
              <View style={styles.emptyCard}>
                <Ionicons name="people-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>No Candidates Registered</Text>
                <Text style={styles.emptySub}>
                  Candidates for this election are currently undergoing scrutiny by the returning officer.
                </Text>
              </View>
            ) : (
              election.designations.map((des) => (
                <View key={des.designation_id} style={styles.designationSection}>
                  
                  <View style={styles.designationHeader}>
                    <View style={styles.designationTitleWrap}>
                      <View style={styles.positionBadge}>
                        <Text style={styles.positionBadgeText}>POSITION</Text>
                      </View>
                      <Text style={styles.designationName}>{des.designation_name}</Text>
                    </View>

                    {des.user_voted ? (
                      <View style={styles.votedBadge}>
                        <Ionicons name="checkmark-circle" size={13} color="#059669" style={{ marginRight: 4 }} />
                        <Text style={styles.votedBadgeText}>VOTE CAST</Text>
                      </View>
                    ) : (
                      <View style={styles.pendingVoteBadge}>
                        <Ionicons name="radio-button-off" size={12} color="#D97706" style={{ marginRight: 4 }} />
                        <Text style={styles.pendingVoteText}>VOTE PENDING</Text>
                      </View>
                    )}
                  </View>

                  
                  <View style={styles.candidatesGrid}>
                    {des.candidates.map((cand) => (
                      <View
                        key={cand.id}
                        style={[
                          styles.candidateCard,
                          cand.user_voted_for_this && styles.candidateCardVoted,
                        ]}
                      >
                        <TouchableOpacity
                          style={styles.candidateTopRow}
                          activeOpacity={0.8}
                          onPress={() => handleOpenCandidate(cand)}
                        >
                          <Image source={{ uri: cand.photo }} style={styles.candidateAvatar} />
                          <View style={styles.candidateMeta}>
                            <View style={styles.candidateNameRow}>
                              <Text style={styles.candidateName}>{cand.name}</Text>
                              {cand.flag_name && (
                                <View style={styles.flagPill}>
                                  <Text style={styles.flagText}>{cand.flag_name}</Text>
                                </View>
                              )}
                            </View>
                            <Text style={styles.candidateBatch}>
                              {cand.degree ? `${cand.degree} • ` : ''}
                              {cand.batch ? `Batch ${cand.batch}` : 'Alumni Member'}
                            </Text>
                            <Text style={styles.manifestoExcerpt} numberOfLines={2}>
                              "{cand.election_manifesto}"
                            </Text>
                          </View>
                        </TouchableOpacity>

                        
                        <View style={styles.candidateActionsRow}>
                          <TouchableOpacity
                            style={styles.readManifestoBtn}
                            onPress={() => handleOpenCandidate(cand)}
                            activeOpacity={0.75}
                          >
                            <Ionicons name="document-text-outline" size={13} color="#0B3B82" style={{ marginRight: 4 }} />
                            <Text style={styles.readManifestoText}>Read Manifesto & Q&A</Text>
                          </TouchableOpacity>

                          {cand.user_voted_for_this ? (
                            <View style={styles.votedSuccessPill}>
                              <Ionicons name="checkmark-circle" size={15} color="#059669" style={{ marginRight: 4 }} />
                              <Text style={styles.votedSuccessText}>Your Vote</Text>
                            </View>
                          ) : des.user_voted ? (
                            <View style={styles.disabledVotePill}>
                              <Text style={styles.disabledVoteText}>Position Voted</Text>
                            </View>
                          ) : (
                            <TouchableOpacity
                              style={[styles.castVoteBtn, !election.is_live && styles.castVoteBtnDisabled]}
                              onPress={() => handleCastVote(cand, des)}
                              disabled={!election.is_live || votingInProgress}
                              activeOpacity={0.85}
                            >
                              <Ionicons name="finger-print" size={15} color="#FFFFFF" style={{ marginRight: 4 }} />
                              <Text style={styles.castVoteBtnText}>Vote</Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        
        {activeTab === 'results' && (
          <View>
            <View style={styles.resultsBanner}>
              <Ionicons name="trophy" size={28} color="#C89933" style={{ marginRight: 12 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.resultsBannerTitle}>
                  {results?.is_result_done ? 'Official Certified Election Results' : 'Live Vote Tally'}
                </Text>
                <Text style={styles.resultsBannerSub}>
                  {results?.is_result_done
                    ? 'Election returns certified by the Returning Officer and VCSG UUHF Governance Board.'
                    : 'Ballot counts update in real-time as verified alumni submit confidential votes.'}
                </Text>
              </View>
            </View>

            {(!results?.results || results.results.length === 0) ? (
              <View style={styles.emptyCard}>
                <Ionicons name="bar-chart-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>Results Not Yet Declared</Text>
                <Text style={styles.emptySub}>
                  Official vote counts will be released upon conclusion of the polling window.
                </Text>
              </View>
            ) : (
              results.results.map((group) => (
                <View key={group.designation_id} style={styles.resultGroupCard}>
                  <View style={styles.resultGroupHeader}>
                    <Text style={styles.resultPositionName}>{group.designation_name}</Text>
                    {group.winner && (
                      <View style={styles.winnerPill}>
                        <Ionicons name="trophy" size={12} color="#B45309" style={{ marginRight: 4 }} />
                        <Text style={styles.winnerPillText}>WINNER: {group.winner.name}</Text>
                      </View>
                    )}
                  </View>

                  {group.candidates.map((cand, idx) => (
                    <View key={cand.id} style={styles.resultCandidateRow}>
                      <View style={styles.resultCandidateInfo}>
                        <Text style={styles.resultCandidateRank}>#{idx + 1}</Text>
                        <Image source={{ uri: cand.photo }} style={styles.resultAvatar} />
                        <View style={{ flex: 1, marginLeft: 10 }}>
                          <Text style={styles.resultCandidateName}>
                            {cand.name} {cand.is_win ? '🏆' : ''}
                          </Text>
                          <Text style={styles.resultCandidateVotes}>
                            {cand.votes} Votes ({cand.percentage}%)
                          </Text>
                        </View>
                      </View>

                      
                      <View style={styles.progressBarTrack}>
                        <View
                          style={[
                            styles.progressBarFill,
                            {
                              width: `${Math.max(cand.percentage, 4)}%`,
                              backgroundColor: idx === 0 ? '#0B3B82' : '#64748B',
                            },
                          ]}
                        />
                      </View>
                    </View>
                  ))}
                </View>
              ))
            )}
          </View>
        )}

        
        {activeTab === 'nomination' && (
          <View>
            <View style={styles.nominationHero}>
              <Ionicons name="ribbon" size={32} color="#C89933" style={{ marginBottom: 8 }} />
              <Text style={styles.nominationHeroTitle}>Contest in Committee Elections</Text>
              <Text style={styles.nominationHeroSub}>
                Verified alumni in good standing are eligible to file nomination papers for executive positions including President, Vice President, General Secretary, and Treasurer.
              </Text>
              <TouchableOpacity
                style={styles.fileNominationBtn}
                onPress={() => setNominationModalVisible(true)}
                activeOpacity={0.85}
              >
                <Ionicons name="add-circle" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.fileNominationBtnText}>File Candidate Nomination Paper</Text>
              </TouchableOpacity>
            </View>

            
            <Text style={styles.sectionHeaderTitle}>Open Nomination Forms</Text>
            {nominations.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>No Open Nomination Forms</Text>
                <Text style={styles.emptySub}>
                  Nomination filing window is currently closed for this election cycle.
                </Text>
              </View>
            ) : (
              nominations.map((form) => (
                <View key={form.id} style={styles.nominationCard}>
                  <View style={styles.nominationTop}>
                    <View style={styles.nominationBadge}>
                      <Text style={styles.nominationBadgeText}>{form.designation_name}</Text>
                    </View>
                    <Text style={styles.nominationStatus}>
                      {form.is_open ? '🟢 Open for Filing' : '🔴 Closed'}
                    </Text>
                  </View>
                  <Text style={styles.nominationTitle}>{form.title}</Text>
                  {form.description ? (
                    <Text style={styles.nominationDesc}>{form.description}</Text>
                  ) : null}
                  <View style={styles.nominationDatesRow}>
                    <Text style={styles.nominationDateText}>
                      Deadline: {form.end_date ? new Date(form.end_date).toLocaleDateString('en-IN') : 'Announced Soon'}
                    </Text>
                    {form.amount > 0 && (
                      <Text style={styles.nominationFee}>Scrutiny Fee: ₹{form.amount}</Text>
                    )}
                  </View>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      
      <Modal
        visible={candidateDetailModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setCandidateDetailModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalHeaderTitle}>Candidate Profile & Manifesto</Text>
                <Text style={styles.modalHeaderSub}>{selectedCandidate?.designation_name}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setCandidateDetailModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              
              <View style={styles.modalProfileRow}>
                <Image source={{ uri: selectedCandidate?.photo }} style={styles.modalAvatar} />
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <Text style={styles.modalName}>{selectedCandidate?.name}</Text>
                  <Text style={styles.modalPosition}>{selectedCandidate?.designation_name}</Text>
                  <Text style={styles.modalEmail}>{selectedCandidate?.email}</Text>
                </View>
              </View>

              
              <View style={styles.modalSectionBox}>
                <View style={styles.modalSectionTitleRow}>
                  <Ionicons name="flag" size={16} color="#0B3B82" style={{ marginRight: 6 }} />
                  <Text style={styles.modalSectionTitle}>Election Manifesto & Promises</Text>
                </View>
                <Text style={styles.manifestoFullText}>
                  {selectedCandidate?.election_manifesto || 'No manifesto text provided.'}
                </Text>
              </View>

              
              <View style={styles.modalSectionBox}>
                <View style={styles.modalSectionTitleRow}>
                  <Ionicons name="chatbubbles" size={16} color="#0B3B82" style={{ marginRight: 6 }} />
                  <Text style={styles.modalSectionTitle}>
                    Alumni Endorsements ({candidateComments.length})
                  </Text>
                </View>

                
                <View style={styles.commentInputRow}>
                  <TextInput
                    placeholder="Write an endorsement or question..."
                    placeholderTextColor="#94A3B8"
                    value={newComment}
                    onChangeText={setNewComment}
                    style={styles.commentTextInput}
                  />
                  <TouchableOpacity
                    style={styles.commentSendBtn}
                    onPress={handleAddComment}
                    disabled={submittingComment}
                    activeOpacity={0.8}
                  >
                    {submittingComment ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Ionicons name="send" size={16} color="#FFFFFF" />
                    )}
                  </TouchableOpacity>
                </View>

                
                {candidateComments.length === 0 ? (
                  <Text style={styles.noCommentsText}>Be the first to endorse this candidate!</Text>
                ) : (
                  candidateComments.map((c, i) => (
                    <View key={c.id || i} style={styles.commentItem}>
                      <Image source={{ uri: c.user_photo }} style={styles.commentAvatar} />
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <View style={styles.commentHeaderRow}>
                          <Text style={styles.commentUserName}>{c.user_name}</Text>
                          <Text style={styles.commentTime}>{c.created_at}</Text>
                        </View>
                        <Text style={styles.commentBody}>{c.comment}</Text>
                      </View>
                    </View>
                  ))
                )}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      
      <Modal
        visible={nominationModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setNominationModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalHeaderTitle}>File Candidate Nomination</Text>
                <Text style={styles.modalHeaderSub}>{election.title}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setNominationModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              <Text style={styles.formLabel}>Select Position to Contest *</Text>
              <View style={styles.designationPickerWrap}>
                {election.designations?.map((d) => (
                  <TouchableOpacity
                    key={d.designation_id}
                    style={[
                      styles.designationPickItem,
                      selectedDesignationId === d.designation_id && styles.designationPickItemActive,
                    ]}
                    onPress={() => setSelectedDesignationId(d.designation_id)}
                  >
                    <Ionicons
                      name={selectedDesignationId === d.designation_id ? 'radio-button-on' : 'radio-button-off'}
                      size={16}
                      color={selectedDesignationId === d.designation_id ? '#0B3B82' : '#94A3B8'}
                      style={{ marginRight: 6 }}
                    />
                    <Text
                      style={[
                        styles.designationPickText,
                        selectedDesignationId === d.designation_id && styles.designationPickTextActive,
                      ]}
                    >
                      {d.designation_name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.formLabel}>Your Election Manifesto & Agenda *</Text>
              <TextInput
                placeholder="Outline your vision for student welfare, alumni mentorship, university placement drives, and association goals..."
                placeholderTextColor="#94A3B8"
                value={nominationManifesto}
                onChangeText={setNominationManifesto}
                multiline
                numberOfLines={6}
                style={styles.manifestoTextInput}
              />

              <TouchableOpacity
                style={styles.submitNominationBtn}
                onPress={handleSubmitNomination}
                disabled={submittingNomination}
                activeOpacity={0.85}
              >
                {submittingNomination ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark-done" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                    <Text style={styles.submitNominationBtnText}>Submit Nomination Application</Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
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
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
    marginTop: 12,
    marginBottom: 16,
  },
  backBtn: {
    backgroundColor: '#071D3F',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  backBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#071D3F',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerBackBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitleWrap: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#DCE7F5',
  },
  headerStatusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  headerStatusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  heroCard: {
    padding: 16,
  },
  heroSessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  heroSessionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 153, 51, 0.22)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(200, 153, 51, 0.45)',
  },
  heroSessionText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#F7D58B',
  },
  heroVotesCounter: {
    fontSize: 11,
    color: '#CBD5E1',
    fontWeight: '600',
  },
  heroMainTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  heroDetailsText: {
    fontSize: 12.5,
    color: '#DCE7F5',
    lineHeight: 18,
    marginBottom: 10,
  },
  votingWindowBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  votingWindowText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#FFFFFF',
    marginLeft: 6,
  },
  tabsRow: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: '#F8FAFC',
    marginHorizontal: 3,
  },
  tabBtnActive: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#0B3B82',
  },
  tabBtnText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#64748B',
  },
  tabBtnTextActive: {
    color: '#071D3F',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginBottom: 16,
  },
  noticeTitle: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#065F46',
    marginBottom: 2,
  },
  noticeSubtitle: {
    fontSize: 11,
    color: '#047857',
    lineHeight: 15,
  },
  designationSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.light,
  },
  designationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 14,
  },
  designationTitleWrap: {
    flex: 1,
  },
  positionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 3,
  },
  positionBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#0B3B82',
    letterSpacing: 0.6,
  },
  designationName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
  },
  votedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  votedBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#059669',
  },
  pendingVoteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  pendingVoteText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#D97706',
  },
  candidatesGrid: {
    gap: 12,
  },
  candidateCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  candidateCardVoted: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  candidateTopRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  candidateAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E2E8F0',
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
  candidateMeta: {
    flex: 1,
    marginLeft: 12,
  },
  candidateNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  candidateName: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#071D3F',
    flex: 1,
  },
  flagPill: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 4,
  },
  flagText: {
    fontSize: 9.5,
    fontWeight: '800',
    color: '#B45309',
  },
  candidateBatch: {
    fontSize: 11.5,
    color: '#64748B',
    marginVertical: 2,
  },
  manifestoExcerpt: {
    fontSize: 11.5,
    color: '#475569',
    fontStyle: 'italic',
    lineHeight: 16,
  },
  candidateActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 8,
  },
  readManifestoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readManifestoText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: '#0B3B82',
  },
  castVoteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#071D3F',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 8,
  },
  castVoteBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
  castVoteBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  votedSuccessPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  votedSuccessText: {
    color: '#15803D',
    fontSize: 11.5,
    fontWeight: '800',
  },
  disabledVotePill: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  disabledVoteText: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  resultsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#071D3F',
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  resultsBannerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  resultsBannerSub: {
    fontSize: 11.5,
    color: '#CBD5E1',
    lineHeight: 16,
  },
  resultGroupCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  resultGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 12,
  },
  resultPositionName: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
  },
  winnerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  winnerPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#B45309',
  },
  resultCandidateRow: {
    marginBottom: 14,
  },
  resultCandidateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  resultCandidateRank: {
    fontSize: 13,
    fontWeight: '800',
    color: '#64748B',
    width: 22,
  },
  resultAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E2E8F0',
  },
  resultCandidateName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  resultCandidateVotes: {
    fontSize: 11,
    color: '#64748B',
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  nominationHero: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 18,
    ...SHADOWS.light,
  },
  nominationHeroTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 6,
  },
  nominationHeroSub: {
    fontSize: 12.5,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 16,
  },
  fileNominationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#071D3F',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#C89933',
  },
  fileNominationBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  sectionHeaderTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 10,
  },
  nominationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  nominationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  nominationBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  nominationBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#0B3B82',
  },
  nominationStatus: {
    fontSize: 11,
    fontWeight: '700',
  },
  nominationTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 4,
  },
  nominationDesc: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
    marginBottom: 8,
  },
  nominationDatesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  nominationDateText: {
    fontSize: 11,
    color: '#64748B',
  },
  nominationFee: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0B3B82',
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 30,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#071D3F',
    marginTop: 10,
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 17,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_WIDTH * 1.6,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  modalHeaderTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#071D3F',
  },
  modalHeaderSub: {
    fontSize: 12,
    color: '#64748B',
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScroll: {
    marginTop: 12,
  },
  modalProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    marginBottom: 14,
  },
  modalAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#E2E8F0',
    borderWidth: 2,
    borderColor: '#0B3B82',
  },
  modalName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 2,
  },
  modalPosition: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#0B3B82',
    marginBottom: 2,
  },
  modalEmail: {
    fontSize: 11.5,
    color: '#64748B',
  },
  modalSectionBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 14,
  },
  modalSectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalSectionTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#071D3F',
  },
  manifestoFullText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 20,
  },
  commentInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 12,
  },
  commentTextInput: {
    flex: 1,
    fontSize: 12.5,
    color: '#0F172A',
    paddingVertical: 8,
  },
  commentSendBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#071D3F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  noCommentsText: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginVertical: 10,
  },
  commentItem: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingVertical: 8,
  },
  commentAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
  },
  commentHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  commentUserName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#071D3F',
  },
  commentTime: {
    fontSize: 10,
    color: '#94A3B8',
  },
  commentBody: {
    fontSize: 12,
    color: '#334155',
    lineHeight: 16,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: '#071D3F',
    marginBottom: 8,
    marginTop: 6,
  },
  designationPickerWrap: {
    gap: 8,
    marginBottom: 14,
  },
  designationPickItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  designationPickItemActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0B3B82',
  },
  designationPickText: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '600',
  },
  designationPickTextActive: {
    color: '#071D3F',
    fontWeight: '800',
  },
  manifestoTextInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    fontSize: 13,
    color: '#0F172A',
    minHeight: 110,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  submitNominationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#071D3F',
    paddingVertical: 13,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#C89933',
  },
  submitNominationBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '800',
  },
});
