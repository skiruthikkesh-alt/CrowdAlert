import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../navigation/MainTabNavigator';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AppInput from '../components/AppInput';
import AppButton from '../components/AppButton';
import AppHeader from '../components/AppHeader';
import { useAppDispatch } from '../store';
import { submitReport } from '../store/slices/reportsSlice';
import { REPORT_CATEGORIES, ReportCategory } from '../data/mockReports';
import { Colors, Spacing, BorderRadius } from '../theme';

type Props = BottomTabScreenProps<MainTabParamList, 'Report'>;

const ReportScreen: React.FC<Props> = () => {
  const dispatch = useAppDispatch();
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | null>(null);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Stadium Gate 2');
  const [loading, setLoading] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(false);

  const handleSubmit = () => {
    if (!selectedCategory) {
      Alert.alert('CATEGORY MISSING', 'Please select a coordinate category to file logs.');
      return;
    }
    if (!description.trim()) {
      Alert.alert('DESCRIPTION MISSING', 'Please outline details of safety conditions.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      dispatch(submitReport({ category: selectedCategory, description, location }));
      setLoading(false);
      setSelectedCategory(null);
      setDescription('');
      setHasPhoto(false);
      Alert.alert(
        '✅ REPORT FILED SUCCESSFULLY',
        'Your safety log has been broadcast to control center response teams.',
        [{ text: 'DISMISS' }],
      );
    }, 1100);
  };

  return (
    <View style={styles.container}>
      <AppHeader title="FIELD REPORT" subtitle="Broadcast safety conditions directly to dispatch" />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Category Selector Grid */}
        <Text style={styles.sectionLabel}>CLASSIFY HAZARD TYPE *</Text>
        <View style={styles.categoryGrid}>
          {REPORT_CATEGORIES.map(cat => {
            const active = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryCard,
                  { borderColor: active ? cat.color : Colors.border },
                  active && { backgroundColor: `${cat.color}10` },
                ]}
                onPress={() => setSelectedCategory(cat.id as ReportCategory)}
                activeOpacity={0.85}>
                <View style={[styles.catIconBox, { backgroundColor: `${cat.color}15` }]}>
                  <Icon name={cat.icon} size={26} color={cat.color} />
                </View>
                <Text style={[styles.catLabel, active && { color: cat.color, fontWeight: '900' }]}>
                  {cat.label.toUpperCase()}
                </Text>
                {active && (
                  <View style={[styles.checkMark, { backgroundColor: cat.color }]}>
                    <Icon name="check" size={10} color={Colors.background} />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Hazard Log Description */}
        <Text style={styles.sectionLabel}>LOG DESCRIPTION DETAILS *</Text>
        <View style={styles.descCard}>
          <AppInput
            label=""
            value={description}
            onChangeText={setDescription}
            placeholder="Log hazard parameters here. Detail proximity, severity, and any crowd movement dynamics..."
            multiline
            numberOfLines={5}
          />
        </View>

        {/* Sector Coordinates */}
        <AppInput
          label="📍 TARGET SECTOR COORDINATES"
          value={location}
          onChangeText={setLocation}
          placeholder="Sector coordinate reference"
          icon="map-marker"
          style={styles.locationInput}
        />

        {/* Photo telemetry attachment */}
        <Text style={styles.sectionLabel}>FIELD ATTACHMENTS (OPTIONAL)</Text>
        <TouchableOpacity
          style={[styles.photoBtn, hasPhoto && styles.photoBtnActive]}
          onPress={() => setHasPhoto(h => !h)}
          activeOpacity={0.8}>
          <Icon
            name={hasPhoto ? 'file-check-outline' : 'image-plus-outline'}
            size={22}
            color={hasPhoto ? Colors.safe : Colors.textSecondary}
          />
          <Text style={[styles.photoBtnText, hasPhoto && { color: Colors.safe, fontWeight: '800' }]}>
            {hasPhoto ? 'PHOTO ATTACHED (1 FILE)' : 'ATTACH TELEMETRY SNAPSHOT'}
          </Text>
        </TouchableOpacity>

        {/* Dispatch Warning Panel */}
        <View style={styles.warningBox}>
          <Icon name="alert-octagon" size={20} color={Colors.warning} />
          <View style={{ flex: 1 }}>
            <Text style={styles.warningTitle}>DISPATCH DISCLAIMER:</Text>
            <Text style={styles.warningText}>
              Filing false or misleading emergency statements is subject to sector regulatory penalties. Report true emergency data.
            </Text>
          </View>
        </View>

        {/* Broadcast Button */}
        <AppButton
          label="BROADCAST FIELD REPORT"
          onPress={handleSubmit}
          loading={loading}
          fullWidth
          variant="danger"
          style={styles.submitBtn}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md, paddingBottom: 100 },
  sectionLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  categoryCard: {
    width: '47.5%',
    backgroundColor: 'rgba(17, 28, 54, 0.45)',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1.5,
    position: 'relative',
    gap: 8,
  },
  catIconBox: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  catLabel: {
    fontSize: 10,
    fontWeight: '800',
    textAlign: 'center',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  checkMark: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  descCard: {
    backgroundColor: 'rgba(17, 28, 54, 0.45)',
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.sm,
  },
  locationInput: { marginBottom: Spacing.md },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: 'rgba(17, 28, 54, 0.25)',
  },
  photoBtnActive: {
    borderColor: Colors.safe,
    backgroundColor: Colors.safeBg,
  },
  photoBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
    letterSpacing: 1,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.warningBg,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 159, 0, 0.15)',
  },
  warningTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: Colors.warningLight,
    letterSpacing: 1,
    marginBottom: 2,
  },
  warningText: {
    fontSize: 11,
    color: Colors.textSecondary,
    lineHeight: 16,
    fontWeight: '500',
  },
  submitBtn: {},
});

export default ReportScreen;
