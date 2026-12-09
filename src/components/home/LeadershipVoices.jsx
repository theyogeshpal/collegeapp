import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, RADIUS, SHADOWS } from '../../constants/theme';
import { LEADERSHIP_VOICES_DATA } from '../../constants/mockData';

export default function LeadershipVoices({ data = LEADERSHIP_VOICES_DATA, cmsData }) {
  // Store which cards have their full message expanded
  const [expandedCards, setExpandedCards] = useState({});
  // Optional active tab filter ('all' or specific card id)
  const [selectedFilter, setSelectedFilter] = useState('all');

  const cardsData = useMemo(() => {
    if (cmsData?.welcome_speech_setting) {
      const s = cmsData.welcome_speech_setting;
      if (s.speaker_name || s.title || s.speech_description || s.message) {
        const liveLeader = {
          id: 'vc_live',
          name: s.speaker_name || s.author_name || LEADERSHIP_VOICES_DATA[0].name,
          role: s.speaker_designation || s.designation || LEADERSHIP_VOICES_DATA[0].role,
          category: 'Leadership Desk',
          image: (typeof s.speaker_photo === 'string' && s.speaker_photo.startsWith('http'))
            ? { uri: s.speaker_photo }
            : (typeof s.photo === 'string' && s.photo.startsWith('http'))
            ? { uri: s.photo }
            : LEADERSHIP_VOICES_DATA[0].image,
          message: s.speech_description || s.message || LEADERSHIP_VOICES_DATA[0].message,
          preview: s.speech_title || s.title || LEADERSHIP_VOICES_DATA[0].preview,
          quote: s.quote || LEADERSHIP_VOICES_DATA[0].quote,
        };
        return [liveLeader, ...LEADERSHIP_VOICES_DATA.slice(1)];
      }
    }
    return data;
  }, [cmsData, data]);

  const toggleExpand = (id) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const displayedCards =
    selectedFilter === 'all'
      ? cardsData
      : cardsData.filter((item) => item.id === selectedFilter);

  return (
    <View style={styles.container}>
      
      <View style={styles.headerRow}>
        <View style={styles.titleWithBar}>
          <View style={styles.accentBar} />
          <View>
            <View style={styles.headerBadgePill}>
              <Ionicons name="ribbon-outline" size={11} color="#C89933" />
              <Text style={styles.badgeText}>LEADERSHIP & VOICES</Text>
            </View>
            <Text style={styles.sectionTitle}>From the University Desk</Text>
            <Text style={styles.sectionSubtitle}>
              Guiding principles, alumni perspectives, and institutional visions for sustainable Himalayan advancement.
            </Text>
          </View>
        </View>
      </View>

      
      <View style={styles.filterBar}>
        <TouchableOpacity
          style={[styles.filterPill, selectedFilter === 'all' && styles.filterPillActive]}
          onPress={() => setSelectedFilter('all')}
          activeOpacity={0.75}
        >
          <Text
            style={[styles.filterPillText, selectedFilter === 'all' && styles.filterPillTextActive]}
          >
            All Perspectives ({data.length})
          </Text>
        </TouchableOpacity>

        {data.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.filterPill, selectedFilter === item.id && styles.filterPillActive]}
            onPress={() => setSelectedFilter(item.id)}
            activeOpacity={0.75}
          >
            <Text
              style={[
                styles.filterPillText,
                selectedFilter === item.id && styles.filterPillTextActive,
              ]}
              numberOfLines={1}
            >
              {item.badge}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      
      <View style={styles.cardsStack}>
        {(displayedCards || []).map((card, index) => {
          const isExpanded = !!expandedCards[card.id];
          const isGold = card.badgeVariant === 'gold';

          return (
            <View key={card.id || index} style={styles.card}>
              
              <View style={styles.cardHeaderRow}>
                <View style={styles.portraitWrap}>
                  {card.image ? (
                    <Image source={card.image} style={styles.portraitImg} resizeMode="cover" />
                  ) : (
                    <View style={styles.portraitPlaceholder}>
                      <Ionicons name="school" size={24} color={COLORS.primary} />
                    </View>
                  )}
                  <View style={styles.quoteCircleBadge}>
                    <Ionicons name="chatbubble-ellipses" size={12} color="#FFFFFF" />
                  </View>
                </View>

                <View style={styles.headerInfoCol}>
                  <View style={[styles.badgePill, isGold ? styles.badgePillGold : styles.badgePillBlue]}>
                    <Ionicons
                      name={card.icon || 'ribbon-outline'}
                      size={10.5}
                      color={isGold ? '#92400E' : COLORS.primary}
                    />
                    <Text
                      style={[
                        styles.badgePillLabel,
                        isGold ? styles.badgePillLabelGold : styles.badgePillLabelBlue,
                      ]}
                    >
                      {card.badge}
                    </Text>
                  </View>

                  <Text style={styles.cardTitle} numberOfLines={2}>
                    {card.title}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              
              {card.salutation ? (
                <Text style={styles.salutationText}>{card.salutation}</Text>
              ) : null}

              
              <View style={styles.messageContainer}>
                <Text
                  style={styles.messageText}
                  numberOfLines={isExpanded ? undefined : 4}
                >
                  {card.message}
                </Text>

                {card.message && card.message.length > 160 && (
                  <TouchableOpacity
                    style={styles.expandToggle}
                    onPress={() => toggleExpand(card.id)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.expandToggleLabel}>
                      {isExpanded ? 'Show Less ↑' : 'Read Full Message ↓'}
                    </Text>
                    <Ionicons
                      name={isExpanded ? 'chevron-up' : 'chevron-down'}
                      size={13}
                      color={COLORS.primary}
                    />
                  </TouchableOpacity>
                )}
              </View>

              
              {card.signature && isExpanded ? (
                <View style={styles.signatureBlock}>
                  <Text style={styles.signatureText}>{card.signature}</Text>
                  <Text style={styles.signName}>{card.authorName}</Text>
                </View>
              ) : null}

              
              <View style={styles.footerRow}>
                <View style={styles.footerIconWrap}>
                  <Ionicons name={card.icon || 'ribbon-outline'} size={18} color={COLORS.primary} />
                </View>
                <View style={styles.authorCol}>
                  <Text style={styles.authorName}>{card.authorName}</Text>
                  <Text style={styles.authorRole}>
                    {card.authorDesignation || card.authorRole}
                    {card.authorInstitution ? ` • ${card.authorInstitution}` : ''}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xxl,
  },
  headerRow: {
    marginBottom: SPACING.md,
  },
  titleWithBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  accentBar: {
    width: 3.5,
    height: 48,
    borderRadius: RADIUS.xs,
    backgroundColor: COLORS.primary,
    marginRight: SPACING.sm,
    marginTop: 2,
  },
  headerBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 3,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: '#B45309',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  sectionSubtitle: {
    fontSize: 11.5,
    color: '#64748B',
    lineHeight: 16,
    marginTop: 3,
    paddingRight: SPACING.sm,
  },
  filterBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: SPACING.md,
  },
  filterPill: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterPillActive: {
    backgroundColor: '#0B3B82',
    borderColor: '#0B3B82',
  },
  filterPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  filterPillTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  cardsStack: {
    gap: SPACING.lg,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...SHADOWS.card,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  portraitWrap: {
    position: 'relative',
    width: 60,
    height: 60,
  },
  portraitImg: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
    backgroundColor: '#0F2856',
  },
  portraitPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quoteCircleBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: RADIUS.full,
    backgroundColor: '#C89933',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  headerInfoCol: {
    flex: 1,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
    marginBottom: 5,
  },
  badgePillGold: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  badgePillBlue: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  badgePillLabel: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  badgePillLabelGold: {
    color: '#92400E',
  },
  badgePillLabelBlue: {
    color: COLORS.primary,
  },
  cardTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#0F172A',
    lineHeight: 18,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  salutationText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 6,
  },
  messageContainer: {
    marginBottom: 10,
  },
  messageText: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 18,
    textAlign: 'justify',
  },
  expandToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingTop: 8,
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  expandToggleLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
  },
  signatureBlock: {
    marginTop: 4,
    marginBottom: 10,
  },
  signatureText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#64748B',
  },
  signName: {
    fontSize: 12,
    fontWeight: '800',
    color: '#0F172A',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  footerIconWrap: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  authorCol: {
    flex: 1,
  },
  authorName: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#0F172A',
  },
  authorRole: {
    fontSize: 10.5,
    fontWeight: '600',
    color: '#64748B',
    marginTop: 1,
  },
});
